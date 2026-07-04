import axios from "axios";
import { FormEvent, useEffect, useRef, useState } from "react";
import { Navigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Chrome, FileAudio, Headphones, Languages, Sparkles, WandSparkles, type LucideIcon } from "lucide-react";
import { Button } from "../components/Button";
import { useAuthStore } from "../store/authStore";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (options: { client_id: string; callback: (response: { credential?: string }) => void }) => void;
          renderButton: (element: HTMLElement, options: { theme: string; size: string; width?: number; text?: string }) => void;
        };
      };
    };
  }
}

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";
const hasGoogleClientId = Boolean(googleClientId && !googleClientId.includes("your_"));

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    const message = (error.response?.data as { message?: string } | undefined)?.message;
    if (message) return message;
    if (error.code === "ERR_NETWORK") return "Could not reach the API. Make sure the backend is running on http://localhost:4000.";
  }
  return "Authentication failed. Check the API or try the demo values.";
}

export function AuthPage() {
  const [mode, setMode] = useState<"login" | "signup" | "forgot">("login");
  const [name, setName] = useState("Demo Reader");
  const [email, setEmail] = useState("demo@voicelens.app");
  const [password, setPassword] = useState("password123");
  const [error, setError] = useState("");
  const googleButtonRef = useRef<HTMLDivElement>(null);
  const { token, login, signUp, googleLogin } = useAuthStore();
  const featureCards: Array<[LucideIcon, string]> = [
    [Sparkles, "OCR for images, PDFs, notes, and scans"],
    [Languages, "100+ language-ready architecture"],
    [Headphones, "Audiobook controls with word highlighting"]
  ];

  useEffect(() => {
    if (!hasGoogleClientId) return;

    const renderGoogleButton = () => {
      if (!window.google || !googleButtonRef.current) return;
      googleButtonRef.current.innerHTML = "";
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: async ({ credential }) => {
          if (!credential) {
            setError("Google did not return a sign-in credential.");
            return;
          }
          setError("");
          try {
            await googleLogin(credential);
          } catch (error) {
            setError(getErrorMessage(error));
          }
        }
      });
      window.google.accounts.id.renderButton(googleButtonRef.current, {
        theme: "outline",
        size: "large",
        width: 352,
        text: mode === "signup" ? "signup_with" : "signin_with"
      });
    };

    if (window.google) {
      renderGoogleButton();
      return;
    }

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = renderGoogleButton;
    script.onerror = () => setError("Google sign-in could not load. Check your network or client ID.");
    document.head.appendChild(script);
  }, [googleLogin, mode]);

  if (token) return <Navigate to="/" replace />;

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    try {
      if (mode === "forgot") {
        setError("Password reset endpoint is wired. Connect email delivery before production.");
        return;
      }
      if (mode === "signup") await signUp({ name, email, password });
      else await login({ email, password });
    } catch (error) {
      setError(getErrorMessage(error));
    }
  }

  async function useDemoLogin() {
    setEmail("demo@voicelens.app");
    setPassword("password123");
    setError("");
    try {
      await login({ email: "demo@voicelens.app", password: "password123" });
    } catch (error) {
      setError(getErrorMessage(error));
    }
  }

  return (
    <main className="min-h-screen bg-surface text-on-surface dark:bg-slate-950 dark:text-white">
      <section className="grid min-h-screen lg:grid-cols-[1.15fr_0.85fr]">
        <div className="flex flex-col justify-between p-6 md:p-10">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary text-white shadow-lg shadow-primary/20">
              <WandSparkles className="h-5 w-5" />
            </div>
            <div>
              <p className="text-lg font-black text-primary">VoiceLens</p>
              <p className="text-sm text-on-surface-variant">Premium Audio</p>
            </div>
          </div>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl py-12">
            <span className="inline-flex rounded-full bg-primary-fixed px-3 py-1 text-xs font-black uppercase tracking-widest text-primary">AI-powered accessibility</span>
            <h1 className="mt-5 text-5xl font-black tracking-normal md:text-7xl">Turn any text into audio.</h1>
            <p className="mt-6 max-w-2xl text-lg text-on-surface-variant dark:text-slate-300">
              A premium OCR-to-speech workspace for learners, readers, schools, and anyone who needs documents to speak clearly.
            </p>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {featureCards.map(([Icon, label]) => (
                <div key={label} className="glass-card rounded-xl p-4">
                  <Icon className="mb-3 h-5 w-5 text-primary" />
                  <p className="text-sm font-semibold">{label}</p>
                </div>
              ))}
            </div>
            <div className="glass-card mt-10 flex max-w-3xl flex-col gap-5 rounded-xl p-5 md:flex-row md:items-center">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-primary text-white">
                <FileAudio className="h-8 w-8" />
              </div>
              <div className="flex-1">
                <p className="font-black">Upload image or PDF → extract text → generate audio</p>
                <div className="mt-4 flex h-16 items-end gap-1">
                  {[35, 70, 45, 84, 55, 92, 38, 65, 80, 48, 76, 58].map((height, index) => (
                    <span key={`${height}-${index}`} className="wave-bar flex-1 rounded-full bg-primary/70" style={{ height: `${height}%`, animationDelay: `${index * 0.06}s` }} />
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="flex items-center bg-surface-container-lowest/80 p-6 backdrop-blur dark:bg-slate-900 md:p-10">
          <form onSubmit={submit} className="glass-card mx-auto w-full max-w-md rounded-xl p-6">
            <h2 className="text-2xl font-bold">{mode === "signup" ? "Create account" : mode === "login" ? "Welcome back" : "Reset password"}</h2>
            <p className="mt-2 text-sm text-on-surface-variant">Use the demo values, your account, or Google sign-in.</p>
            <div className="mt-5">
              {hasGoogleClientId ? (
                <div ref={googleButtonRef} className="flex min-h-11 justify-center" />
              ) : (
                <button
                  type="button"
                  className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-outline-variant bg-white px-4 text-sm font-bold text-on-surface opacity-80 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  onClick={() => setError("Add a real VITE_GOOGLE_CLIENT_ID in frontend/.env to enable Google sign-in.")}
                >
                  <Chrome className="h-4 w-4" />
                  Continue with Google
                </button>
              )}
            </div>
            <div className="my-5 flex items-center gap-3 text-xs font-semibold uppercase tracking-widest text-on-surface-variant">
              <div className="h-px flex-1 bg-outline-variant/60 dark:bg-slate-800" />
              <span>Email</span>
              <div className="h-px flex-1 bg-outline-variant/60 dark:bg-slate-800" />
            </div>
            {mode === "signup" && (
              <label className="block text-sm font-medium">
                Name
                <input className="mt-1 w-full rounded-xl border border-outline-variant bg-white/80 p-3 dark:border-slate-700 dark:bg-slate-900" value={name} onChange={(event) => setName(event.target.value)} />
              </label>
            )}
            <label className="mt-4 block text-sm font-medium">
              Email
              <input className="mt-1 w-full rounded-xl border border-outline-variant bg-white/80 p-3 dark:border-slate-700 dark:bg-slate-900" type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
            </label>
            {mode !== "forgot" && (
              <label className="mt-4 block text-sm font-medium">
                Password
                <input className="mt-1 w-full rounded-xl border border-outline-variant bg-white/80 p-3 dark:border-slate-700 dark:bg-slate-900" type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
              </label>
            )}
            {error && <p className="mt-4 rounded-xl bg-orange-50 p-3 text-sm text-orange-800 dark:bg-orange-950 dark:text-orange-100">{error}</p>}
            <Button className="mt-6 w-full" type="submit">{mode === "forgot" ? "Send reset link" : mode === "signup" ? "Start listening" : "Login"}</Button>
            {mode !== "forgot" && (
              <Button className="mt-3 w-full" type="button" variant="secondary" onClick={useDemoLogin}>Use demo login</Button>
            )}
            <div className="mt-5 flex flex-wrap justify-center gap-3 text-sm">
              <button type="button" onClick={() => setMode(mode === "signup" ? "login" : "signup")} className="font-semibold text-primary">
                {mode === "signup" ? "I already have an account" : "Create a new account"}
              </button>
              <button type="button" onClick={() => setMode("forgot")} className="text-slate-500">Forgot password?</button>
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}
