import { PERMISSION_ORDER } from "./types.ts";
import type { PermissionLevel } from "./types.ts";

export function permissionAtLeast(
  level: PermissionLevel,
  required: PermissionLevel,
): boolean {
  return PERMISSION_ORDER.indexOf(level) >= PERMISSION_ORDER.indexOf(required);
}
