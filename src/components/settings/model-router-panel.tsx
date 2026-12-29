import { useEffect, useState } from "react";
import { Cpu, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { getModelRouterStatus } from "@/lib/ai/model-router";
import type { ProviderStatusInfo } from "@/lib/ai/model-router.server";
import { useCompanion } from "@/lib/companion/store";
import { MODEL_PROVIDERS, type ModelProviderPreference } from "@/lib/companion/types";

const PROVIDER_LABELS: Record<ModelProviderPreference, string> = {
  auto: "Auto (Best available)",
  groq: "Groq Cloud",
  openrouter: "OpenRouter",
  nvidia: "NVIDIA Nemotron",
  openai: "OpenAI",
  ollama: "Ollama (Local)",
};

export function ModelRouterPanel() {
  const routing = useCompanion((s) => s.modelRouting);
  const setModelRouting = useCompanion((s) => s.setModelRouting);
  const [statuses, setStatuses] = useState<ProviderStatusInfo[]>([]);
  const [loading, setLoading] = useState(true);

  async function refresh() {
    setLoading(true);
    try {
      const res = await getModelRouterStatus();
      setStatuses(res.providers);
    } catch {
      setStatuses([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  const configuredCount = statuses.filter((p) => p.configured).length;

  return (
    <section className="space-y-4 rounded-[var(--radius-xl)] bg-surface p-5 shadow-[var(--shadow-border)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Cpu className="size-4 text-sky-300" />
            <h2 className="font-display text-2xl">Model routing & offline fallback</h2>
          </div>
          <p className="mt-1 text-sm text-muted">
            Switch between cloud models (Groq, OpenRouter, NVIDIA Nemotron, OpenAI) and local
            offline Ollama fallback. Keys stay strictly server-side.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone={configuredCount > 0 ? "ok" : "warn"}>
            {loading ? "Checking…" : `${configuredCount}/${statuses.length || 5} ready`}
          </Badge>
          <Button
            size="icon-sm"
            variant="ghost"
            onClick={() => void refresh()}
            aria-label="Refresh provider status"
          >
            <RefreshCw className={loading ? "size-3.5 animate-spin" : "size-3.5"} />
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        <div className="text-xs tracking-[0.14em] text-subtle uppercase">Preferred route</div>
        <div className="flex flex-wrap gap-1.5">
          {MODEL_PROVIDERS.map((id) => (
            <Button
              key={id}
              size="sm"
              variant={routing.provider === id ? "default" : "outline"}
              onClick={() => setModelRouting({ provider: id })}
            >
              {PROVIDER_LABELS[id]}
            </Button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-border pt-4">
        <div>
          <div className="text-sm font-medium">Allow local Ollama fallback</div>
          <p className="mt-1 text-xs text-subtle">
            If cloud APIs are offline or unconfigured, fall back to a server-configured Ollama model
            (e.g. Qwen or Gemma).
          </p>
        </div>
        <Switch
          checked={routing.allowLocalFallback}
          onCheckedChange={(allowLocalFallback) => setModelRouting({ allowLocalFallback })}
          aria-label="Allow local Ollama fallback"
        />
      </div>

      {statuses.length > 0 && (
        <div className="grid gap-2 border-t border-border pt-4 sm:grid-cols-2">
          {statuses.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between gap-2 rounded-[var(--radius-md)] bg-surface-2 px-3 py-2.5"
            >
              <div className="min-w-0">
                <div className="truncate text-xs font-medium text-fg">{p.label}</div>
                <div className="truncate font-mono text-[0.65rem] text-subtle">
                  {p.defaultModel}
                </div>
              </div>
              <Badge tone={p.configured ? "ok" : "default"}>
                {p.configured ? "Ready" : p.envVar}
              </Badge>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
