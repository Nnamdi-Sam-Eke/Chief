export async function streamTextContent(
  fullText: string,
  onChunk: (chunk: string) => void,
  options: { chunkSize?: number; intervalMs?: number; signal?: AbortSignal } = {},
): Promise<string> {
  const intervalMs = Math.max(0, options.intervalMs ?? 18);

  if (!fullText) {
    onChunk("");
    return "";
  }

  let displayedLength = 0;
  for (let index = 1; index <= fullText.length; index += 1) {
    if (options.signal?.aborted) break;
    onChunk(fullText.slice(0, index));
    displayedLength = index;
    if (intervalMs > 0 && index < fullText.length) {
      await new Promise((resolve) => setTimeout(resolve, intervalMs));
    }
  }

  return fullText.slice(0, displayedLength);
}
