import { useCallback, useEffect, useRef, useState } from "react";
import { clearBearerToken } from "@/lib/auth/client";
import { blankWorld } from "./seed";
import { loadCompanionWorld, saveCompanionWorld } from "./persist";
import { toSyncedWorld, useCompanion } from "./store";

const SAVE_DEBOUNCE_MS = 1500;

type SyncState = {
  userId: string | null;
  status: "idle" | "loading" | "ready" | "error";
  error?: string;
};

function isUnauthorizedError(error: unknown): boolean {
  return error instanceof Error && error.message === "Unauthorized";
}

function handleUnauthorized(): void {
  clearBearerToken();
  if (
    typeof window !== "undefined" &&
    window.location.pathname !== "/login" &&
    window.location.pathname !== "/demo"
  ) {
    window.location.replace("/login");
  }
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "The workspace could not sync.";
}

/**
 * Loads only the signed-in user's server copy before rendering workspace data.
 * Changes are saved back after a short debounce; simultaneous edits on two
 * devices still use last-save-wins.
 */
export function useCompanionSync(userId: string | null) {
  const [sync, setSync] = useState<SyncState>({ userId: null, status: "idle" });
  const [retryCount, setRetryCount] = useState(0);
  const loadedRef = useRef(false);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    loadedRef.current = false;
    if (!userId) {
      setSync({ userId: null, status: "idle" });
      return;
    }

    let active = true;
    let unsubscribe: (() => void) | null = null;
    setSync({ userId, status: "loading" });

    void loadCompanionWorld()
      .then((res) => {
        if (!active) return;
        const state = useCompanion.getState();
        if (res.worldJson) {
          const parsed: unknown = JSON.parse(res.worldJson);
          const localSettings = {
            ambientModeEnabled: state.ambientModeEnabled,
            launchOnStartup: state.launchOnStartup,
            screenContextEnabled: state.screenContextEnabled,
            localFileAccessEnabled: state.localFileAccessEnabled,
            activeWindowAwarenessEnabled: state.activeWindowAwarenessEnabled,
            alwaysListening: state.alwaysListening,
            ambientNudgesEnabled: state.ambientNudgesEnabled,
            tabIdlePromptsEnabled: state.tabIdlePromptsEnabled,
          };
          state.importWorld({
            ...(parsed as Parameters<typeof state.importWorld>[0]),
            ...localSettings,
          });
        } else {
          const emptyWorld = blankWorld("Founder");
          emptyWorld.onboarded = false;
          useCompanion.setState({ ...emptyWorld, _hasHydrated: true });
        }
        let lastObservedWorldJson = JSON.stringify(toSyncedWorld(useCompanion.getState()));
        loadedRef.current = true;
        setSync({ userId, status: "ready" });

        unsubscribe = useCompanion.subscribe(() => {
          if (!loadedRef.current) return;
          const worldJson = JSON.stringify(toSyncedWorld(useCompanion.getState()));
          if (worldJson === lastObservedWorldJson) return;
          lastObservedWorldJson = worldJson;
          if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
          saveTimerRef.current = setTimeout(() => {
            const latestWorldJson = JSON.stringify(toSyncedWorld(useCompanion.getState()));
            void saveCompanionWorld({
              data: { worldJson: latestWorldJson, expectedUserId: userId },
            })
              .then((result) => {
                if (!active) return;
                setSync((current) =>
                  current.userId === userId
                    ? result.ok
                      ? { userId, status: "ready" }
                      : { userId, status: "ready", error: result.error }
                    : current,
                );
              })
              .catch((error: unknown) => {
                if (!active) return;
                if (isUnauthorizedError(error)) {
                  handleUnauthorized();
                  return;
                }
                setSync({ userId, status: "ready", error: errorMessage(error) });
              });
          }, SAVE_DEBOUNCE_MS);
        });
      })
      .catch((error: unknown) => {
        if (!active) return;
        if (isUnauthorizedError(error)) {
          handleUnauthorized();
          return;
        }
        setSync({ userId, status: "error", error: errorMessage(error) });
      });

    return () => {
      active = false;
      loadedRef.current = false;
      unsubscribe?.();
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [userId, retryCount]);

  const retry = useCallback(() => setRetryCount((count) => count + 1), []);
  const retrySave = useCallback(() => {
    if (!userId || sync.userId !== userId || sync.status !== "ready") return;
    const world = toSyncedWorld(useCompanion.getState());
    void saveCompanionWorld({
      data: { worldJson: JSON.stringify(world), expectedUserId: userId },
    })
      .then((result) => {
        if (result.ok) setSync({ userId, status: "ready" });
        else setSync({ userId, status: "ready", error: result.error });
      })
      .catch((error: unknown) => {
        if (isUnauthorizedError(error)) {
          handleUnauthorized();
          return;
        }
        setSync({ userId, status: "ready", error: errorMessage(error) });
      });
  }, [sync.status, sync.userId, userId]);

  return {
    ready: Boolean(userId && sync.userId === userId && sync.status === "ready"),
    error: sync.userId === userId ? sync.error : undefined,
    loadFailed: sync.userId === userId && sync.status === "error",
    retry,
    retrySave,
  };
}
