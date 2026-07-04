import axios from "axios";
import { FileAudio, FileText, Gauge, Languages, Loader2, WandSparkles } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { UploadDropzone } from "../components/UploadDropzone";
import { detectLanguageFromText, runOcr } from "../services/ocrService";
import { useDocumentStore } from "../store/documentStore";
import { supportedLanguages } from "../utils/constants";

export function UploadPage() {
  const [language, setLanguage] = useState("eng");
  const [progress, setProgress] = useState(0);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const addDocument = useDocumentStore((state) => state.addDocument);
  const navigate = useNavigate();

  async function processFiles(files: File[]) {
    setError("");
    setProcessing(true);
    try {
      for (const file of files) {
        const result = await runOcr(file, language, setProgress);
        if (!result.text.trim()) {
          throw new Error("No readable text was found in this file. Try a clearer image or a PDF with selectable text.");
        }
        const created = await addDocument({
          title: file.name,
          type: file.type === "application/pdf" ? "pdf" : "image",
          language: language === "auto" ? detectLanguageFromText(result.text) : language,
          text: result.text,
          confidence: result.confidence,
          favorite: false,
          playbackPosition: 0
        });
        navigate(`/reader/${created.id}`);
      }
    } catch (uploadError) {
      if (axios.isAxiosError(uploadError)) {
        setError(uploadError.response?.data?.message ?? "The file was processed, but saving it to your library failed.");
        return;
      }
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed. Please try another file.");
    } finally {
      setProcessing(false);
      setProgress(0);
    }
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-primary-fixed px-3 py-1 text-xs font-black uppercase tracking-widest text-primary">
            <WandSparkles className="h-3.5 w-3.5" />
            Convert anything
          </span>
          <h1 className="mt-4 text-3xl font-black tracking-normal text-on-surface dark:text-white">Upload documents</h1>
          <p className="mt-2 max-w-2xl text-on-surface-variant dark:text-slate-300">Images, PDFs, screenshots, scans, books, notes, and newspapers become clean text and listenable audio.</p>
        </div>
        <label className="glass-card block rounded-xl p-4 text-sm font-bold">
          OCR language
          <select className="mt-2 w-full rounded-xl border border-outline-variant bg-white/80 p-3 dark:border-slate-700 dark:bg-slate-900" value={language} onChange={(event) => setLanguage(event.target.value)}>
            <option value="auto">Automatic</option>
            {supportedLanguages.map((item) => <option key={item.code} value={item.code}>{item.label}</option>)}
          </select>
        </label>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <UploadDropzone onFiles={processFiles} onError={setError} />

        <aside className="space-y-4">
          <article className="glass-card rounded-xl p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-primary/10 p-3 text-primary">
                <FileText className="h-6 w-6" />
              </div>
              <div>
                <h2 className="font-bold">File preview</h2>
                <p className="text-sm text-on-surface-variant">Ready for image, PDF, or clipboard input.</p>
              </div>
            </div>
            <div className="mt-5 rounded-xl border border-dashed border-outline-variant bg-surface-container-low p-5 dark:border-slate-700 dark:bg-slate-900">
              <div className="flex h-36 items-center justify-center rounded-lg bg-white/70 dark:bg-slate-950">
                <FileAudio className="h-12 w-12 text-primary" />
              </div>
            </div>
          </article>

          <article className="glass-card rounded-xl p-5">
            <h2 className="font-bold">Voice settings</h2>
            <div className="mt-4 space-y-4">
              <div className="flex items-center justify-between rounded-xl bg-surface-container-low p-4 dark:bg-slate-900">
                <span className="flex items-center gap-2 text-sm font-semibold"><Languages className="h-4 w-4 text-primary" /> Output language</span>
                <span className="text-sm font-bold text-primary">{language === "auto" ? "Auto" : language.toUpperCase()}</span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-surface-container-low p-4 dark:bg-slate-900">
                <span className="flex items-center gap-2 text-sm font-semibold"><Gauge className="h-4 w-4 text-primary" /> Quality mode</span>
                <span className="text-sm font-bold text-primary">High</span>
              </div>
            </div>
          </article>
        </aside>
      </section>

      {error && (
        <section className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-bold text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-100" role="alert">
          {error}
        </section>
      )}
      {processing && (
        <section className="glass-card rounded-xl p-5">
          <div className="flex justify-between text-sm font-bold">
            <span className="inline-flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> OCR processing</span>
            <span>{progress}%</span>
          </div>
          <div className="mt-3 h-3 rounded-full bg-surface-container dark:bg-slate-800">
            <div className="h-3 rounded-full bg-primary transition-all" style={{ width: `${progress}%` }} />
          </div>
        </section>
      )}
    </div>
  );
}
