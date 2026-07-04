export interface SpeechExportJob {
  documentId: string;
  format: "mp3" | "wav";
  voice?: string;
}

export interface NeuralSpeechOptions {
  text: string;
  voiceId?: string;
  modelId?: string;
  languageCode?: string;
}

export async function queueSpeechExport(job: SpeechExportJob) {
  return {
    id: `export_${job.documentId}_${Date.now()}`,
    status: "queued",
    format: job.format
  };
}

export function prepareNarrationText(text: string) {
  return text
    .replace(/\s+/g, " ")
    .replace(/\s+([,.!?;:])/g, "$1")
    .replace(/([.!?])\s+/g, "$1\n")
    .trim()
    .slice(0, 4500);
}
