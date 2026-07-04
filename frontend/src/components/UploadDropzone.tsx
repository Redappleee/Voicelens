import { Camera, Clipboard, FileUp, Images, Sparkles } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

const acceptedTypes = ["image/png", "image/jpeg", "image/webp", "application/pdf"];

export function UploadDropzone({ onFiles, onError }: { onFiles: (files: File[]) => void; onError?: (message: string) => void }) {
  const [dragging, setDragging] = useState(false);

  const handleFiles = useCallback(
    (files: FileList | File[]) => {
      const selected = Array.from(files);
      const accepted = selected.filter((file) => acceptedTypes.includes(file.type));
      if (!accepted.length) {
        onError?.("Upload a PNG, JPG, JPEG, WEBP, or PDF file.");
        return;
      }
      if (accepted.length !== selected.length) {
        onError?.("Some files were skipped because VoiceLens only accepts PNG, JPG, JPEG, WEBP, and PDF.");
      }
      onFiles(accepted);
    },
    [onError, onFiles]
  );

  useEffect(() => {
    const pasteHandler = (event: ClipboardEvent) => {
      const files = Array.from(event.clipboardData?.files ?? []);
      if (files.length) handleFiles(files);
    };
    window.addEventListener("paste", pasteHandler);
    return () => window.removeEventListener("paste", pasteHandler);
  }, [handleFiles]);

  return (
    <label
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        handleFiles(event.dataTransfer.files);
      }}
      className={`group relative flex min-h-[430px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed p-8 text-center transition ${
        dragging
          ? "border-primary bg-primary-fixed/60 shadow-glass dark:bg-primary/20"
          : "glass-card border-outline-variant hover:border-primary"
      }`}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_10%,rgba(79,70,229,0.12),transparent_40%)] opacity-0 transition group-hover:opacity-100" />
      <input
        className="sr-only"
        type="file"
        multiple
        accept=".png,.jpg,.jpeg,.webp,.pdf"
        onChange={(event) => event.target.files && handleFiles(event.target.files)}
      />
      <div className="relative z-10 flex h-20 w-20 items-center justify-center rounded-2xl bg-primary text-white shadow-xl shadow-primary/20 transition group-hover:-translate-y-1">
        <FileUp className="h-10 w-10" aria-hidden />
      </div>
      <span className="relative z-10 mt-6 inline-flex items-center gap-2 rounded-full bg-primary-fixed px-3 py-1 text-xs font-black uppercase tracking-widest text-primary">
        <Sparkles className="h-3.5 w-3.5" />
        OCR ready
      </span>
      <h2 className="relative z-10 mt-4 text-3xl font-black tracking-normal">Upload readable content</h2>
      <p className="relative z-10 mt-3 max-w-xl text-on-surface-variant dark:text-slate-300">
        Drop images, screenshots, PDFs, book pages, newspaper scans, or handwritten notes. Clipboard image paste works here too.
      </p>
      <div className="relative z-10 mt-8 grid w-full max-w-2xl gap-3 text-sm font-semibold text-on-surface-variant sm:grid-cols-4 dark:text-slate-300">
        <span className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/70 px-3 py-3 dark:bg-slate-900"><Images className="h-4 w-4" /> PNG JPG</span>
        <span className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/70 px-3 py-3 dark:bg-slate-900"><FileUp className="h-4 w-4" /> PDF</span>
        <span className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/70 px-3 py-3 dark:bg-slate-900"><Clipboard className="h-4 w-4" /> Paste</span>
        <span className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/70 px-3 py-3 dark:bg-slate-900"><Camera className="h-4 w-4" /> Scan</span>
      </div>
    </label>
  );
}
