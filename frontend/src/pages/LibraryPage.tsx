import { Clock, FileAudio, Filter, Play, Search, Star, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "../components/Button";
import { useDocumentStore } from "../store/documentStore";

export function LibraryPage() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "favorites" | "recent">("all");
  const { documents, fetchDocuments, updateDocument, deleteDocument } = useDocumentStore();

  useEffect(() => {
    fetchDocuments().catch(() => undefined);
  }, [fetchDocuments]);

  const visible = useMemo(() => documents.filter((document) => {
    if (filter === "favorites" && !document.favorite) return false;
    if (filter === "recent" && document.playbackPosition <= 0) return false;
    if (query && !`${document.title} ${document.text}`.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  }), [documents, filter, query]);

  const featured = visible.slice(0, 3);

  return (
    <div className="space-y-6 pb-20">
      <section className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-bold uppercase tracking-widest text-primary">Library view</p>
          <h1 className="mt-2 text-3xl font-black tracking-normal">Audio library</h1>
          <p className="mt-2 text-on-surface-variant dark:text-slate-300">Search, filter, favorite, delete, and resume playback.</p>
        </div>
        <Link to="/upload"><Button>Upload new file</Button></Link>
      </section>

      <section className="glass-card rounded-xl p-4">
        <div className="flex flex-col gap-3 md:flex-row">
          <label className="relative flex-1">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-outline" />
            <input className="w-full rounded-full border border-outline-variant bg-white/80 py-3 pl-12 pr-4 dark:border-slate-700 dark:bg-slate-900" placeholder="Search documents, audio, or extracted text..." value={query} onChange={(event) => setQuery(event.target.value)} />
          </label>
          <label className="relative">
            <Filter className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-outline" />
            <select className="min-w-52 rounded-full border border-outline-variant bg-white/80 py-3 pl-12 pr-4 font-semibold dark:border-slate-700 dark:bg-slate-900" value={filter} onChange={(event) => setFilter(event.target.value as typeof filter)}>
              <option value="all">All files</option>
              <option value="favorites">Favorites</option>
              <option value="recent">Recently played</option>
            </select>
          </label>
        </div>
      </section>

      {featured.length > 0 && (
        <section className="grid gap-4 lg:grid-cols-3">
          {featured.map((document, index) => (
            <Link key={document.id} to={`/reader/${document.id}`} className="glass-card group relative overflow-hidden rounded-xl p-5 transition hover:-translate-y-1">
              <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-full bg-primary/10" />
              <div className="relative z-10 flex items-start justify-between">
                <div className="rounded-xl bg-primary text-white p-3 shadow-lg shadow-primary/20">
                  <FileAudio className="h-6 w-6" />
                </div>
                <span className="rounded-full bg-white/70 px-3 py-1 text-xs font-bold text-primary dark:bg-slate-900">#{index + 1}</span>
              </div>
              <h2 className="relative z-10 mt-8 line-clamp-2 text-xl font-black group-hover:text-primary">{document.title}</h2>
              <p className="relative z-10 mt-2 line-clamp-2 text-sm text-on-surface-variant dark:text-slate-300">{document.text}</p>
              <div className="relative z-10 mt-5 flex items-center justify-between text-sm font-bold text-on-surface-variant">
                <span>{document.language}</span>
                <span>{document.confidence}% OCR</span>
              </div>
            </Link>
          ))}
        </section>
      )}

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">Saved audio</h2>
          <span className="text-sm font-bold text-on-surface-variant">{visible.length} files</span>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((document) => (
            <article key={document.id} className="glass-card rounded-xl p-5 transition hover:-translate-y-0.5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="rounded-xl bg-primary/10 p-3 text-primary">
                    <FileAudio className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">{document.language} · {document.type}</p>
                    <Link to={`/reader/${document.id}`} className="mt-1 block truncate text-lg font-black hover:text-primary">{document.title}</Link>
                  </div>
                </div>
                <Link to={`/reader/${document.id}`} className="rounded-full bg-primary p-2 text-white shadow-lg shadow-primary/20">
                  <Play className="h-4 w-4" />
                </Link>
              </div>
              <p className="mt-4 line-clamp-3 text-sm leading-6 text-on-surface-variant dark:text-slate-300">{document.text}</p>
              <div className="mt-5 flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 text-xs font-bold text-on-surface-variant"><Clock className="h-4 w-4" /> {document.playbackPosition ? "In progress" : "Ready"}</span>
                <div className="flex gap-2">
                  <Button variant="ghost" title="Favorite" onClick={() => updateDocument(document.id, { favorite: !document.favorite })}>
                    <Star className={`h-4 w-4 ${document.favorite ? "fill-primary text-primary" : ""}`} />
                  </Button>
                  <Button variant="ghost" title="Delete" onClick={() => deleteDocument(document.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
        {!visible.length && (
          <div className="glass-card rounded-xl px-6 py-14 text-center">
            <h3 className="text-xl font-bold">No matching files</h3>
            <p className="mt-2 text-on-surface-variant">Try a different search or upload a new document.</p>
          </div>
        )}
      </section>
    </div>
  );
}
