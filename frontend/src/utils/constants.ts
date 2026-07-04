export const supportedLanguages = [
  { label: "English", code: "eng", speech: "en-US" },
  { label: "Hindi", code: "hin", speech: "hi-IN" },
  { label: "Urdu", code: "urd", speech: "ur-PK" },
  { label: "Arabic", code: "ara", speech: "ar-SA" },
  { label: "French", code: "fra", speech: "fr-FR" },
  { label: "Spanish", code: "spa", speech: "es-ES" },
  { label: "German", code: "deu", speech: "de-DE" },
  { label: "Chinese", code: "chi_sim", speech: "zh-CN" },
  { label: "Japanese", code: "jpn", speech: "ja-JP" },
  { label: "Russian", code: "rus", speech: "ru-RU" }
];

export const plans = [
  {
    name: "Free",
    price: "$0",
    features: ["10 conversions per day", "Basic voices", "Limited audio history"]
  },
  {
    name: "Premium",
    price: "$12",
    features: ["Unlimited conversions", "Premium voices ready", "Unlimited history", "Priority processing", "Offline downloads"]
  },
  {
    name: "School",
    price: "Custom",
    features: ["Multi-user accounts", "Shared libraries", "Bulk usage controls", "Accessibility reporting"]
  }
];
