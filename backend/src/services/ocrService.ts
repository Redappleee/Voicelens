export function normalizeOcrText(text: string) {
  return text
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function getParagraphs(text: string) {
  return normalizeOcrText(text).split(/\n\s*\n/).filter(Boolean);
}

export function canUseFreeConversion(plan: string, conversionsToday: number) {
  if (plan !== "free") return true;
  return conversionsToday < 10;
}
