import type { CompanionReply } from "@/lib/companion/types";

export type ParsedCompanionReply = CompanionReply & { parseFailed?: boolean };

export function parseCompanionReply(text: string): ParsedCompanionReply {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  const raw = fenced?.[1]?.trim() ?? trimmed;
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start === -1 || end === -1) {
    return { reply: trimmed, parseFailed: true };
  }
  try {
    const parsed = JSON.parse(raw.slice(start, end + 1)) as CompanionReply;
    if (parsed && typeof parsed.reply === "string") return parsed;
  } catch {
    // Surface invalid model output rather than silently dropping its mutations.
  }
  return { reply: trimmed, parseFailed: true };
}
