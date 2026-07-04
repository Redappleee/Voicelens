import { create } from "zustand";
import type { AccessibilitySettings } from "../types";

interface AccessibilityState extends AccessibilitySettings {
  setSetting: (key: keyof AccessibilitySettings, value: boolean) => void;
  apply: () => void;
}

const saved = localStorage.getItem("voicelens.accessibility");
const initial: AccessibilitySettings = saved
  ? JSON.parse(saved)
  : { largeText: false, highContrast: false, keyboardMode: true, screenReaderHints: true };

export const useAccessibilityStore = create<AccessibilityState>((set, get) => ({
  ...initial,
  setSetting: (key, value) => {
    const next = { ...get(), [key]: value };
    const persisted: AccessibilitySettings = {
      largeText: next.largeText,
      highContrast: next.highContrast,
      keyboardMode: next.keyboardMode,
      screenReaderHints: next.screenReaderHints
    };
    localStorage.setItem("voicelens.accessibility", JSON.stringify(persisted));
    set({ [key]: value });
    get().apply();
  },
  apply: () => {
    document.documentElement.classList.toggle("large-text", get().largeText);
    document.documentElement.classList.toggle("high-contrast", get().highContrast);
  }
}));
