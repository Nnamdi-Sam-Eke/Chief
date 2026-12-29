export type LocalSpeechAvailability =
  "available" | "downloadable" | "downloading" | "unavailable" | "unsupported";

export type NativeSpeechRecognition = {
  start: () => void;
  stop: () => void;
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  processLocally?: boolean;
  onspeechstart?: (() => void) | null;
  onspeechend?: (() => void) | null;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
};

type LocalRecognitionOptions = {
  langs: string[];
  quality: "command";
  processLocally: true;
};

type LocalModelInstallOptions = {
  langs: string[];
  quality: "command";
};

export type NativeSpeechRecognitionConstructor = (new () => NativeSpeechRecognition) & {
  available?: (options: LocalRecognitionOptions) => Promise<LocalSpeechAvailability>;
  install?: (options: LocalModelInstallOptions) => Promise<boolean>;
};

type LocalSpeechRecognitionConstructor = NativeSpeechRecognitionConstructor & {
  available: NonNullable<NativeSpeechRecognitionConstructor["available"]>;
  install: NonNullable<NativeSpeechRecognitionConstructor["install"]>;
};

const LOCAL_SPEECH_LANGUAGE = "en-US";

export function getNativeSpeechRecognitionConstructor(): NativeSpeechRecognitionConstructor | null {
  const w = window as unknown as {
    SpeechRecognition?: NativeSpeechRecognitionConstructor;
    webkitSpeechRecognition?: NativeSpeechRecognitionConstructor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

function isUnsafeLocalSpeechRuntime(): boolean {
  if (typeof window === "undefined") return false;
  if ("chief" in window && Boolean((window as { chief?: unknown }).chief)) return true;
  const ua = typeof navigator !== "undefined" ? navigator.userAgent ?? "" : "";
  return /HeadlessChrome|Electron/i.test(ua);
}

export function supportsLocalSpeech(
  Ctor: NativeSpeechRecognitionConstructor | null,
): Ctor is LocalSpeechRecognitionConstructor {
  if (isUnsafeLocalSpeechRuntime()) return false;
  return Boolean(
    Ctor?.available && Ctor.install && Ctor.prototype && "processLocally" in Ctor.prototype,
  );
}

export async function getLocalSpeechAvailability(): Promise<LocalSpeechAvailability> {
  const Ctor = getNativeSpeechRecognitionConstructor();
  if (!supportsLocalSpeech(Ctor)) return "unsupported";
  return Ctor.available({
    langs: [LOCAL_SPEECH_LANGUAGE],
    quality: "command",
    processLocally: true,
  });
}

export function installLocalSpeechModel(): Promise<boolean> {
  const Ctor = getNativeSpeechRecognitionConstructor();
  if (!supportsLocalSpeech(Ctor)) return Promise.resolve(false);
  return Ctor.install({
    langs: [LOCAL_SPEECH_LANGUAGE],
    quality: "command",
  });
}
