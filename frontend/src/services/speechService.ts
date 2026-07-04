export interface SpeechSettings {
  rate: number;
  pitch: number;
  volume: number;
  voiceURI?: string;
  lang: string;
  sentencePauseMs?: number;
}

export function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    if (!("speechSynthesis" in window)) {
      resolve([]);
      return;
    }
    const voices = window.speechSynthesis.getVoices();
    if (voices.length) {
      resolve(voices);
      return;
    }
    window.speechSynthesis.onvoiceschanged = () => resolve(window.speechSynthesis.getVoices());
  });
}

function normalizeLang(lang: string) {
  return lang.toLowerCase().split("-")[0];
}

function scoreVoice(voice: SpeechSynthesisVoice, lang: string) {
  const name = voice.name.toLowerCase();
  const voiceLang = voice.lang.toLowerCase();
  let score = 0;

  if (voice.lang === lang) score += 70;
  else if (normalizeLang(voice.lang) === normalizeLang(lang)) score += 45;
  if (voice.localService) score += 8;
  if (voice.default) score += 6;
  if (/(samantha|victoria|karen|moira|tessa|veena|rishi|daniel|arthur|martha|zira|aria|guy|jenny|natural|neural|premium|enhanced)/i.test(name)) score += 35;
  if (/(compact|robot|novelty|whisper|bells|organ|zarvox|trinoids|bad news|good news)/i.test(name)) score -= 80;
  if (voiceLang.startsWith(normalizeLang(lang))) score += 10;

  return score;
}

export function chooseBestVoice(voices: SpeechSynthesisVoice[], lang: string) {
  return [...voices].sort((a, b) => scoreVoice(b, lang) - scoreVoice(a, lang))[0];
}

function splitIntoSpeechChunks(text: string) {
  const chunks = text
    .replace(/\s+/g, " ")
    .match(/[^.!?;:]+[.!?;:]?["')\]]?/g);
  return chunks?.map((chunk) => chunk.trim()).filter(Boolean) ?? [text];
}

export function speakText(text: string, settings: SpeechSettings, onBoundary?: (charIndex: number, charLength: number) => void) {
  if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
    throw new Error("This browser does not support device speech playback.");
  }

  window.speechSynthesis.cancel();
  const voices = window.speechSynthesis.getVoices();
  const voice = voices.find((item) => item.voiceURI === settings.voiceURI) ?? chooseBestVoice(voices, settings.lang);
  const chunks = splitIntoSpeechChunks(text);
  if (!chunks.length || !text.trim()) {
    throw new Error("There is no text to play.");
  }
  let chunkIndex = 0;
  let baseIndex = 0;

  const speakNext = () => {
    const chunk = chunks[chunkIndex];
    if (!chunk) return;

    const utterance = new SpeechSynthesisUtterance(chunk);
    utterance.rate = settings.rate;
    utterance.pitch = settings.pitch;
    utterance.volume = settings.volume;
    utterance.lang = settings.lang;
    if (voice) utterance.voice = voice;
    utterance.onboundary = (event) => {
      if (event.name === "word") onBoundary?.(baseIndex + event.charIndex, event.charLength ?? 0);
    };
    utterance.onend = () => {
      baseIndex += chunk.length + 1;
      chunkIndex += 1;
      window.setTimeout(speakNext, settings.sentencePauseMs ?? 180);
    };
    window.speechSynthesis.speak(utterance);
  };

  speakNext();
}

export const speechControls = {
  pause: () => window.speechSynthesis.pause(),
  resume: () => window.speechSynthesis.resume(),
  stop: () => window.speechSynthesis.cancel()
};
