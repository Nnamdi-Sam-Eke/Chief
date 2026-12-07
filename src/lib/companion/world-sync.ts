import type { CompanionWorld } from "./types";

export function toSyncedWorldData(world: Partial<CompanionWorld>): Partial<CompanionWorld> {
  const {
    ambientModeEnabled: _ambientModeEnabled,
    launchOnStartup: _launchOnStartup,
    screenContextEnabled: _screenContextEnabled,
    localFileAccessEnabled: _localFileAccessEnabled,
    activeWindowAwarenessEnabled: _activeWindowAwarenessEnabled,
    alwaysListening: _alwaysListening,
    ambientNudgesEnabled: _ambientNudgesEnabled,
    tabIdlePromptsEnabled: _tabIdlePromptsEnabled,
    ...syncedWorld
  } = world;
  return syncedWorld;
}
