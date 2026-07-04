import { create } from "zustand";

type ThemeMode = "light" | "dark" | "system";

interface ThemeState {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  applyTheme: () => void;
}

function resolveTheme(mode: ThemeMode) {
  if (mode === "system") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  return mode;
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  mode: (localStorage.getItem("voicelens.theme") as ThemeMode) ?? "system",
  setMode: (mode) => {
    localStorage.setItem("voicelens.theme", mode);
    set({ mode });
    get().applyTheme();
  },
  applyTheme: () => {
    const mode = get().mode;
    document.documentElement.classList.toggle("dark", resolveTheme(mode) === "dark");
  }
}));
