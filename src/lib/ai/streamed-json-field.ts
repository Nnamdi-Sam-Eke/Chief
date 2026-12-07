type JsonString = { value: string; end: number } | null;
export type JsonStringPrefix = { value: string; complete: boolean } | null;

function decodeJsonString(text: string, start: number): JsonString {
  const prefix = readJsonStringPrefix(text, start);
  return prefix?.complete ? { value: prefix.value, end: prefix.end! } : null;
}

function readJsonStringPrefix(
  text: string,
  start: number,
): (JsonStringPrefix & { end?: number }) | null {
  if (text[start] !== '"') return null;

  let index = start + 1;
  let safeEnd = index;
  while (index < text.length) {
    const char = text[index];
    if (char === '"') {
      const end = index + 1;
      return {
        value: JSON.parse(text.slice(start, end)) as string,
        complete: true,
        end,
      };
    }
    if (char === "\\") {
      if (index + 1 >= text.length) break;
      const escaped = text[index + 1];
      if (escaped === "u") {
        if (index + 6 > text.length) break;
        if (!/^[\da-fA-F]{4}$/.test(text.slice(index + 2, index + 6))) return null;
        index += 6;
      } else if ('"\\/bfnrt'.includes(escaped)) {
        index += 2;
      } else {
        return null;
      }
    } else {
      if (char.charCodeAt(0) < 0x20) return null;
      index += 1;
    }
    safeEnd = index;
  }

  try {
    return {
      value: JSON.parse(`${text.slice(start, safeEnd)}"`) as string,
      complete: false,
    };
  } catch {
    return null;
  }
}

export function readRootJsonStringField(
  text: string,
  field: string,
): JsonStringPrefix | null {
  let depth = 0;
  let index = 0;

  while (index < text.length) {
    const char = text[index];
    if (char === "{") {
      depth += 1;
      index += 1;
      continue;
    }
    if (char === "}") {
      depth -= 1;
      index += 1;
      continue;
    }
    if (char !== '"') {
      index += 1;
      continue;
    }

    const key = decodeJsonString(text, index);
    if (!key) return null;
    let colon = key.end;
    while (/\s/.test(text[colon] ?? "")) colon += 1;

    if (depth === 1 && text[colon] === ":" && key.value === field) {
      let valueStart = colon + 1;
      while (/\s/.test(text[valueStart] ?? "")) valueStart += 1;
      const value = readJsonStringPrefix(text, valueStart);
      return value ? { value: value.value, complete: value.complete } : null;
    }

    index = key.end;
  }

  return null;
}
