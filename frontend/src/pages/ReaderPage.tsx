import { BookOpen, FileText, Gauge, Languages, Timer } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Button } from "../components/Button";
import { SpeechPlayer } from "../components/SpeechPlayer";
import { useDocumentStore } from "../store/documentStore";
import { supportedLanguages } from "../utils/constants";

export function ReaderPage() {
  const { documentId } = useParams();
  const { documents, fetchDocuments, updateDocument } = useDocumentStore();
  const lastSavedAt = useRef(0);
  const [attemptedFetch, setAttemptedFetch] = useState(false);

  const document = documents.find((item) => item.id === documentId);

  useEffect(() => {
    if (!documentId || document) return;
    setAttemptedFetch(false);
    fetchDocuments()
      .catch(() => undefined)
      .finally(() => setAttemptedFetch(true));
  }, [document, documentId, fetchDocuments]);
  const lang = useMemo(() => supportedLanguages.find((item) => item.code === document?.language)?.speech ?? "en-US", [document?.language]);

  if (!document) {
    return (
      <div className="glass-card rounded-xl p-8">
        <h1 className="text-2xl font-black">{attemptedFetch ? "Document not found" : "Loading document..."}</h1>
        <p className="mt-2 text-on-surface-variant">
          {attemptedFetch ? "This document is not in the current session library. Open the library and choose a saved item." : "Fetching the latest library state."}
        </p>
        {attemptedFetch && (
          <Link className="mt-5 inline-block" to="/library">
            <Button>Open library</Button>
          </Link>
        )}
      </div>
    );
  }

  const words = document.text.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 180));

  return (
    <div className="space-y-6">
      <section className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <article className="glass-card rounded-xl p-6">
          <p className="text-xs font-black uppercase tracking-widest text-primary">{document.type.toUpperCase()} · {document.confidence}% OCR confidence</p>
          <h1 className="mt-3 text-3xl font-black tracking-normal md:text-5xl">{document.title}</h1>
          <p className="mt-4 max-w-3xl text-on-surface-variant dark:text-slate-300">Read along with synchronized voice playback and tune narration for focus, studying, or fast review.</p>
        </article>

        <aside className="glass-card rounded-xl p-5">
          <h2 className="font-bold">Document stats</h2>
          <div className="mt-4 space-y-3">
            {[
              [FileText, `${words.toLocaleString()} words`, "Extracted text"],
              [Timer, `${minutes} min`, "Estimated listen time"],
              [Languages, document.language.toUpperCase(), "Detected language"],
              [Gauge, `${document.confidence}%`, "OCR confidence"]
            ].map(([Icon, value, label]) => (
              <div key={String(label)} className="flex items-center gap-3 rounded-xl bg-surface-container-low p-3 dark:bg-slate-900">
                <div className="rounded-lg bg-primary/10 p-2 text-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-black">{String(value)}</p>
                  <p className="text-xs font-semibold uppercase tracking-widest text-on-surface-variant">{String(label)}</p>
                </div>
              </div>
            ))}
          </div>
        </aside>
      </section>

      <SpeechPlayer
        text={document.text}
        lang={lang}
        onPosition={(position) => {
          const now = Date.now();
          if (now - lastSavedAt.current < 2000 && position < document.text.length - 24) return;
          lastSavedAt.current = now;
          updateDocument(document.id, { playbackPosition: position }).catch(() => undefined);
        }}
      />

      <section className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <article className="glass-card rounded-xl p-6 leading-8">
          <div className="mb-5 flex items-center gap-3 border-b border-outline-variant/30 pb-4">
            <div className="rounded-xl bg-primary/10 p-3 text-primary">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Extracted text</h2>
              <p className="text-sm text-on-surface-variant">Editable OCR workspace is ready for review.</p>
            </div>
          </div>
          {document.text.split(/\n\s*\n/).map((paragraph, index) => <p key={index} className="mb-5 text-on-surface dark:text-slate-100">{paragraph}</p>)}
        </article>

        <aside className="glass-card rounded-xl p-5">
          <h2 className="font-bold">Reading focus</h2>
          <div className="mt-5 space-y-4">
            <div>
              <div className="flex justify-between text-sm font-bold"><span>Progress</span><span>{Math.min(100, Math.round((document.playbackPosition / Math.max(document.text.length, 1)) * 100))}%</span></div>
              <div className="mt-2 h-3 rounded-full bg-surface-container dark:bg-slate-800">
                <div className="h-3 rounded-full bg-primary" style={{ width: `${Math.min(100, Math.round((document.playbackPosition / Math.max(document.text.length, 1)) * 100))}%` }} />
              </div>
            </div>
            <p className="rounded-xl bg-primary-fixed p-4 text-sm font-semibold text-primary">Tip: switch to Study style in the player for slower pacing and longer sentence pauses.</p>
          </div>
        </aside>
      </section>
    </div>
  );
}
