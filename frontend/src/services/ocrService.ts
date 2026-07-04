import { createWorker } from "tesseract.js";
import * as pdfjsLib from "pdfjs-dist";
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.mjs?url";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export interface OcrResult {
  text: string;
  confidence: number;
  paragraphs: string[];
  orientation: "portrait" | "landscape" | "unknown";
}

export function cleanOcrText(text: string) {
  return text
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/([a-z])-\n([a-z])/gi, "$1$2")
    .trim();
}

export function detectOrientation(file: File): "portrait" | "landscape" | "unknown" {
  if (file.type === "application/pdf") return "unknown";
  return "unknown";
}

export async function runOcr(file: File, language = "eng", onProgress?: (value: number) => void): Promise<OcrResult> {
  if (file.type === "application/pdf") {
    return extractPdfText(file, onProgress);
  }

  const ocrLanguage = language === "auto" ? "eng" : language;
  const worker = await createWorker(ocrLanguage, 1, {
    logger: (message) => {
      if (message.status === "recognizing text" && typeof message.progress === "number") {
        onProgress?.(Math.round(message.progress * 100));
      }
    }
  });

  const result = await worker.recognize(file);
  await worker.terminate();

  const text = cleanOcrText(result.data.text);
  const paragraphs = text.split(/\n\s*\n/).filter(Boolean);

  return {
    text,
    confidence: Math.round(result.data.confidence),
    paragraphs,
    orientation: detectOrientation(file)
  };
}

async function extractPdfText(file: File, onProgress?: (value: number) => void): Promise<OcrResult> {
  const data = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data }).promise;
  const pages: string[] = [];

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();
    const pageText = content.items
      .map((item) => ("str" in item ? item.str : ""))
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();
    if (pageText) pages.push(pageText);
    onProgress?.(Math.round((pageNumber / pdf.numPages) * 100));
  }

  const text = cleanOcrText(pages.join("\n\n"));
  if (!text) {
    throw new Error("This PDF does not contain selectable text yet. Try uploading a PNG or JPG scan while scanned-PDF OCR rendering is added.");
  }

  return {
    text,
    confidence: 100,
    paragraphs: text.split(/\n\s*\n/).filter(Boolean),
    orientation: "unknown"
  };
}

export function detectLanguageFromText(text: string) {
  if (/[\u0900-\u097F]/.test(text)) return "hin";
  if (/[\u0600-\u06FF]/.test(text)) return "ara";
  if (/[\u4E00-\u9FFF]/.test(text)) return "chi_sim";
  if (/[\u3040-\u30FF]/.test(text)) return "jpn";
  if (/[\u0400-\u04FF]/.test(text)) return "rus";
  return "eng";
}
