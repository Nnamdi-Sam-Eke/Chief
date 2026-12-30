import { useEffect, useRef, useState } from "react";
import {
  ClipboardPaste,
  Expand,
  FolderOpen,
  MessageSquare,
  Mic,
  MonitorUp,
  Send,
  Square,
  Trash2,
  Volume2,
  X,
} from "lucide-react";
import { PresenceOrb, PresenceStatus } from "@/components/presence/orb";
import { InlinePilotActionCard } from "@/components/companion/pilot-action-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { askChief, interruptCurrentResponse } from "@/lib/ai/ask";
import { suggestedPrompts } from "@/lib/companion/insights";
import { useCompanion } from "@/lib/companion/store";
import { isElectronRuntime } from "@/lib/electron-bridge";
import { runPilotAction } from "@/lib/pilot/run-action";
import { pushMicFrame } from "@/lib/voice/audio-level";
import {
  cosineSimilarity,
  startMicAnalyser,
  type LiveMicMonitorHandle,
} from "@/lib/voice/speaker-lock";
import { createSpeechInput } from "@/lib/voice/speech-input";
import type { SpeechInputHandle } from "@/lib/voice/speech-input";
import type { ChatMessage, PilotAction } from "@/lib/companion/types";
import { cn, uid } from "@/lib/utils";
import { toast } from "sonner";

type PendingTurn = {
  userMessage: ChatMessage;
  assistantMessageId: string;
};

function mergePendingTurns(messages: ChatMessage[], pendingTurns: PendingTurn[]) {
  const merged = messages.filter(
    (message) => !(message.id.startsWith("stream-") && !message.content),
  );
  for (const turn of pendingTurns) {
    if (merged.some((message) => message.id === turn.userMessage.id)) continue;
    const assistantIndex = merged.findIndex((message) => message.id === turn.assistantMessageId);
    merged.splice(assistantIndex < 0 ? merged.length : assistantIndex, 0, turn.userMessage);
  }
  return merged;
}

function renderChatMessage(message: ChatMessage, pilotActions: PilotAction[]) {
  const linkedActions = (message.pilotActionIds ?? [])
    .map((id) => pilotActions.find((action) => action.id === id))
    .filter((action): action is PilotAction => Boolean(action));

  return (
    <article
      key={message.id}
      className={cn("max-w-[42rem]", message.role === "user" ? "ml-auto" : "mr-auto")}
    >
      <div
        className={cn(
          "rounded-[var(--radius-lg)] px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap",
          message.role === "user"
            ? "bg-surface-2 text-fg shadow-[var(--shadow-border)]"
            : "bg-surface text-fg shadow-[var(--shadow-border)]",
        )}
      >
        {message.content}
      </div>
      {message.mutations && message.mutations.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {message.mutations.map((mutation, index) => (
            <Badge key={`${message.id}-${index}`}>
              {mutation.kind}: {mutation.label}
            </Badge>
          ))}
        </div>
      )}
      {linkedActions.map((action) => (
        <InlinePilotActionCard key={action.id} action={action} />
      ))}
      {message.draft && (
        <div className="mt-2 rounded-[var(--radius-lg)] bg-surface-2 p-3 shadow-[var(--shadow-border)]">
          <div className="text-[0.65rem] tracking-[0.16em] text-subtle uppercase">
            Prepared {message.draft.kind}
          </div>
          <div className="mt-1 text-sm font-medium">{message.draft.title}</div>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-muted">
            {message.draft.body}
          </p>
          <Button
            size="sm"
            variant="outline"
            className="mt-3"
            onClick={() => {
              if (isElectronRuntime() && window.chief?.writeClipboardText) {
                void window.chief.writeClipboardText(message.draft!.body).then((ok) => {
                  toast(ok ? "Copied draft" : "Could not copy draft");
                });
              } else {
                void navigator.clipboard.writeText(message.draft!.body);
                toast("Copied draft");
              }
            }}
          >
            Copy
          </Button>
        </div>
      )}
    </article>
  );
}

export function CompanionPage({ preset }: { preset?: string }) {
  const world = useCompanion();
  const [text, setText] = useState(preset ?? "");
  const [error, setError] = useState<string | null>(null);
  const [screenCapture, setScreenCapture] = useState<string | null>(null);
  const [screenBusy, setScreenBusy] = useState(false);
  const [fileContext, setFileContext] = useState<{ label: string; text: string } | null>(null);
  const [viewChoiceOpen, setViewChoiceOpen] = useState(true);
  const [facefulMode, setFacefulMode] = useState(false);
  const [pendingTurns, setPendingTurns] = useState<PendingTurn[]>([]);
  const scroller = useRef<HTMLDivElement>(null);
  const folderInput = useRef<HTMLInputElement>(null);
  const speechHandleRef = useRef<SpeechInputHandle | null>(null);
  const micMonitorRef = useRef<LiveMicMonitorHandle | null>(null);
  const responseAbortRef = useRef<AbortController | null>(null);
  const prompts = suggestedPrompts(world);
  const transcriptMessages = mergePendingTurns(world.messages, pendingTurns);

  useEffect(() => {
    scroller.current?.scrollTo({
      top: scroller.current.scrollHeight,
      behavior: world.presence === "thinking" ? "auto" : "smooth",
    });
  }, [world.messages, world.presence, pendingTurns, facefulMode]);

  useEffect(() => {
    if (preset) setText(preset);
  }, [preset]);

  useEffect(() => {
    if (!world.screenContextEnabled) setScreenCapture(null);
  }, [world.screenContextEnabled]);

  useEffect(() => {
    if (!world.localFileAccessEnabled) setFileContext(null);
  }, [world.localFileAccessEnabled]);

  useEffect(() => {
    const applySnapshot = (dataUrl: string) => {
      if (!dataUrl) return;
      setViewChoiceOpen(false);
      setScreenCapture(dataUrl);
      setText((prev) => (prev.trim() ? prev : "What's on my screen?"));
      toast("Quick screenshot attached — hit Send to explain.");
    };

    try {
      const pending = sessionStorage.getItem("chief:pending-screen-explain");
      if (pending) {
        sessionStorage.removeItem("chief:pending-screen-explain");
        applySnapshot(pending);
      }
    } catch {
      // ignore storage errors
    }

    const onExplain = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail;
      if (typeof detail === "string" && detail) {
        try {
          sessionStorage.removeItem("chief:pending-screen-explain");
        } catch {
          // ignore
        }
        applySnapshot(detail);
      }
    };
    window.addEventListener("chief:quick-screen-explain", onExplain);
    return () => window.removeEventListener("chief:quick-screen-explain", onExplain);
  }, []);

  async function attachClipboardText() {
    if (!isElectronRuntime() || !window.chief?.readClipboardText) return;
    try {
      const res = await window.chief.readClipboardText();
      if (!res.ok || !res.text) {
        toast(res.error || "Clipboard is empty.");
        return;
      }
      setFileContext({ label: "Clipboard snippet", text: res.text });
      toast("Clipboard attached for your next message only.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not read clipboard.");
    }
  }

  async function captureScreen() {
    if (!world.screenContextEnabled || screenBusy) return;
    setScreenBusy(true);
    if (isElectronRuntime() && window.chief?.captureScreenSnapshot) {
      try {
        const snapshot = await window.chief.captureScreenSnapshot();
        if (!snapshot.ok || !snapshot.dataUrl) {
          toast.error(snapshot.error || "Enable screen capture in Settings to take snapshots.");
          return;
        }
        setScreenCapture(snapshot.dataUrl);
        toast("Desktop screenshot attached for your next message only.");
        return;
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Screen capture failed.");
        return;
      } finally {
        setScreenBusy(false);
      }
    }
    if (!navigator.mediaDevices?.getDisplayMedia) {
      setScreenBusy(false);
      toast("Screen capture is not available in this environment.");
      return;
    }
    let stream: MediaStream | null = null;
    try {
      stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
      const video = document.createElement("video");
      video.muted = true;
      const metadataReady = new Promise<void>((resolve, reject) => {
        video.onloadedmetadata = () => resolve();
        video.onerror = () => reject(new Error("Could not read the selected screen."));
      });
      video.srcObject = stream;
      await metadataReady;
      await video.play();
      let width = video.videoWidth;
      let height = video.videoHeight;
      const scale = Math.min(1, 1280 / width, 900 / height);
      width = Math.round(width * scale);
      height = Math.round(height * scale);
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Screen capture could not be prepared.");
      let dataUrl = "";
      for (let attempt = 0; attempt < 4; attempt += 1) {
        canvas.width = width;
        canvas.height = height;
        context.drawImage(video, 0, 0, width, height);
        dataUrl = canvas.toDataURL("image/jpeg", 0.62);
        if (dataUrl.length <= 850000) break;
        width = Math.round(width * 0.75);
        height = Math.round(height * 0.75);
      }
      if (!dataUrl || dataUrl.length > 850000) {
        throw new Error("That screen is too large to attach. Try sharing a smaller window.");
      }
      setScreenCapture(dataUrl);
      toast("Screen captured. It will only be sent with your next message.");
    } catch (captureError) {
      const message =
        captureError instanceof Error ? captureError.message : "Screen capture was cancelled.";
      if (
        !message.toLowerCase().includes("permission denied") &&
        !message.toLowerCase().includes("cancel")
      ) {
        toast(message);
      }
    } finally {
      stream?.getTracks().forEach((track) => track.stop());
      setScreenBusy(false);
    }
  }

  async function attachWorkspaceFolder() {
    if (!world.localFileAccessEnabled) return;
    if (isElectronRuntime() && window.chief?.listWorkspaceFiles && window.chief?.readWorkspaceFile) {
      const list = await window.chief.listWorkspaceFiles();
      if (list.ok && list.files && list.files.length > 0) {
        const entries: string[] = [];
        let remaining = 16000;
        for (const relPath of list.files.slice(0, 12)) {
          if (remaining <= 0) break;
          const file = await window.chief.readWorkspaceFile(relPath);
          if (!file.ok || !file.content) continue;
          const snippet = file.content.slice(0, remaining);
          entries.push(`--- ${relPath} ---\n${snippet}`);
          remaining -= snippet.length;
        }
        if (entries.length > 0) {
          setFileContext({
            label: `${entries.length} workspace file${entries.length === 1 ? "" : "s"}`,
            text: entries.join("\n\n"),
          });
          toast("Loaded files from your approved desktop workspace folder.");
          return;
        }
      }
    }
    folderInput.current?.click();
  }

  async function attachFolder(files: File[]) {
    if (!world.localFileAccessEnabled) return;
    const supported =
      /\.(txt|md|csv|json|ya?ml|toml|js|jsx|ts|tsx|css|html|xml|log|py|go|rs|java|c|cpp|h|sql|sh|ps1)$/i;
    const selected = files.filter((file) => supported.test(file.name)).slice(0, 20);
    const entries: string[] = [];
    let remaining = 16000;
    for (const file of selected) {
      if (file.size > 512000 || remaining <= 0) continue;
      const content = (await file.text()).slice(0, remaining);
      if (!content) continue;
      entries.push(`--- ${file.webkitRelativePath || file.name} ---\n${content}`);
      remaining -= content.length;
    }
    if (entries.length === 0) {
      toast("No supported text files found in that folder.");
      return;
    }
    setFileContext({
      label: `${entries.length} text file${entries.length === 1 ? "" : "s"}`,
      text: entries.join("\n\n"),
    });
    toast("Selected folder content is ready for your next message only.");
  }

  async function send(raw?: string) {
    const hasContext = Boolean(screenCapture || fileContext);
    const message =
      (raw ?? text).trim() ||
      (hasContext ? "Please review the context I attached and tell me what matters." : "");
    const store = useCompanion.getState();
    if (
      !message ||
      (responseAbortRef.current && !responseAbortRef.current.signal.aborted)
    ) {
      return;
    }
    const responseController = new AbortController();
    responseAbortRef.current = responseController;
    const displayMessage = [
      message,
      screenCapture ? "[Screen capture attached]" : "",
      fileContext ? `[${fileContext.label} attached]` : "",
    ]
      .filter(Boolean)
      .join("\n");
    const contextText = fileContext?.text;
    const imageDataUrl = screenCapture ?? undefined;
    const streamingAssistantId = `stream-${Date.now()}`;
    const pendingTurn: PendingTurn | null = facefulMode
      ? {
          userMessage: {
            id: uid("msg"),
            role: "user",
            content: displayMessage,
            created: new Date().toISOString(),
          },
          assistantMessageId: streamingAssistantId,
        }
      : null;
    if (pendingTurn) setPendingTurns((turns) => [...turns, pendingTurn]);
    setText("");
    setError(null);
    setScreenCapture(null);
    setFileContext(null);
    useCompanion.setState((state) => ({
      messages: [
        ...state.messages,
        {
          id: streamingAssistantId,
          role: "assistant",
          content: "",
          created: new Date().toISOString(),
        },
      ],
    }));

    // askChief itself owns the presence lifecycle now (thinking -> speaking,
    // if voice is on -> back to idle/listening) so the orb reflects Chief's
    // ACTUAL state in real time, including the full duration it's genuinely
    // speaking — not a local copy that only ever got flipped to "speaking"
    // after playback had already finished. Reading store.voiceEnabled fresh
    // (not the closured `world` prop) matters here since this function gets
    // captured once inside the conversation-mode recognition callback below,
    // not re-created per render.
    let res: Awaited<ReturnType<typeof askChief>>;
    try {
      res = await askChief(message, {
        speak: store.voiceEnabled,
        contextText,
        imageDataUrl,
        displayMessage,
        persist: false,
        signal: responseController.signal,
        onPartial: (partial) => {
          useCompanion.setState((state) => ({
            messages: state.messages.map((m) =>
              m.id === streamingAssistantId ? { ...m, content: partial } : m,
            ),
          }));
        },
      });
    } finally {
      if (responseAbortRef.current === responseController) responseAbortRef.current = null;
    }
    if (!res.ok) {
      const partialReply =
        useCompanion.getState().messages.find((m) => m.id === streamingAssistantId)?.content ?? "";
      useCompanion.setState((state) => ({
        messages: state.messages.filter((m) => m.id !== streamingAssistantId),
      }));
      if (res.interrupted) {
        store.ingestReply(
          displayMessage,
          partialReply.trim() ? `${partialReply.trimEnd()}\n\n[Interrupted]` : "I stopped to listen.",
          undefined,
          undefined,
          pendingTurn?.userMessage,
        );
        if (pendingTurn) {
          setPendingTurns((turns) =>
            turns.filter((turn) => turn.userMessage.id !== pendingTurn.userMessage.id),
          );
        }
        setError(null);
        return;
      }
      setError(res.error);
      store.ingestReply(
        pendingTurn?.userMessage.content ?? message,
        "I couldn't reach the reasoning layer. Your world model is still here — try again in a moment.",
        undefined,
        undefined,
        pendingTurn?.userMessage,
      );
      if (pendingTurn) {
        setPendingTurns((turns) =>
          turns.filter((turn) => turn.userMessage.id !== pendingTurn.userMessage.id),
        );
      }
      return;
    }

    useCompanion.setState((state) => ({
      messages: state.messages.filter((m) => m.id !== streamingAssistantId),
    }));
    useCompanion
      .getState()
      .ingestReply(displayMessage, res.reply, res.mutations, res.parseFailed, pendingTurn?.userMessage);
    if (pendingTurn) {
      setPendingTurns((turns) =>
        turns.filter((turn) => turn.userMessage.id !== pendingTurn.userMessage.id),
      );
    }
  }

  const sendRef = useRef(send);
  sendRef.current = send;

  // "Conversation mode": click once, then just talk — no wake word, no
  // re-clicking per message, the same way typing-and-hitting-enter doesn't
  // need re-arming. The tricky part is that this mic must NOT keep listening
  // while Chief is actually speaking its reply out loud, or it can hear
  // itself through your speakers and reply to its own voice in a feedback
  // loop — so this effect pauses listening for the "thinking"/"speaking"
  // window and resumes the moment presence returns to idle/listening. This
  // applies identically to both speech-input backends (browser or Whisper),
  // which is exactly why that concern lives here rather than inside either
  // backend.
  const [conversationMode, setConversationMode] = useState(false);
  const conversationPaused = world.presence === "thinking" || world.presence === "speaking";

  useEffect(() => {
    if (!conversationMode) {
      speechHandleRef.current?.stop();
      speechHandleRef.current = null;
      return;
    }
    if (conversationPaused) {
      speechHandleRef.current?.stop();
      speechHandleRef.current = null;
      return;
    }
    if (speechHandleRef.current) return; // already listening, nothing to do

    let cancelled = false;
    let releaseLock: (() => void) | null = null;
    const lockAbort = new AbortController();

    function startConversationInput() {
      if (cancelled || speechHandleRef.current) return;
      const handle = createSpeechInput({
        onTranscript: (transcript) => {
          if (!transcript) return;
          const lock = useCompanion.getState().speakerLock;
          if (lock.enabled && lock.vector.length === 16) {
            const latest = micMonitorRef.current?.getLatestVector();
            if (!latest) {
              toast("Speaker lock could not sample your voice. Try speaking slightly louder.");
              return;
            }
            const score = cosineSimilarity(lock.vector, latest);
            if (score < lock.threshold) {
              toast(`Voiceprint mismatch (${Math.round(score * 100)}%). Ignored.`);
              return;
            }
          }
          const normalized = transcript.trim().toLowerCase().replace(/[.!]+$/, "");
          const latestPendingPilot = (useCompanion.getState().pilotActions ?? []).find(
            (action) => action.status === "pending" && action.source === "chat",
          );
          if (latestPendingPilot) {
            if (/^(confirm|run it|approve|go ahead|yes run it|yes do it|launch it)$/.test(normalized)) {
              void runPilotAction(latestPendingPilot).then((res) => {
                if (res.ok) toast.success(`Voice-confirmed: ${res.message}`);
                else toast.error(res.message);
              });
              return;
            }
            if (/^(cancel|dismiss|skip that|no cancel|reject)$/.test(normalized)) {
              useCompanion
                .getState()
                .resolvePilotAction(latestPendingPilot.id, "rejected", "Dismissed by voice.");
              toast("Action dismissed by voice.");
              return;
            }
          }
          void sendRef.current(transcript);
        },
        onSpeechActivity: (active) => {
          if (!facefulMode) return;
          const companion = useCompanion.getState();
          if (active) companion.setPresence("listening");
          else if (companion.presence === "listening") companion.setPresence("idle");
        },
        onError: (message, terminal) => {
          toast(`Conversation mode stopped: ${message}`);
          if (terminal) {
            setConversationMode(false);
            useCompanion.getState().setVoiceInputMode(null);
            useCompanion.getState().setPresence("idle");
          }
        },
      });
      if (!handle) {
        toast("Voice input isn’t available in this browser. Type instead.");
        setConversationMode(false);
        useCompanion.getState().setVoiceInputMode(null);
        useCompanion.getState().setPresence("idle");
        return false;
      }
      speechHandleRef.current = handle;
      handle.start();
      useCompanion.getState().setPresence(facefulMode ? "idle" : "listening");
      return true;
    }

    if (navigator.locks) {
      void navigator.locks
        .request("chief-speech-input", { signal: lockAbort.signal }, async (lock) => {
          if (!lock || !startConversationInput()) return;
          await new Promise<void>((resolve) => {
            releaseLock = resolve;
          });
        })
        .catch((error: unknown) => {
          if (!cancelled && !(error instanceof DOMException && error.name === "AbortError")) {
            toast(
              `Conversation mode stopped: ${error instanceof Error ? error.message : "Could not start listening."}`,
            );
            setConversationMode(false);
            useCompanion.getState().setVoiceInputMode(null);
            useCompanion.getState().setPresence("idle");
          }
        });
    } else {
      startConversationInput();
    }

    return () => {
      cancelled = true;
      lockAbort.abort();
      releaseLock?.();
      speechHandleRef.current?.stop();
      speechHandleRef.current = null;
    };
  }, [conversationMode, conversationPaused, facefulMode]);

  useEffect(() => {
    if (!conversationMode) {
      micMonitorRef.current?.stop();
      micMonitorRef.current = null;
      return;
    }
    let cancelled = false;
    void startMicAnalyser({
      onLevel: (level, bands) => pushMicFrame(level, bands),
      bargeInEnabled: () => useCompanion.getState().fullDuplexEnabled,
      bargeInActive: () => useCompanion.getState().presence === "speaking",
      onBargeIn: () => {
        responseAbortRef.current?.abort();
        responseAbortRef.current = null;
        interruptCurrentResponse();
        useCompanion.getState().setPresence("listening");
      },
    })
      .then((monitor) => {
        if (cancelled) monitor.stop();
        else micMonitorRef.current = monitor;
      })
      .catch(() => {
        // Optional audio analyser; speech recognition can continue without it
      });

    return () => {
      cancelled = true;
      micMonitorRef.current?.stop();
      micMonitorRef.current = null;
    };
  }, [conversationMode]);

  useEffect(() => {
    if (conversationMode) return;
    if (
      !useCompanion.getState().alwaysListening &&
      useCompanion.getState().presence === "listening"
    ) {
      useCompanion.getState().setPresence("idle");
    }
  }, [conversationMode]);

  // Stop the mic if you navigate away mid-conversation.
  useEffect(() => {
    return () => {
      responseAbortRef.current?.abort();
      interruptCurrentResponse();
      useCompanion.getState().setVoiceInputMode(null);
      if (!useCompanion.getState().alwaysListening) {
        useCompanion.getState().setPresence("idle");
      }
      speechHandleRef.current?.stop();
      micMonitorRef.current?.stop();
      micMonitorRef.current = null;
    };
  }, []);

  function toggleConversationMode(showToast = true) {
    const next = !conversationMode;
    setConversationMode(next);
    if (next) {
      useCompanion.getState().setVoiceInputMode("conversation");
      if (showToast) {
        toast(
          "Conversation mode on — just talk. Tap the mic to interrupt and take the floor.",
        );
      }
    } else {
      useCompanion.getState().setVoiceInputMode(null);
    }
  }

  function interruptAndListen() {
    responseAbortRef.current?.abort();
    responseAbortRef.current = null;
    interruptCurrentResponse();
    setError(null);
    if (!conversationMode) {
      setConversationMode(true);
      useCompanion.getState().setVoiceInputMode("conversation");
    }
    useCompanion.getState().setPresence("idle");
  }

  function enterFacefulMode() {
    setViewChoiceOpen(false);
    setFacefulMode(true);
    if (!conversationMode) toggleConversationMode(false);
  }

  function exitFacefulMode() {
    setFacefulMode(false);
    if (conversationMode) toggleConversationMode(false);
    else useCompanion.getState().setVoiceInputMode(null);
  }

  if (facefulMode) {
    const facefulHint =
      world.presence === "thinking"
        ? "Thinking through your request"
        : world.presence === "speaking"
          ? "Chief is speaking"
          : world.presence === "listening"
            ? "Go ahead. Chief is listening."
            : conversationMode
              ? "Say something whenever you’re ready."
              : "Listening is paused.";

    return (
      <main className="faceful-mode" data-state={world.presence} aria-label="Faceful conversation">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="faceful-exit"
          aria-label="Exit Faceful mode"
          title="Exit Faceful mode"
          onClick={exitFacefulMode}
        >
          <X />
        </Button>
        <div className="faceful-center">
          <PresenceOrb state={world.presence} size="hud" showHudRings className="faceful-orb" />
          <PresenceStatus state={world.presence} className="faceful-status" />
          <p className="faceful-hint" aria-live="polite">
            {facefulHint}
          </p>
        </div>
        {world.presence === "thinking" || world.presence === "speaking" ? (
          <Button type="button" className="faceful-listen" onClick={interruptAndListen}>
            <Mic />
            Interrupt & speak
          </Button>
        ) : !conversationMode ? (
          <Button type="button" className="faceful-listen" onClick={() => toggleConversationMode()}>
            <Mic />
            Start listening
          </Button>
        ) : null}
      </main>
    );
  }

  return (
    <>
      <div className="mx-auto flex h-[calc(100dvh-7.5rem)] max-w-3xl flex-col md:h-[calc(100dvh-4rem)]">
        <header className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <PresenceOrb state={world.presence} size="sm" />
            <div>
              <h1 className="font-display text-2xl leading-none">Chief</h1>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <PresenceStatus state={world.presence} />
                <p className="text-xs text-subtle">
                  {world.presence === "thinking"
                    ? "Reasoning over your world model"
                    : world.presence === "listening"
                      ? "Microphone active"
                      : world.presence === "speaking"
                        ? "Audio reply in progress"
                        : world.profile.currentFocus || "Holding context"}
                </p>
              </div>
            </div>
          </div>
          <Button
            variant={world.voiceEnabled ? "default" : "outline"}
            size="sm"
            onClick={() => world.setVoiceEnabled(!world.voiceEnabled)}
          >
            <Volume2 />
            Voice {world.voiceEnabled ? "on" : "off"}
          </Button>
        </header>

        <div ref={scroller} className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">
          {transcriptMessages.length === 0 && (
            <div className="rounded-[var(--radius-xl)] bg-surface p-6 shadow-[var(--shadow-border)]">
              <p className="font-display text-2xl leading-snug text-fg">
                I’m holding your world. Don’t brief me from scratch.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Ask where things stand, capture a thought, or tell me to challenge the week. I’ll
                remember decisions, commitments, and ideas — and I’ll say when the work doesn’t
                match the goal.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {prompts.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => void send(q)}
                    className="rounded-full bg-surface-2 px-3 py-2 text-left text-xs text-muted shadow-[var(--shadow-border)] hover:text-fg"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {transcriptMessages.map((message) => renderChatMessage(message, world.pilotActions ?? []))}

          {world.presence === "thinking" &&
            !transcriptMessages.some((message) => message.id.startsWith("stream-") && message.content) && (
            <div className="flex items-center gap-3 text-sm text-muted">
              <PresenceOrb state="thinking" size="sm" />
              <span className="shimmer bg-clip-text">Reading the board…</span>
            </div>
          )}
        </div>

        {error && (
          <p className="mt-2 text-xs text-danger" role="alert">
            {error}
          </p>
        )}

        <div className="mt-3 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={!world.screenContextEnabled || screenBusy}
              onClick={() => void captureScreen()}
            >
              <MonitorUp />
              {screenBusy ? "Capturing…" : "Capture screen"}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={!world.localFileAccessEnabled}
              onClick={() => void attachWorkspaceFolder()}
            >
              <FolderOpen />
              Choose folder
            </Button>
            {isElectronRuntime() && window.chief?.readClipboardText && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => void attachClipboardText()}
              >
                <ClipboardPaste />
                Clipboard
              </Button>
            )}
            <input
              ref={folderInput}
              className="sr-only"
              type="file"
              multiple
              {...({ webkitdirectory: "" } as Record<string, string>)}
              onChange={(event) => {
                const files = Array.from(event.currentTarget.files ?? []);
                event.currentTarget.value = "";
                void attachFolder(files);
              }}
            />
          </div>
          {(screenCapture || fileContext) && (
            <div className="space-y-2 rounded-[var(--radius-md)] bg-surface px-3 py-2 shadow-[var(--shadow-border)]">
              <div className="flex items-center gap-3">
                {screenCapture && (
                  <img
                    src={screenCapture}
                    alt="Screen capture attached"
                    className="h-12 w-20 rounded object-cover"
                  />
                )}
                <p className="min-w-0 flex-1 text-xs text-muted">
                  {[screenCapture && "Screen capture", fileContext?.label]
                    .filter(Boolean)
                    .join(" · ")}{" "}
                  ready to send once.
                </p>
                <Button
                  type="button"
                  size="icon-sm"
                  variant="ghost"
                  aria-label="Remove attached context"
                  onClick={() => {
                    setScreenCapture(null);
                    setFileContext(null);
                  }}
                >
                  <Trash2 />
                </Button>
              </div>
              {fileContext && (
                <details className="text-xs text-muted">
                  <summary className="cursor-pointer">
                    Review selected file contents before sending
                  </summary>
                  <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap rounded bg-surface-2 p-2">
                    {fileContext.text}
                  </pre>
                </details>
              )}
            </div>
          )}
          <p className="text-xs text-subtle">
            Selected content is sent to Chief’s configured AI provider only when you send a message;
            it is not saved to your world memory.
          </p>
        </div>

        <form
          className="mt-3 flex items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            void send();
          }}
        >
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Enter Faceful mode"
            title="Enter Faceful mode"
            onClick={enterFacefulMode}
          >
            <Expand />
          </Button>
          <Button
            type="button"
            variant={
              world.presence === "thinking" || world.presence === "speaking"
                ? "default"
                : conversationMode
                  ? "default"
                  : "outline"
            }
            size="icon"
            aria-label={
              world.presence === "thinking" || world.presence === "speaking"
                ? "Interrupt Chief and speak"
                : conversationMode
                  ? "Stop conversation mode"
                  : "Start conversation mode (speak instead of typing)"
            }
            onClick={() =>
              world.presence === "thinking" || world.presence === "speaking"
                ? interruptAndListen()
                : toggleConversationMode()
            }
          >
            {world.presence === "thinking" || world.presence === "speaking" ? (
              <Mic />
            ) : conversationMode ? (
              <Square />
            ) : (
              <Mic />
            )}
          </Button>
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Talk to Chief"
            rows={2}
            className="min-h-12 resize-none"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void send();
              }
            }}
          />
          <Button
            type="submit"
            size="icon"
            disabled={
              (!text.trim() && !screenCapture && !fileContext) || world.presence === "thinking"
            }
            aria-label="Send"
          >
            <Send />
          </Button>
        </form>
      </div>
      <Dialog open={viewChoiceOpen} onOpenChange={setViewChoiceOpen}>
        <DialogContent
          title="Choose your Talk experience"
          className="max-h-[calc(100dvh-2rem)] overflow-y-auto"
        >
          <p className="-mt-2 mb-4 text-sm leading-relaxed text-muted">
            Choose the way you want to talk with Chief. Switch to Faceful anytime with the expand
            button beside the microphone.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <section className="flex flex-col rounded-[var(--radius-lg)] bg-surface-2 p-4">
              <p className="text-[0.65rem] font-semibold tracking-[0.18em] text-subtle uppercase">
                Faceless
              </p>
              <h3 className="mt-2 font-display text-xl">Keep the chat view</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">
                Stay with messages and the keyboard. Voice stays optional, just as it is now.
              </p>
              <Button
                type="button"
                variant="outline"
                className="mt-4"
                onClick={() => setViewChoiceOpen(false)}
              >
                <MessageSquare />
                Continue in chat
              </Button>
            </section>
            <section className="flex flex-col rounded-[var(--radius-lg)] bg-surface-2 p-4">
              <p className="text-[0.65rem] font-semibold tracking-[0.18em] text-sky-300 uppercase">
                Faceful
              </p>
              <h3 className="mt-2 font-display text-xl">Meet through the orb</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">
                A quiet, full-screen view with Chief’s animated orb. Your conversation stays in
                Talk and is available when you exit. Hands-free listening starts when you enter,
                pauses while Chief speaks, then resumes. Your browser or desktop speech service may
                process microphone audio; the recognized text goes to Chief.
              </p>
              <Button type="button" className="mt-4" onClick={enterFacefulMode}>
                <Mic />
                Enter Faceful
              </Button>
            </section>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
