import { useEffect, useRef, useState } from "react";
import { LoaderCircle, Mic, Square, X } from "lucide-react";
import { askChief, interruptCurrentResponse } from "@/lib/ai/ask";
import { transcribeAudio } from "@/lib/ai/transcribe";
import { useCompanion } from "@/lib/companion/store";
import { isElectronRuntime } from "@/lib/electron-bridge";

type PttPhase = "idle" | "recording" | "transcribing" | "thinking" | "error";

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      const comma = result.indexOf(",");
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    reader.onerror = () => reject(reader.error ?? new Error("Could not read audio clip."));
    reader.readAsDataURL(blob);
  });
}

/**
 * Native Electron Push-to-Talk voice controller driven by Ctrl+Shift+Space
 * (or the orb/tray menu). Records via MediaRecorder and transcribes through
 * /api/transcribe (Groq Whisper) — bypassing Chromium's unavailable built-in
 * SpeechRecognition backend — with instant TTS barge-in on every trigger.
 */
export function DesktopVoiceController() {
  const [phase, setPhase] = useState<PttPhase>("idle");
  const [note, setNote] = useState<string>("");
  const phaseRef = useRef<PttPhase>("idle");
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const dismissTimerRef = useRef<number | null>(null);

  phaseRef.current = phase;

  const scheduleHide = (ms = 3200) => {
    if (dismissTimerRef.current) window.clearTimeout(dismissTimerRef.current);
    dismissTimerRef.current = window.setTimeout(() => {
      setPhase("idle");
      setNote("");
    }, ms);
  };

  const stopStream = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  };

  const cancelCapture = () => {
    const rec = recorderRef.current;
    recorderRef.current = null;
    if (rec && rec.state !== "inactive") {
      rec.ondataavailable = null;
      rec.onstop = null;
      try {
        rec.stop();
      } catch {
        // ignore
      }
    }
    stopStream();
    chunksRef.current = [];
    useCompanion.getState().setPresence("idle");
    setPhase("idle");
    setNote("");
  };

  const finishRecordingAndSend = () => {
    const rec = recorderRef.current;
    if (!rec || rec.state === "inactive") return;
    setPhase("transcribing");
    setNote("Transcribing…");
    useCompanion.getState().setPresence("thinking");
    try {
      rec.stop();
    } catch {
      cancelCapture();
    }
  };

  const startRecording = async () => {
    if (dismissTimerRef.current) {
      window.clearTimeout(dismissTimerRef.current);
      dismissTimerRef.current = null;
    }
    // Instant barge-in: interrupt any ongoing reply or TTS immediately
    interruptCurrentResponse();

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setPhase("error");
      setNote("Microphone capture is unavailable on this device.");
      scheduleHide(4000);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/webm")
          ? "audio/webm"
          : "";
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      recorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const mime = recorder.mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type: mime });
        chunksRef.current = [];
        recorderRef.current = null;
        stopStream();

        void (async () => {
          try {
            const audioBase64 = await blobToBase64(blob);
            const result = await transcribeAudio({
              data: { audioBase64, mimeType: mime },
            });
            if (!result.ok) {
              useCompanion.getState().setPresence("idle");
              setPhase("error");
              setNote(result.error || "Could not transcribe that clip.");
              scheduleHide(4000);
              return;
            }
            setPhase("thinking");
            setNote(`“${result.text.slice(0, 72)}${result.text.length > 72 ? "…" : ""}”`);
            const reply = await askChief(result.text, { speak: true });
            if (!reply.ok && !reply.interrupted) {
              setPhase("error");
              setNote(reply.error || "Chief couldn't answer.");
              scheduleHide(4500);
              return;
            }
            scheduleHide(1800);
          } catch (error) {
            useCompanion.getState().setPresence("idle");
            setPhase("error");
            setNote(error instanceof Error ? error.message : "Voice request failed.");
            scheduleHide(4500);
          }
        })();
      };

      recorder.start();
      useCompanion.getState().setPresence("listening");
      setPhase("recording");
      setNote("Listening… press Ctrl+Shift+Space to send");
    } catch {
      stopStream();
      useCompanion.getState().setPresence("idle");
      setPhase("error");
      setNote("Microphone permission denied.");
      scheduleHide(4000);
    }
  };

  useEffect(() => {
    if (!isElectronRuntime() || !window.chief?.onVoicePtt) return;
    const unsubscribe = window.chief.onVoicePtt(() => {
      if (phaseRef.current === "recording") {
        finishRecordingAndSend();
      } else if (phaseRef.current === "transcribing") {
        return;
      } else {
        void startRecording();
      }
    });
    return () => {
      unsubscribe();
      if (dismissTimerRef.current) window.clearTimeout(dismissTimerRef.current);
      cancelCapture();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (phase === "idle") return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 left-1/2 z-50 flex max-w-md -translate-x-1/2 items-center gap-3 rounded-[var(--radius-lg)] border border-border bg-bg/95 px-4 py-2.5 text-xs text-fg shadow-xl backdrop-blur"
    >
      {phase === "recording" && (
        <span className="inline-flex size-2 shrink-0 rounded-full bg-danger animate-pulse" aria-hidden="true" />
      )}
      {phase === "recording" && <Mic className="size-3.5 shrink-0 text-sky-300" />}
      {(phase === "transcribing" || phase === "thinking") && (
        <LoaderCircle className="size-3.5 shrink-0 animate-spin text-sky-300" />
      )}
      <span className={phase === "error" ? "text-danger" : "truncate text-muted"}>{note}</span>
      {phase === "recording" && (
        <button
          type="button"
          onClick={finishRecordingAndSend}
          className="inline-flex shrink-0 items-center gap-1 rounded-[var(--radius-sm)] bg-surface-2 px-2 py-1 text-[0.7rem] text-fg hover:bg-surface"
          aria-label="Send voice command"
        >
          <Square className="size-3 fill-current" />
          Send
        </button>
      )}
      <button
        type="button"
        onClick={cancelCapture}
        className="inline-flex size-6 shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-subtle hover:bg-surface hover:text-fg"
        aria-label="Cancel voice capture"
      >
        <X className="size-3.5" />
      </button>
    </div>
  );
}
