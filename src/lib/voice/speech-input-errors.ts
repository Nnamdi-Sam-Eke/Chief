const TERMINAL_NATIVE_SPEECH_ERRORS = new Set([
  "audio-capture",
  "bad-grammar",
  "language-not-supported",
  "network",
  "not-allowed",
  "service-not-allowed",
]);

export function isTerminalNativeSpeechError(error: string): boolean {
  return TERMINAL_NATIVE_SPEECH_ERRORS.has(error);
}
