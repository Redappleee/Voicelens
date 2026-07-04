import type { ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost";
}

export function Button({ className = "", variant = "primary", ...props }: ButtonProps) {
  const variants = {
    primary: "bg-primary text-white shadow-lg shadow-primary/20 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/20",
    secondary: "bg-white/80 text-on-surface border border-outline-variant hover:bg-surface-container-low dark:bg-slate-900 dark:text-white dark:border-slate-700",
    ghost: "text-on-surface-variant hover:bg-surface-container-low hover:text-primary dark:text-slate-200 dark:hover:bg-slate-800"
  };

  return (
    <button
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    />
  );
}
