import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Accessibility, Bell, BookOpen, Camera, Crown, FileAudio, Gauge, LogOut, Moon, Search, Settings, Sun, Upload, WandSparkles } from "lucide-react";
import { useAuthStore } from "../store/authStore";
import { useThemeStore } from "../store/themeStore";

const links = [
  { to: "/", label: "Dashboard", icon: Gauge },
  { to: "/upload", label: "Upload", icon: Upload },
  { to: "/library", label: "Documents", icon: BookOpen },
  { to: "/library", label: "Audio Library", icon: FileAudio },
  { to: "/scan", label: "Camera Scan", icon: Camera },
  { to: "/settings", label: "Accessibility", icon: Accessibility },
  { to: "/pricing", label: "Subscription", icon: Crown },
  { to: "/settings", label: "Settings", icon: Settings }
];

export function AppLayout() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const { mode, setMode } = useThemeStore();
  const navigate = useNavigate();
  const displayName = user?.name ?? "Reader";

  return (
    <div className="min-h-screen bg-surface text-on-surface dark:bg-slate-950 dark:text-white">
      <aside className="custom-scrollbar fixed inset-y-0 left-0 z-40 hidden w-[280px] overflow-y-auto border-r border-outline-variant/50 bg-surface-container-lowest/90 px-4 py-6 shadow-glass backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/95 lg:flex lg:flex-col">
        <div className="mb-10 px-2">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary text-white shadow-lg shadow-primary/20">
              <WandSparkles className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xl font-bold leading-tight text-primary dark:text-primary-fixed-dim">VoiceLens</p>
              <p className="text-xs font-semibold uppercase tracking-widest text-on-surface-variant dark:text-slate-400">Premium Audio</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-1" aria-label="Primary">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={`${to}-${label}`}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                `flex items-center gap-4 rounded-lg px-4 py-3 text-sm font-semibold transition-all ${
                  isActive
                    ? "border-r-4 border-primary bg-surface-container-low text-primary shadow-sm dark:bg-slate-900 dark:text-primary-fixed-dim"
                    : "text-on-surface-variant hover:bg-surface-container-low hover:text-primary dark:text-slate-300 dark:hover:bg-slate-900"
                }`
              }
            >
              <Icon className="h-5 w-5" /> {label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-6 border-t border-outline-variant/40 px-2 pt-5">
          <button
            className="mb-3 flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-white shadow-lg shadow-primary/20 transition hover:-translate-y-0.5"
            onClick={() => navigate("/pricing")}
          >
            <Crown className="h-4 w-4" />
            Upgrade to Pro
          </button>
          <button
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold text-on-surface-variant transition hover:bg-surface-container-low hover:text-primary dark:text-slate-300 dark:hover:bg-slate-900"
            onClick={() => {
              logout();
              navigate("/auth");
            }}
          >
            <LogOut className="h-4 w-4" /> Logout
          </button>
        </div>
      </aside>

      <main className="min-h-screen lg:pl-[280px]">
        <header className="sticky top-0 z-30 border-b border-outline-variant/30 bg-surface/80 px-4 py-3 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/85 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <label className="relative hidden w-full max-w-md md:block">
              <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-outline" />
              <input
                className="w-full rounded-full border border-outline-variant bg-surface-container-low py-2.5 pl-11 pr-4 text-sm transition focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-slate-700 dark:bg-slate-900"
                placeholder="Search documents or audio..."
                onKeyDown={(event) => {
                  if (event.key === "Enter") navigate("/library");
                }}
              />
            </label>

            <nav className="flex gap-2 lg:hidden" aria-label="Mobile">
              {links.slice(0, 4).map(({ to, icon: Icon, label }) => (
                <NavLink key={`${to}-${label}-mobile`} to={to} title={label} className="rounded-lg border border-outline-variant bg-white/70 p-2 dark:border-slate-800 dark:bg-slate-900">
                  <Icon className="h-5 w-5" />
                </NavLink>
              ))}
            </nav>

            <div className="ml-auto flex items-center gap-3">
              <button className="rounded-full p-2 text-on-surface-variant transition hover:bg-surface-container-high dark:text-slate-300 dark:hover:bg-slate-900" title="Notifications">
                <Bell className="h-5 w-5" />
              </button>
              <button
                className="rounded-full p-2 text-on-surface-variant transition hover:bg-surface-container-high dark:text-slate-300 dark:hover:bg-slate-900"
                title="Toggle theme"
                onClick={() => setMode(mode === "dark" ? "light" : "dark")}
              >
                {mode === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </button>
              <div className="hidden h-8 w-px bg-outline-variant/60 sm:block" />
              <div className="flex items-center gap-3">
                <div className="hidden text-right sm:block">
                  <p className="text-xs font-bold text-on-surface dark:text-white">{displayName}</p>
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-on-surface-variant dark:text-slate-400">{user?.plan ?? "Free"} Plan</p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-primary/20 bg-primary-fixed text-sm font-black text-primary">
                  {displayName.slice(0, 1).toUpperCase()}
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="p-4 lg:p-8">
          <Outlet />
        </div>
        <footer className="border-t border-outline-variant/20 bg-surface-container-lowest/70 px-6 py-5 text-xs font-semibold text-on-surface-variant dark:border-slate-800 dark:bg-slate-950">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span>© 2026 VoiceLens AI. All rights reserved.</span>
            <span>Privacy Policy · Terms of Service · Help Center</span>
          </div>
        </footer>
      </main>
    </div>
  );
}
