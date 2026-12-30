import { useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, LoaderCircle, Mic, Square, VolumeX } from "lucide-react";
import { PresenceOrb } from "@/components/presence/orb";
import { Button } from "@/components/ui/button";
import { askChief, interruptCurrentResponse } from "@/lib/ai/ask";
import { transcribeAudio } from "@/lib/ai/transcribe";
import { useCompanion } from "@/lib/companion/store";

export const Route = createFileRoute("/voice")({
  component: VoiceHudPage,
});

const QUICK_CHIPS = [
  "Check status",
  "Next meeting",
  "Start a 25 minute timer",
  "Open Pilot",
];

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

function VoiceHudPage() {
  const presence = useCompanion((s) => s.presence);
  const [phase, setPhase] = useState<"idle" | "recording" | "transcribing" | "thinking">("idle");
  const [transcript, setTranscript] = useState("");
  const [reply, setReply] = useState("");
  const [error, setError] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  async function runPrompt(text: string) {
    setError(null);
    setTranscript(text);
    setPhase("thinking");
    const res = await askChief(text, { speak: true });
    setPhase("idle");
    if (!res.ok && !res.interrupted) {
      setError(res.error);
      return;
    }
    if (res.ok) setReply(res.reply);
  }

  async function toggleMic() {
    if (phase === "recording") {
      setPhase("transcribing");
      recorderRef.current?.stop();
      return;
    }
    setError(null);
    interruptCurrentResponse();
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setError("Microphone recording isn't available in this browser.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const rec = new MediaRecorder(stream);
      recorderRef.current = rec;
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      rec.onstop = () => {
        streamRef.current?.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        const mime = rec.mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type: mime });
        chunksRef.current = [];
        void (async () => {
          try {
            const audioBase64 = await blobToBase64(blob);
            const stt = await transcribeAudio({ data: { audioBase64, mimeType: mime } });
            if (!stt.ok) {
              setPhase("idle");
              useCompanion.getState().setPresence("idle");
              setError(stt.error || "Could not transcribe.");
              return;
            }
            await runPrompt(stt.text);
          } catch (err) {
            setPhase("idle");
            useCompanion.getState().setPresence("idle");
            setError(err instanceof Error ? err.message : "Voice request failed.");
          }
        })();
      };
      rec.start();
      useCompanion.getState().setPresence("listening");
      setPhase("recording");
    } catch {
      setError("Microphone permission denied.");
    }
  }

  const orbMode =
    phase === "recording"
      ? "listening"
      : phase === "transcribing" || phase === "thinking"
        ? "thinking"
        : presence;

  return (
    <div className="mx-auto flex min-h-[78dvh] max-w-xl flex-col items-center justify-between gap-6 py-4 text-center">
      <div className="flex w-full items-center justify-between">
        <Link
          to="/companion"
          className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-fg"
        >
          <ArrowLeft className="size-3.5" />
          Full Talk
        </Link>
        <span className="font-mono text-[0.68rem] tracking-widest text-subtle uppercase">
          Voice HUD
        </span>
      </div>

      <div className="flex flex-col items-center gap-5">
        <button
          type="button"
          onClick={() => void toggleMic()}
          className="border-none bg-transparent p-2 focus:outline-none"
          aria-label={phase === "recording" ? "Stop and send voice command" : "Tap to speak to Chief"}
        >
          <PresenceOrb state={presence} mode={orbMode} size="hud" showHudRings />
        </button>

        <div className="space-y-2">
          <p className="text-xs tracking-[0.22em] text-muted uppercase">
            {phase === "recording"
              ? "Listening — tap orb to send"
              : phase === "transcribing"
                ? "Transcribing…"
                : phase === "thinking"
                  ? "Thinking…"
                  : presence === "speaking"
                    ? "Speaking…"
                    : "Tap the orb to talk"}
          </p>
          {transcript && <p className="text-sm text-subtle">“{transcript}”</p>}
          {reply && <p className="max-w-md text-sm leading-relaxed text-fg">{reply}</p>}
          {error && <p className="text-xs text-danger">{error}</p>}
        </div>
      </div>

      <div className="w-full space-y-4">
        <div className="flex flex-wrap justify-center gap-2">
          {QUICK_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => void runPrompt(chip)}
              className="rounded-[var(--radius-md)] border border-border bg-surface px-3 py-1.5 text-xs text-muted hover:text-fg"
            >
              {chip}
            </button>
          ))}
        </div>

        <div className="flex justify-center gap-3">
          <Button type="button" size="lg" onClick={() => void toggleMic()}>
            {phase === "recording" ? (
              <>
                <Square className="mr-2 size-4 fill-current" />
                Send
              </>
            ) : phase === "transcribing" || phase === "thinking" ? (
              <>
                <LoaderCircle className="mr-2 size-4 animate-spin" />
                Working…
              </>
            ) : (
              <>
                <Mic className="mr-2 size-4" />
                Speak
              </>
            )}
          </Button>
          <Button
            type="button"
            size="lg"
            variant="outline"
            onClick={() => {
              interruptCurrentResponse();
              useCompanion.getState().setPresence("idle");
              setPhase("idle");
            }}
            aria-label="Stop speaking"
          >
            <VolumeX className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
