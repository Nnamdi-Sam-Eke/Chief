/**
 * On-device acoustic voiceprint lock (16-band normalized spectral profile).
 * Everything runs locally via Web Audio API and stays in device-local storage;
 * audio samples are never recorded or uploaded to any server.
 */

const BAND_COUNT = 16;

function normalizeVector(vec: number[]): number[] {
  const norm = Math.sqrt(vec.reduce((sum, v) => sum + v * v, 0));
  if (!Number.isFinite(norm) || norm <= 1e-8) return vec.map(() => 0);
  return vec.map((v) => v / norm);
}

export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length || a.length === 0) return 0;
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < a.length; i += 1) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  const denom = Math.sqrt(na) * Math.sqrt(nb);
  if (denom <= 1e-8) return 0;
  return Math.max(0, Math.min(1, dot / denom));
}

export function mergeVoiceprints(existing: number[], sample: number[], existingCount: number): number[] {
  if (!existing.length || existing.length !== sample.length || existingCount <= 0) {
    return normalizeVector(sample);
  }
  const merged = sample.map((val, i) => (existing[i] * existingCount + val) / (existingCount + 1));
  return normalizeVector(merged);
}

function binRanges(sampleRate: number, fftSize: number): Array<[number, number]> {
  const nyquist = sampleRate / 2;
  const binHz = nyquist / (fftSize / 2);
  const minFreq = 85;
  const maxFreq = Math.min(4200, nyquist - 1);
  const logMin = Math.log(minFreq);
  const logMax = Math.log(maxFreq);
  const ranges: Array<[number, number]> = [];
  for (let i = 0; i < BAND_COUNT; i += 1) {
    const f0 = Math.exp(logMin + ((logMax - logMin) * i) / BAND_COUNT);
    const f1 = Math.exp(logMin + ((logMax - logMin) * (i + 1)) / BAND_COUNT);
    const b0 = Math.max(1, Math.floor(f0 / binHz));
    const b1 = Math.max(b0 + 1, Math.ceil(f1 / binHz));
    ranges.push([b0, Math.min(fftSize / 2 - 1, b1)]);
  }
  return ranges;
}

export interface VoiceprintCaptureResult {
  vector: number[];
  confidence: number;
  rms: number;
}

/**
 * Captures a short microphone window (default 2.2s) and computes a normalized
 * 16-band log-frequency voiceprint from active speech frames only.
 */
export async function captureVoiceprintSample(
  durationMs = 2200,
  onProgress?: (pct: number, level: number) => void,
): Promise<VoiceprintCaptureResult> {
  if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
    throw new Error("Microphone capture is unavailable in this browser.");
  }
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: {
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: false,
    },
  });

  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AudioCtx();
  try {
    const source = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    analyser.smoothingTimeConstant = 0.6;
    source.connect(analyser);

    const freqData = new Float32Array(analyser.frequencyBinCount);
    const timeData = new Float32Array(analyser.fftSize);
    const ranges = binRanges(ctx.sampleRate, analyser.fftSize);
    const accum = new Array<number>(BAND_COUNT).fill(0);
    let activeFrames = 0;
    let peakRms = 0;

    const started = performance.now();
    await new Promise<void>((resolve) => {
      function tick() {
        const elapsed = performance.now() - started;
        analyser.getFloatTimeDomainData(timeData);
        let sq = 0;
        for (let i = 0; i < timeData.length; i += 1) sq += timeData[i] * timeData[i];
        const rms = Math.sqrt(sq / timeData.length);
        peakRms = Math.max(peakRms, rms);
        const level = Math.min(1, rms * 8);

        if (rms > 0.015) {
          analyser.getFloatFrequencyData(freqData);
          activeFrames += 1;
          for (let b = 0; b < BAND_COUNT; b += 1) {
            const [start, end] = ranges[b];
            let sum = 0;
            let count = 0;
            for (let k = start; k <= end; k += 1) {
              const db = Math.max(-100, freqData[k]);
              sum += (db + 100) / 100;
              count += 1;
            }
            accum[b] += count > 0 ? sum / count : 0;
          }
        }

        onProgress?.(Math.min(100, Math.round((elapsed / durationMs) * 100)), level);
        if (elapsed >= durationMs) {
          resolve();
          return;
        }
        window.setTimeout(tick, 45);
      }
      tick();
    });

    if (activeFrames < 4) {
      throw new Error("No clear voice signal detected. Speak a short sentence near your mic.");
    }
    const raw = accum.map((v) => v / activeFrames);
    // Subtract mean so volume differences don't skew the spectral shape.
    const mean = raw.reduce((s, v) => s + v, 0) / raw.length;
    const centered = raw.map((v) => Math.max(0.01, v - mean + 0.5));
    return {
      vector: normalizeVector(centered),
      confidence: Math.min(1, activeFrames / 24),
      rms: peakRms,
    };
  } finally {
    stream.getTracks().forEach((track) => track.stop());
    await ctx.close().catch(() => undefined);
  }
}

export interface LiveMicMonitorHandle {
  stop: () => void;
  getLatestVector: () => number[] | null;
}

/**
 * Keeps a lightweight local mic analyser running for orb reactivity and
 * recent-frame voiceprint verification.
 */
export async function startMicAnalyser(options: {
  onLevel?: (level: number, bands: Float32Array) => void;
  onBargeIn?: () => void;
  bargeInEnabled?: () => boolean;
  bargeInActive?: () => boolean;
  bargeInThreshold?: number;
  bargeInHoldMs?: number;
}): Promise<LiveMicMonitorHandle> {
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: {
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: false,
    },
  });
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AudioCtx();
  const source = ctx.createMediaStreamSource(stream);
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 1024;
  analyser.smoothingTimeConstant = 0.65;
  source.connect(analyser);

  const freqData = new Float32Array(analyser.frequencyBinCount);
  const timeData = new Float32Array(analyser.fftSize);
  const bands = new Float32Array(BAND_COUNT);
  const ranges = binRanges(ctx.sampleRate, analyser.fftSize);

  const rollingAccum = new Array<number>(BAND_COUNT).fill(0);
  let rollingCount = 0;
  let loudSince: number | null = null;
  let stopped = false;
  let timer: number | null = null;

  const threshold = options.bargeInThreshold ?? 0.085;
  const holdMs = options.bargeInHoldMs ?? 240;

  function tick() {
    if (stopped) return;
    analyser.getFloatTimeDomainData(timeData);
    analyser.getFloatFrequencyData(freqData);
    let sq = 0;
    for (let i = 0; i < timeData.length; i += 1) sq += timeData[i] * timeData[i];
    const rms = Math.sqrt(sq / timeData.length);
    const level = Math.min(1, rms * 7.5);

    for (let b = 0; b < BAND_COUNT; b += 1) {
      const [start, end] = ranges[b];
      let sum = 0;
      let count = 0;
      for (let k = start; k <= end; k += 1) {
        const db = Math.max(-100, freqData[k]);
        sum += (db + 100) / 100;
        count += 1;
      }
      const val = count > 0 ? sum / count : 0;
      bands[b] = val;
      if (rms > 0.018) {
        rollingAccum[b] = rollingAccum[b] * 0.85 + val * 0.15;
      }
    }
    if (rms > 0.018) rollingCount = Math.min(20, rollingCount + 1);

    options.onLevel?.(level, bands);

    if (options.bargeInEnabled?.() && options.bargeInActive?.()) {
      const now = performance.now();
      if (rms >= threshold) {
        if (loudSince === null) loudSince = now;
        else if (now - loudSince >= holdMs) {
          loudSince = null;
          options.onBargeIn?.();
        }
      } else {
        loudSince = null;
      }
    } else {
      loudSince = null;
    }

    timer = window.setTimeout(tick, 50);
  }
  tick();

  return {
    stop() {
      if (stopped) return;
      stopped = true;
      if (timer !== null) window.clearTimeout(timer);
      stream.getTracks().forEach((track) => track.stop());
      void ctx.close().catch(() => undefined);
    },
    getLatestVector() {
      if (rollingCount < 3) return null;
      const mean = rollingAccum.reduce((s, v) => s + v, 0) / rollingAccum.length;
      const centered = rollingAccum.map((v) => Math.max(0.01, v - mean + 0.5));
      return normalizeVector(centered);
    },
  };
}
