import { Activity, CalendarDays, Clock, FileAudio, FileText, Languages, Play, Plus, Upload } from "lucide-react";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "../components/Button";
import { useAuthStore } from "../store/authStore";
import { useDocumentStore } from "../store/documentStore";

const chart = [
  ["MON", 40, 60],
  ["TUE", 65, 80],
  ["WED", 30, 50],
  ["THU", 75, 90],
  ["FRI", 25, 40],
  ["SAT", 15, 30],
  ["SUN", 35, 45]
];

function StatCard({ label, value, trend, icon: Icon, tone = "primary" }: { label: string; value: string; trend: string; icon: typeof FileText; tone?: "primary" | "secondary" | "tertiary" }) {
  const tones = {
    primary: "bg-primary/10 text-primary",
    secondary: "bg-secondary-container/30 text-secondary",
    tertiary: "bg-orange-100 text-tertiary"
  };

  return (
    <article className="glass-card rounded-xl p-6 transition hover:-translate-y-0.5 hover:shadow-glass">
      <div className="mb-4 flex items-start justify-between">
        <div className={`rounded-lg p-2.5 ${tones[tone]}`}>
          <Icon className="h-5 w-5" />
        </div>
        <span className="text-xs font-black text-secondary">{trend}</span>
      </div>
      <h3 className="text-xs font-bold uppercase tracking-widest text-on-surface-variant dark:text-slate-400">{label}</h3>
      <p className="mt-2 text-3xl font-black tracking-normal text-on-surface dark:text-white">{value}</p>
    </article>
  );
}

export function DashboardPage() {
  const user = useAuthStore((state) => state.user);
  const { documents, fetchDocuments } = useDocumentStore();

  useEffect(() => {
    fetchDocuments().catch(() => undefined);
  }, [fetchDocuments]);

  const recent = documents.slice(0, 5);
  const savedAudio = documents.filter((document) => document.playbackPosition > 0).length;
  const languageCount = new Set(documents.map((document) => document.language)).size || 1;
  const averageConfidence = documents.length
    ? Math.round(documents.reduce((total, document) => total + document.confidence, 0) / documents.length)
    : 99;

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <h1 className="text-3xl font-black tracking-normal text-on-surface dark:text-white">Good morning, {user?.name?.split(" ")[0] ?? "Reader"}</h1>
          <p className="mt-2 text-on-surface-variant dark:text-slate-300">Here is your voice synthesis overview for this week.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary">
            <CalendarDays className="h-4 w-4" />
            Last 7 days
          </Button>
          <Link to="/upload">
            <Button>
              <Plus className="h-4 w-4" />
              New audio
            </Button>
          </Link>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total documents" value={String(documents.length)} trend="+12%" icon={FileText} />
        <StatCard label="Audio generated" value={String(savedAudio || documents.length)} trend="+5.4%" icon={FileAudio} tone="tertiary" />
        <StatCard label="OCR confidence" value={`${averageConfidence}%`} trend="Stable" icon={Activity} tone="secondary" />
        <StatCard label="Languages used" value={String(languageCount)} trend="Ready" icon={Languages} />
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <article className="glass-card rounded-xl p-6 lg:col-span-2">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-xl font-bold">Weekly usage</h2>
            <div className="flex items-center gap-4 text-xs font-bold text-on-surface-variant dark:text-slate-400">
              <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-primary" /> Documents</span>
              <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-secondary-container" /> Audio</span>
            </div>
          </div>
          <div className="flex h-72 items-end justify-between gap-2 px-2 pb-8">
            {chart.map(([day, audio, total]) => (
              <div key={day} className="group relative flex flex-1 flex-col justify-end rounded-t bg-surface-container dark:bg-slate-900">
                <div className="absolute bottom-0 w-full rounded-t bg-primary-container/20 transition group-hover:bg-primary-container/35" style={{ height: `${total}%` }} />
                <div className="z-10 w-full rounded-t bg-primary transition group-hover:brightness-110" style={{ height: `${audio}%` }} />
                <span className="absolute -bottom-7 left-1/2 -translate-x-1/2 text-[10px] font-bold text-on-surface-variant dark:text-slate-400">{day}</span>
              </div>
            ))}
          </div>
        </article>

        <article className="glass-card rounded-xl p-6">
          <h2 className="text-xl font-bold">Listening activity</h2>
          <div className="mt-8 flex flex-col items-center gap-6">
            <div className="relative flex h-40 w-40 items-center justify-center">
              <svg className="h-full w-full -rotate-90">
                <circle className="text-surface-container dark:text-slate-800" cx="80" cy="80" fill="transparent" r="70" stroke="currentColor" strokeWidth="12" />
                <circle className="text-primary" cx="80" cy="80" fill="transparent" r="70" stroke="currentColor" strokeDasharray="440" strokeDashoffset="110" strokeLinecap="round" strokeWidth="12" />
              </svg>
              <div className="absolute text-center">
                <p className="text-3xl font-black">75%</p>
                <p className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Goal met</p>
              </div>
            </div>
            <div className="w-full space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-on-surface-variant">Daily average</span><strong>4.2 hrs</strong></div>
              <div className="flex justify-between"><span className="text-on-surface-variant">Peak time</span><strong>2 PM - 4 PM</strong></div>
            </div>
          </div>
        </article>
      </section>

      <section className="glass-card overflow-hidden rounded-xl">
        <div className="flex items-center justify-between border-b border-outline-variant/30 p-5">
          <h2 className="text-xl font-bold">Recent files</h2>
          <Link className="text-sm font-bold text-primary hover:underline" to="/library">View all files</Link>
        </div>
        {recent.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface-container-low text-xs font-bold uppercase tracking-widest text-on-surface-variant dark:bg-slate-900">
                <tr>
                  <th className="px-5 py-3">File name</th>
                  <th className="px-5 py-3">Language</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Confidence</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/20 dark:divide-slate-800">
                {recent.map((document) => (
                  <tr key={document.id} className="transition hover:bg-surface-container-low/60 dark:hover:bg-slate-900">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-primary/10 p-2 text-primary">
                          <FileAudio className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="font-bold">{document.title}</p>
                          <p className="text-xs text-on-surface-variant">{document.type.toUpperCase()}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">{document.language}</td>
                    <td className="px-5 py-4"><span className="rounded-full bg-secondary-container/30 px-3 py-1 text-xs font-bold text-secondary">Converted</span></td>
                    <td className="px-5 py-4">{document.confidence}%</td>
                    <td className="px-5 py-4 text-right">
                      <Link className="inline-flex rounded-full p-2 text-primary hover:bg-primary/10" to={`/reader/${document.id}`} title="Play">
                        <Play className="h-5 w-5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <div className="rounded-2xl bg-primary-fixed p-4 text-primary">
              <Upload className="h-8 w-8" />
            </div>
            <h3 className="mt-4 text-xl font-bold">No files yet</h3>
            <p className="mt-2 max-w-md text-on-surface-variant">Upload an image, PDF, screenshot, or note to create your first listenable document.</p>
            <Link className="mt-5" to="/upload"><Button>Upload document</Button></Link>
          </div>
        )}
      </section>
    </div>
  );
}
