import { toast } from "sonner";
import { pushOutputPulse } from "@/lib/voice/audio-level";

export interface VoiceStream {
  append(text: string): void;
  finish(): Promise<void>;
  cancel(): void;
}

let activeVoiceStream: VoiceStream | null = null;

function createUtterance(text: string): SpeechSynthesisUtterance {
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.rate = 1;
  utterance.pitch = 1;

  const preferred = window.speechSynthesis.getVoices().find(
    (voice) =>
      voice.lang.startsWith("en") && /Google|Natural|Premium|Enhanced/i.test(voice.name),
  );
  if (preferred) utterance.voice = preferred;
  return utterance;
}

export function createVoiceStream(onStart?: () => void): VoiceStream {
  activeVoiceStream?.cancel();
  const synth = typeof window !== "undefined" ? window.speechSynthesis : undefined;
  let buffer = "";
  let pendingUtterances = 0;
  let closing = false;
  let cancelled = false;
  let started = false;
  let settled = false;
  let resolveFinished!: () => void;
  const finished = new Promise<void>((resolve) => {
    resolveFinished = resolve;
  });

  const stream: VoiceStream = {
    append(text) {
      if (closing || cancelled || !text) return;
      buffer += text;
      const sentenceBoundary = /[.!?](?:["')\]]*)(?:\s+|$)/g;
      let end = 0;
      while (sentenceBoundary.exec(buffer) !== null) {
        const sentenceEnd = sentenceBoundary.lastIndex;
        const sentence = buffer.slice(end, sentenceEnd).trim();
        if (sentence) queueUtterance(sentence);
        end = sentenceEnd;
      }
      if (end > 0) buffer = buffer.slice(end);
    },
    finish() {
      if (!closing) {
        closing = true;
        if (buffer.trim()) queueUtterance(buffer.trim());
        buffer = "";
        settleIfDone();
      }
      return finished;
    },
    cancel() {
      if (cancelled) return;
      cancelled = true;
      closing = true;
      buffer = "";
      pendingUtterances = 0;
      pushOutputPulse(0);
      synth?.cancel();
      settleIfDone();
    },
  };

  function settleIfDone() {
    if (!closing || pendingUtterances !== 0 || settled) return;
    settled = true;
    pushOutputPulse(0);
    if (activeVoiceStream === stream) activeVoiceStream = null;
    resolveFinished();
  }

  function queueUtterance(text: string) {
    if (!synth || cancelled) return;
    const utterance = createUtterance(text);
    pendingUtterances += 1;
    let completed = false;
    const complete = () => {
      if (completed) return;
      completed = true;
      pendingUtterances = Math.max(0, pendingUtterances - 1);
      settleIfDone();
    };
    utterance.onboundary = () => {
      if (!cancelled) pushOutputPulse(0.72 + Math.random() * 0.25);
    };
    utterance.onend = complete;
    utterance.onerror = (event) => {
      if (!cancelled && event.error !== "canceled" && event.error !== "interrupted") {
        toast(`Voice failed: ${event.error || "speech synthesis error"}.`);
      }
      complete();
    };
    if (!started) {
      started = true;
      pushOutputPulse(0.68);
      onStart?.();
    }
    synth.speak(utterance);
  }

  if (!synth) toast("Voice failed: this browser doesn't support speech synthesis.");
  activeVoiceStream = stream;
  return stream;
}

export function stopVoice(): void {
  activeVoiceStream?.cancel();
}

export function playVoice(text: string): Promise<void> {
  const stream = createVoiceStream();
  stream.append(text);
  return stream.finish();
}
