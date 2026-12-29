/**
 * Lightweight shared audio-level signal (0..1) and 16-band spectrum snapshot
 * driving the WebGL2 Neural Orb and HUD waveform without triggering React
 * re-renders on every animation frame.
 */

type AudioState = {
  micLevel: number;
  outputLevel: number;
  bands: Float32Array;
  lastMicAt: number;
  lastOutputAt: number;
};

const state: AudioState = {
  micLevel: 0,
  outputLevel: 0,
  bands: new Float32Array(16),
  lastMicAt: 0,
  lastOutputAt: 0,
};

export function pushMicFrame(level: number, bands?: Float32Array | number[]) {
  state.micLevel = Math.max(0, Math.min(1, level));
  state.lastMicAt = performance.now();
  if (bands && bands.length >= 16) {
    for (let i = 0; i < 16; i += 1) {
      state.bands[i] = Math.max(0, Math.min(1, bands[i]));
    }
  }
}

export function pushOutputPulse(level: number) {
  state.outputLevel = Math.max(0, Math.min(1, level));
  state.lastOutputAt = performance.now();
}

export function sampleAudioLevel(mode: "idle" | "listening" | "thinking" | "speaking"): number {
  const now = performance.now();
  const micFresh = now - state.lastMicAt < 250;
  const outputFresh = now - state.lastOutputAt < 300;
  if (mode === "listening" && micFresh) return state.micLevel;
  if (mode === "speaking") {
    if (outputFresh) return Math.max(0.28, state.outputLevel);
    // Smooth harmonic speech envelope when Web SpeechSynthesis doesn't expose raw PCM
    const t = now * 0.001;
    const wave =
      0.42 +
      0.28 * Math.sin(t * 7.4) +
      0.16 * Math.sin(t * 15.1 + 1.1) +
      0.12 * Math.sin(t * 23.3 + 2.4);
    return Math.max(0.15, Math.min(1, wave));
  }
  if (mode === "thinking") {
    const t = now * 0.001;
    return 0.22 + 0.14 * Math.sin(t * 3.1) + 0.06 * Math.sin(t * 6.7);
  }
  return micFresh ? state.micLevel * 0.35 : 0.06 + 0.03 * Math.sin(now * 0.0015);
}

export function sampleAudioBands(): Float32Array {
  return state.bands;
}
