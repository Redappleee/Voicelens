export type UserPlan = "free" | "premium" | "school";

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  plan: UserPlan;
}

export interface DocumentRecord {
  id: string;
  title: string;
  type: "image" | "pdf" | "scan" | "clipboard";
  language: string;
  text: string;
  confidence: number;
  fileUrl?: string;
  favorite: boolean;
  playbackPosition: number;
  createdAt: string;
  updatedAt: string;
}

export interface AccessibilitySettings {
  largeText: boolean;
  highContrast: boolean;
  keyboardMode: boolean;
  screenReaderHints: boolean;
}
