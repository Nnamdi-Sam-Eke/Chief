import { useState } from "react";
import { Fingerprint, Mic, ShieldCheck, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { useCompanion } from "@/lib/companion/store";
import {
  captureVoiceprintSample,
  cosineSimilarity,
  mergeVoiceprints,
} from "@/lib/voice/speaker-lock";

export function SpeakerLockPanel() {
  const speakerLock = useCompanion((s) => s.speakerLock);
  const fullDuplexEnabled = useCompanion((s) => s.fullDuplexEnabled);
  const setSpeakerLock = useCompanion((s) => s.setSpeakerLock);
  const setFullDuplexEnabled = useCompanion((s) => s.setFullDuplexEnabled);

  const [busy, setBusy] = useState<"enroll" | "verify" | null>(null);
  const [progress, setProgress] = useState(0);
  const [level, setLevel] = useState(0);
  const [lastMatch, setLastMatch] = useState<{ score: number; matched: boolean } | null>(null);

  const hasPrint = speakerLock.vector.length === 16;

  async function enrollSample() {
    setBusy("enroll");
    setProgress(0);
    setLastMatch(null);
    try {
      toast("Speak clearly for 2 seconds: \"Hey Chief, confirm my voiceprint.\"");
      const sample = await captureVoiceprintSample(2200, (pct, lvl) => {
        setProgress(pct);
        setLevel(lvl);
      });
      const merged = mergeVoiceprints(speakerLock.vector, sample.vector, speakerLock.enrolledSamples);
      setSpeakerLock({
        vector: merged,
        enrolledSamples: speakerLock.enrolledSamples + 1,
        enrolledAt: new Date().toISOString(),
        enabled: true,
      });
      toast.success(
        `Voiceprint sample ${speakerLock.enrolledSamples + 1} saved locally. Add 2–3 samples for tighter matching.`,
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not capture voiceprint sample.");
    } finally {
      setBusy(null);
      setProgress(0);
      setLevel(0);
    }
  }

  async function verifySample() {
    if (!hasPrint) return;
    setBusy("verify");
    setProgress(0);
    try {
      const sample = await captureVoiceprintSample(1800, (pct, lvl) => {
        setProgress(pct);
        setLevel(lvl);
      });
      const score = cosineSimilarity(speakerLock.vector, sample.vector);
      const matched = score >= speakerLock.threshold;
      setLastMatch({ score, matched });
      toast(
        matched
          ? `Voice matched (${Math.round(score * 100)}%).`
          : `Voice rejected (${Math.round(score * 100)}%).`,
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Voice verification failed.");
    } finally {
      setBusy(null);
      setProgress(0);
      setLevel(0);
    }
  }

  function clearVoiceprint() {
    setSpeakerLock({
      enabled: false,
      vector: [],
      enrolledSamples: 0,
      enrolledAt: undefined,
    });
    setLastMatch(null);
    toast("Voiceprint removed from this device.");
  }

  return (
    <section className="space-y-4 rounded-[var(--radius-xl)] bg-surface p-5 shadow-[var(--shadow-border)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Fingerprint className="size-4 text-sky-300" />
            <h2 className="font-display text-2xl">Voiceprint lock & full-duplex</h2>
          </div>
          <p className="mt-1 text-sm text-muted">
            On-device acoustic speaker lock keeps wake-word commands restricted to your voice. Raw
            audio never leaves this browser.
          </p>
        </div>
        <Badge tone={speakerLock.enabled && hasPrint ? "ok" : "default"}>
          {speakerLock.enabled && hasPrint
            ? `Locked · ${speakerLock.enrolledSamples} sample${speakerLock.enrolledSamples === 1 ? "" : "s"}`
            : hasPrint
              ? "Enrolled (off)"
              : "Not enrolled"}
        </Badge>
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-border pt-4">
        <div>
          <div className="text-sm font-medium">Require speaker match</div>
          <p className="mt-1 text-xs text-subtle">
            Ignores wake-word requests below your similarity threshold.
          </p>
        </div>
        <Switch
          checked={speakerLock.enabled}
          disabled={!hasPrint}
          onCheckedChange={(enabled) => setSpeakerLock({ enabled })}
          aria-label="Require speaker match"
        />
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-border pt-4">
        <div>
          <div className="text-sm font-medium">Full-duplex barge-in</div>
          <p className="mt-1 text-xs text-subtle">
            Interrupt Chief mid-sentence just by speaking over the reply while listening is active.
          </p>
        </div>
        <Switch
          checked={fullDuplexEnabled}
          onCheckedChange={setFullDuplexEnabled}
          aria-label="Full-duplex barge-in"
        />
      </div>

      <div className="space-y-2 border-t border-border pt-4">
        <div className="flex items-center justify-between text-xs text-subtle">
          <span>Match sensitivity threshold</span>
          <span className="tabular-nums text-fg">{Math.round(speakerLock.threshold * 100)}%</span>
        </div>
        <input
          type="range"
          min={65}
          max={94}
          step={1}
          value={Math.round(speakerLock.threshold * 100)}
          onChange={(e) => setSpeakerLock({ threshold: Number(e.target.value) / 100 })}
          className="w-full accent-sky-400"
          aria-label="Speaker lock threshold"
        />
      </div>

      {hasPrint && (
        <div className="space-y-2 rounded-[var(--radius-md)] bg-surface-2 p-3">
          <div className="flex items-center justify-between text-[0.68rem] tracking-[0.14em] text-subtle uppercase">
            <span>16-band local voice signature</span>
            <span className="flex items-center gap-1 text-ok">
              <ShieldCheck className="size-3" /> Device-local
            </span>
          </div>
          <div className="flex h-12 items-end gap-1" aria-hidden="true">
            {speakerLock.vector.map((v, i) => (
              <div
                key={i}
                className="flex-1 rounded-t bg-sky-400/70 transition-all"
                style={{ height: `${Math.max(10, Math.round(v * 260))}%` }}
              />
            ))}
          </div>
        </div>
      )}

      {busy && (
        <div className="space-y-2 rounded-[var(--radius-md)] bg-surface-2 p-3">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>{busy === "enroll" ? "Sampling voiceprint…" : "Testing voice match…"}</span>
            <span className="tabular-nums">{progress}%</span>
          </div>
          <Progress value={progress} />
          <div className="h-1.5 overflow-hidden rounded-full bg-bg">
            <div
              className="h-full bg-sky-400 transition-all duration-75"
              style={{ width: `${Math.round(level * 100)}%` }}
            />
          </div>
        </div>
      )}

      {lastMatch && (
        <div
          className={`rounded-[var(--radius-md)] px-3 py-2 text-xs ${
            lastMatch.matched ? "bg-ok/15 text-ok" : "bg-danger/15 text-danger"
          }`}
        >
          Live test result: {Math.round(lastMatch.score * 100)}% similarity —{" "}
          {lastMatch.matched ? "matches enrolled speaker" : "below threshold"}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={() => void enrollSample()} disabled={busy !== null}>
          <Mic className="size-4" />
          {hasPrint ? "Add voice sample" : "Enroll voiceprint"}
        </Button>
        {hasPrint && (
          <>
            <Button size="sm" variant="outline" onClick={() => void verifySample()} disabled={busy !== null}>
              Test match
            </Button>
            <Button size="sm" variant="ghost" onClick={clearVoiceprint} disabled={busy !== null}>
              <Trash2 className="size-4" />
              Clear
            </Button>
          </>
        )}
      </div>
    </section>
  );
}
