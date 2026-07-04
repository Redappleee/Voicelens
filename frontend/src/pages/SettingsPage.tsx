import { Eye, Keyboard, Moon, Monitor, Sun, Type, Volume2 } from "lucide-react";
import { useEffect } from "react";
import { useAccessibilityStore } from "../store/accessibilityStore";
import { useThemeStore } from "../store/themeStore";

const toggleMeta = {
  largeText: [Type, "Large text", "Increase interface type scale for easier reading."],
  highContrast: [Eye, "High contrast mode", "Boost foreground and background separation."],
  keyboardMode: [Keyboard, "Keyboard navigation", "Prioritize visible focus and keyboard workflows."],
  screenReaderHints: [Volume2, "Screen reader friendly labels", "Keep labels explicit for assistive technology."]
} as const;

export function SettingsPage() {
  const { mode, setMode } = useThemeStore();
  const accessibility = useAccessibilityStore();

  useEffect(() => {
    accessibility.apply();
  }, [accessibility]);

  const themeOptions = [
    ["system", Monitor],
    ["light", Sun],
    ["dark", Moon]
  ] as const;

  return (
    <div className="grid max-w-6xl gap-6 xl:grid-cols-[1fr_360px]">
      <section className="space-y-6">
        <div>
          <p className="text-sm font-bold uppercase tracking-widest text-primary">Accessibility settings</p>
          <h1 className="mt-2 text-3xl font-black tracking-normal">Profile and accessibility</h1>
          <p className="mt-2 text-on-surface-variant dark:text-slate-300">WCAG-friendly settings that persist on this device.</p>
        </div>

        <section className="glass-card rounded-xl p-6">
          <h2 className="text-xl font-bold">Theme</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {themeOptions.map(([item, Icon]) => (
              <button key={item} onClick={() => setMode(item)} className={`rounded-xl border p-4 text-left transition ${mode === item ? "border-primary bg-primary-fixed text-primary shadow-glass" : "border-outline-variant bg-white/60 hover:border-primary dark:border-slate-700 dark:bg-slate-900"}`}>
                <Icon className="h-5 w-5" />
                <span className="mt-3 block font-black capitalize">{item}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="glass-card rounded-xl p-6">
          <h2 className="text-xl font-bold">Accessibility mode</h2>
          <div className="mt-5 space-y-4">
            {(Object.keys(toggleMeta) as Array<keyof typeof toggleMeta>).map((key) => {
              const [Icon, label, description] = toggleMeta[key];
              return (
                <label key={key} className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-outline-variant bg-white/60 p-4 transition hover:border-primary dark:border-slate-700 dark:bg-slate-900">
                  <span className="flex items-center gap-4">
                    <span className="rounded-xl bg-primary/10 p-3 text-primary"><Icon className="h-5 w-5" /></span>
                    <span>
                      <span className="block font-black">{label}</span>
                      <span className="block text-sm text-on-surface-variant dark:text-slate-300">{description}</span>
                    </span>
                  </span>
                  <input type="checkbox" className="h-6 w-6 accent-primary" checked={accessibility[key]} onChange={(event) => accessibility.setSetting(key, event.target.checked)} />
                </label>
              );
            })}
          </div>
        </section>
      </section>

      <aside className="glass-card h-fit rounded-xl p-6">
        <h2 className="text-xl font-bold">Preview</h2>
        <div className="mt-5 rounded-xl bg-surface-container-low p-5 dark:bg-slate-900">
          <p className="text-xs font-bold uppercase tracking-widest text-primary">Now playing</p>
          <h3 className="mt-2 text-lg font-black">Meeting_Audio_01.mp3</h3>
          <p className="mt-3 leading-7 text-on-surface-variant dark:text-slate-300">VoiceLens adapts the interface for larger text, stronger contrast, and clearer focus states.</p>
          <div className="mt-5 h-3 rounded-full bg-white dark:bg-slate-800">
            <div className="h-3 w-2/3 rounded-full bg-primary" />
          </div>
        </div>
      </aside>
    </div>
  );
}
