import { Pause, Play, RotateCcw, SlidersHorizontal, Square, Volume2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "./Button";
import { audioApi } from "../services/api";
import { chooseBestVoice, loadVoices, speakText, speechControls } from "../services/speechService";

const voicePresets = {
  natural: { label: "Natural", rate: 0.92, pitch: 0.96, pause: 220 },
  audiobook: { label: "Audiobook", rate: 0.86, pitch: 0.92, pause: 280 },
  study: { label: "Study", rate: 0.78, pitch: 1, pause: 340 },
  quick: { label: "Quick", rate: 1.12, pitch: 1, pause: 140 }
};

export function SpeechPlayer({ text, lang = "en-US", onPosition }: { text: string; lang?: string; onPosition?: (position: number) => void }) {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceURI, setVoiceURI] = useState<string>();
  const [preset, setPreset] = useState<keyof typeof voicePresets>("natural");
  const [rate, setRate] = useState(voicePresets.natural.rate);
  const [pitch, setPitch] = useState(voicePresets.natural.pitch);
  const [sentencePauseMs, setSentencePauseMs] = useState(voicePresets.natural.pause);
  const [volume, setVolume] = useState(1);
  const [activeIndex, setActiveIndex] = useState(0);
  const [voiceMode, setVoiceMode] = useState<"human" | "device">("device");
  const [audioUrl, setAudioUrl] = useState<string>();
  const [loadingHumanVoice, setLoadingHumanVoice] = useState(false);
  const [humanVoiceError, setHumanVoiceError] = useState("");
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    loadVoices().then((loadedVoices) => {
      setVoices(loadedVoices);
      setVoiceURI((current) => current ?? chooseBestVoice(loadedVoices, lang)?.voiceURI);
    });
  }, [lang]);

  function applyPreset(nextPreset: keyof typeof voicePresets) {
    const settings = voicePresets[nextPreset];
    setPreset(nextPreset);
    setRate(settings.rate);
    setPitch(settings.pitch);
    setSentencePauseMs(settings.pause);
  }

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const preview = useMemo(() => {
    const before = text.slice(0, activeIndex);
    const active = text.slice(activeIndex, activeIndex + 32).split(/\s/)[0] ?? "";
    const after = text.slice(activeIndex + active.length);
    return { before, active, after };
  }, [activeIndex, text]);

  const play = () => {
    setHumanVoiceError("");
    try {
      if (audioRef.current) audioRef.current.pause();
      speakText(text, { rate, pitch, volume, voiceURI, lang, sentencePauseMs }, (charIndex) => {
        setActiveIndex(charIndex);
        onPosition?.(charIndex);
      });
    } catch (error) {
      setHumanVoiceError(error instanceof Error ? error.message : "Device speech playback failed.");
    }
  };

  const playHumanVoice = async () => {
    setHumanVoiceError("");
    setLoadingHumanVoice(true);
    speechControls.stop();
    try {
      const blob = await audioApi.narrate({ text, languageCode: lang.split("-")[0] });
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      const nextUrl = URL.createObjectURL(blob);
      setAudioUrl(nextUrl);
      window.setTimeout(() => {
        if (!audioRef.current) return;
        audioRef.current.volume = volume;
        audioRef.current.play().catch(() => {
          setHumanVoiceError("Human voice is ready. Press play on the audio control below if the browser blocked autoplay.");
        });
      }, 0);
    } catch (error) {
      setHumanVoiceError(
        error instanceof Error && error.message
          ? error.message
          : "Human voice generation failed. Falling back to device voice."
      );
      play();
    } finally {
      setLoadingHumanVoice(false);
    }
  };

  const playSelectedMode = () => {
    if (voiceMode === "human") {
      void playHumanVoice();
      return;
    }
    play();
  };

  const waveBars = [40, 65, 32, 74, 45, 88, 38, 62, 90, 50, 76, 42, 68, 58, 84, 35, 70, 48];

  return (
    <section className="glass-card rounded-xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">High-fidelity audio reader</h2>
          <p className="text-sm text-on-surface-variant dark:text-slate-300">Human narration when configured, with tuned device voice fallback.</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={playSelectedMode} disabled={loadingHumanVoice} title="Play"><Play className="h-4 w-4" /> {loadingHumanVoice ? "Preparing" : "Play"}</Button>
          <Button variant="secondary" onClick={speechControls.pause} title="Pause"><Pause className="h-4 w-4" /></Button>
          <Button variant="secondary" onClick={speechControls.resume} title="Resume"><RotateCcw className="h-4 w-4" /></Button>
          <Button variant="secondary" onClick={speechControls.stop} title="Stop"><Square className="h-4 w-4" /></Button>
        </div>
      </div>

      <div className="mt-6 flex h-24 items-center gap-1 rounded-xl bg-surface-container-low px-4 dark:bg-slate-900">
        {waveBars.map((height, index) => (
          <div
            key={`${height}-${index}`}
            className="wave-bar flex-1 rounded-full bg-primary/70"
            style={{ height: `${height}%`, animationDelay: `${index * 0.06}s` }}
          />
        ))}
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-6">
        <label className="text-sm font-medium">
          Voice mode
          <select className="mt-1 w-full rounded-xl border border-outline-variant bg-white/80 p-2.5 dark:border-slate-700 dark:bg-slate-900" value={voiceMode} onChange={(event) => setVoiceMode(event.target.value as "human" | "device")}>
            <option value="human">Human voice</option>
            <option value="device">Device voice</option>
          </select>
        </label>
        <label className="text-sm font-medium">
          Style
          <select className="mt-1 w-full rounded-xl border border-outline-variant bg-white/80 p-2.5 dark:border-slate-700 dark:bg-slate-900" value={preset} onChange={(event) => applyPreset(event.target.value as keyof typeof voicePresets)}>
            {Object.entries(voicePresets).map(([key, item]) => (
              <option key={key} value={key}>{item.label}</option>
            ))}
          </select>
        </label>
        <label className="text-sm font-medium">
          Voice
          <select className="mt-1 w-full rounded-xl border border-outline-variant bg-white/80 p-2.5 dark:border-slate-700 dark:bg-slate-900" value={voiceURI} onChange={(event) => setVoiceURI(event.target.value)}>
            <option value="">Best available</option>
            {voices.map((voice) => (
              <option key={voice.voiceURI} value={voice.voiceURI}>{voice.name} ({voice.lang})</option>
            ))}
          </select>
        </label>
        <label className="text-sm font-medium"><SlidersHorizontal className="mr-1 inline h-4 w-4 text-primary" /> Speed {rate.toFixed(1)}x<input className="mt-2 w-full accent-primary" type="range" min="0.5" max="3" step="0.1" value={rate} onChange={(event) => setRate(Number(event.target.value))} /></label>
        <label className="text-sm font-medium">Pitch {pitch.toFixed(1)}<input className="mt-2 w-full accent-primary" type="range" min="0.5" max="2" step="0.1" value={pitch} onChange={(event) => setPitch(Number(event.target.value))} /></label>
        <label className="text-sm font-medium">Pause {sentencePauseMs}ms<input className="mt-2 w-full accent-primary" type="range" min="0" max="600" step="20" value={sentencePauseMs} onChange={(event) => setSentencePauseMs(Number(event.target.value))} /></label>
        <label className="text-sm font-medium"><Volume2 className="mr-1 inline h-4 w-4 text-primary" /> Volume {Math.round(volume * 100)}<input className="mt-2 w-full accent-primary" type="range" min="0" max="1" step="0.05" value={volume} onChange={(event) => setVolume(Number(event.target.value))} /></label>
      </div>

      {humanVoiceError && (
        <p className="mt-4 rounded-xl border border-orange-200 bg-orange-50 p-3 text-sm font-medium text-orange-800 dark:border-orange-900 dark:bg-orange-950 dark:text-orange-100" role="alert">
          {humanVoiceError}
        </p>
      )}

      {audioUrl && (
        <audio ref={audioRef} className="mt-4 w-full" controls src={audioUrl}>
          <track kind="captions" />
        </audio>
      )}

      <p className="mt-5 max-h-48 overflow-auto rounded-xl bg-white/70 p-4 leading-8 dark:bg-slate-900" aria-live="polite">
        {preview.before}
        <mark className="word-active">{preview.active}</mark>
        {preview.after}
      </p>
    </section>
  );
}
