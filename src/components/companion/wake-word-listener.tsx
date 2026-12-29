import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { askChief, interruptCurrentResponse } from "@/lib/ai/ask";
import { announceScreenSaverWake } from "@/lib/ambient/screen-saver-events";
import { useCompanion } from "@/lib/companion/store";
import { pushMicFrame } from "@/lib/voice/audio-level";
import { createSpeechInput } from "@/lib/voice/speech-input";
import { cosineSimilarity, startMicAnalyser, type LiveMicMonitorHandle } from "@/lib/voice/speaker-lock";
import type { SpeechInputHandle } from "@/lib/voice/speech-input";

function extractRequest(transcript: string): string | null {
  const normalized = transcript
    .toLowerCase()
    .replace(/[.,!?]/g, " ")
    .replace(/\b(chief|cheif|chef)\b/g, "chief")
    .replace(/\s+/g, " ")
    .trim();
  const match = normalized.match(/\bhey\s+chief\b\s*(.*)$/i);
  return match ? match[1].trim() : null;
}

export function WakeWordListener() {
  const enabled = useCompanion((s) => s.alwaysListening);
  const voiceInputMode = useCompanion((s) => s.voiceInputMode);
  const handleRef = useRef<SpeechInputHandle | null>(null);
  const monitorRef = useRef<LiveMicMonitorHandle | null>(null);
  const followUpRef = useRef(false);
  const busyRef = useRef(false);
  const warnedRef = useRef(false);

  useEffect(() => {
    let followUpTimer: ReturnType<typeof setTimeout> | null = null;
    const clearFollowUpTimer = () => {
      if (followUpTimer) clearTimeout(followUpTimer);
      followUpTimer = null;
    };

    if (!enabled || voiceInputMode === "conversation") {
      handleRef.current?.stop();
      handleRef.current = null;
      monitorRef.current?.stop();
      monitorRef.current = null;
      followUpRef.current = false;
      clearFollowUpTimer();
      if (voiceInputMode !== "conversation" && useCompanion.getState().presence === "listening") {
        useCompanion.getState().setPresence("idle");
      }
      return;
    }

    let cancelled = false;
    let releaseLock: (() => void) | null = null;
    const lockAbort = new AbortController();

    function startListening() {
      if (cancelled || handleRef.current) return;

      void startMicAnalyser({
        onLevel: (level, bands) => pushMicFrame(level, bands),
        bargeInEnabled: () => useCompanion.getState().fullDuplexEnabled,
        bargeInActive: () => useCompanion.getState().presence === "speaking",
        onBargeIn: () => {
          interruptCurrentResponse();
          busyRef.current = false;
          useCompanion.getState().setPresence("listening");
        },
      })
        .then((monitor) => {
          if (cancelled) monitor.stop();
          else monitorRef.current = monitor;
        })
        .catch(() => {
          // Mic analyser is optional for wake-word recognition
        });

      const handle = createSpeechInput(
        {
          onTranscript: (transcript) => {
            if (busyRef.current) return;
            const request = followUpRef.current ? transcript : extractRequest(transcript);
            if (request === null) return;

            // Enforce local speaker voiceprint lock before dispatching request
            const lock = useCompanion.getState().speakerLock;
            if (lock.enabled && lock.vector.length === 16) {
              const latest = monitorRef.current?.getLatestVector();
              if (!latest) {
                toast("Speaker lock could not sample your voice. Try speaking slightly louder.");
                return;
              }
              const score = cosineSimilarity(lock.vector, latest);
              if (score < lock.threshold) {
                toast(`Voiceprint mismatch (${Math.round(score * 100)}%). Request ignored.`);
                return;
              }
            }

            announceScreenSaverWake();
            if (!request) {
              followUpRef.current = true;
              clearFollowUpTimer();
              followUpTimer = setTimeout(() => {
                followUpRef.current = false;
                followUpTimer = null;
              }, 8000);
              return;
            }
            followUpRef.current = false;
            clearFollowUpTimer();
            busyRef.current = true;
            void askChief(request, { speak: true }).finally(() => {
              busyRef.current = false;
            });
          },
          onError: (message, terminal) => {
            if (terminal) {
              handleRef.current?.stop();
              handleRef.current = null;
              monitorRef.current?.stop();
              monitorRef.current = null;
              followUpRef.current = false;
              clearFollowUpTimer();
              useCompanion.getState().setAlwaysListening(false);
              useCompanion.getState().setPresence("idle");
            }
            toast(
              terminal
                ? `Hey Chief listening stopped: ${message}. Re-enable it in Settings to try again.`
                : `Hey Chief listening stopped: ${message}.`,
            );
          },
        },
        { localOnly: true },
      );

      if (!handle) {
        useCompanion.getState().setAlwaysListening(false);
        monitorRef.current?.stop();
        monitorRef.current = null;
        if (!warnedRef.current) {
          toast(
            "This browser does not support on-device wake-word recognition. Listening remains off.",
          );
          warnedRef.current = true;
        }
        return;
      }
      handleRef.current = handle;
      handle.start();
      useCompanion.getState().setPresence("listening");
    }

    if (navigator.locks) {
      void navigator.locks
        .request("chief-speech-input", { signal: lockAbort.signal }, async (lock) => {
          if (!lock) {
            return;
          }
          if (cancelled) return;
          startListening();
          await new Promise<void>((resolve) => {
            releaseLock = resolve;
          });
        })
        .catch((error: unknown) => {
          if (!cancelled && !(error instanceof DOMException && error.name === "AbortError")) {
            const message = error instanceof Error ? error.message : "Could not start listening.";
            toast(`Hey Chief listening stopped: ${message}`);
          }
        });
    } else {
      startListening();
    }

    return () => {
      cancelled = true;
      lockAbort.abort();
      releaseLock?.();
      handleRef.current?.stop();
      handleRef.current = null;
      monitorRef.current?.stop();
      monitorRef.current = null;
      followUpRef.current = false;
      clearFollowUpTimer();
    };
  }, [enabled, voiceInputMode]);

  return null;
}
