import React from "react";
import { Link } from "react-router-dom";

export const colorMap = {
  emerald: { bg: "bg-emerald-500/10", text: "text-emerald-400", border: "border-emerald-500/20", glow: "shadow-emerald-500/10", gradient: "from-emerald-600 to-teal-600", light: "bg-emerald-500/5", focus: "focus:border-emerald-500/60 focus:ring-emerald-500/20" },
  blue: { bg: "bg-blue-500/10", text: "text-blue-400", border: "border-blue-500/20", glow: "shadow-blue-500/10", gradient: "from-blue-600 to-cyan-600", light: "bg-blue-500/5", focus: "focus:border-blue-500/60 focus:ring-blue-500/20" },
  purple: { bg: "bg-purple-500/10", text: "text-purple-400", border: "border-purple-500/20", glow: "shadow-purple-500/10", gradient: "from-purple-600 to-pink-600", light: "bg-purple-500/5", focus: "focus:border-purple-500/60 focus:ring-purple-500/20" },
  amber: { bg: "bg-amber-500/10", text: "text-amber-400", border: "border-amber-500/20", glow: "shadow-amber-500/10", gradient: "from-amber-600 to-orange-600", light: "bg-amber-500/5", focus: "focus:border-amber-500/60 focus:ring-amber-500/20" }
};

export function AuthLayout({ children, accent = "emerald", eyebrow = "MAVCO ENGINEERING", title, subtitle, footer }) {
  const theme = colorMap[accent] || colorMap.emerald;
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 px-4 py-10 text-white">
      <div aria-hidden="true" className={`pointer-events-none absolute -left-36 -top-32 h-96 w-96 rounded-full ${theme.bg} blur-3xl`} />
      <div aria-hidden="true" className={`pointer-events-none absolute -bottom-40 -right-24 h-96 w-96 rounded-full ${theme.bg} blur-3xl`} />
      <div className="relative z-10 w-full max-w-md">
        <header className="mb-7 text-center">
          <div className={`mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border ${theme.border} ${theme.bg}`}>
            <span className={`text-lg font-bold ${theme.text}`}>M</span>
          </div>
          <p className={`text-xs font-semibold tracking-[0.24em] ${theme.text}`}>{eyebrow}</p>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-400">{subtitle}</p>
        </header>
        <section className={`rounded-2xl border border-white/10 bg-slate-900/90 p-6 shadow-2xl backdrop-blur-xl sm:p-8 ${theme.glow}`}>
          {children}
        </section>
        {footer && <p className="mt-6 text-center text-xs text-slate-500">{footer}</p>}
        <p className="mt-5 text-center text-xs text-slate-600">© {new Date().getFullYear()} Mavco Engineering</p>
      </div>
    </main>
  );
}

export function AuthField({ id, label, error, theme, hint, className = "", ...props }) {
  const inputTheme = theme || colorMap.emerald;
  const errorId = error ? `${id}-error` : undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-slate-300">{label}</label>
      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={[errorId, hint ? `${id}-hint` : undefined].filter(Boolean).join(" ") || undefined}
        className={`w-full rounded-xl border bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:ring-2 ${error ? "border-red-500/60 focus:border-red-500 focus:ring-red-500/20" : `border-slate-700 ${inputTheme.focus}`}`}
        {...props}
      />
      {hint && <p id={`${id}-hint`} className="mt-1.5 text-xs text-slate-500">{hint}</p>}
      {error && <p id={errorId} role="alert" className="mt-1.5 text-xs text-red-400">{error}</p>}
    </div>
  );
}

export function AuthNotice({ type = "error", children, theme }) {
  const t = theme || colorMap.emerald;
  const styles = type === "success" ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-300" : "border-red-500/20 bg-red-500/10 text-red-300";
  return <div role={type === "error" ? "alert" : "status"} className={`rounded-xl border px-4 py-3 text-sm ${styles}`}>{children}</div>;
}

export function AuthButton({ children, loading, disabled, accent = "emerald", ...props }) {
  const t = colorMap[accent] || colorMap.emerald;
  return (
    <button disabled={disabled || loading} className={`flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r ${t.gradient} px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-white/30 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:cursor-not-allowed disabled:opacity-50`} {...props}>
      {loading && <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />}
      {loading ? "Please wait…" : children}
    </button>
  );
}

export function AuthLink({ to, accent = "emerald", children, className = "", ...props }) {
  const t = colorMap[accent] || colorMap.emerald;
  return <Link to={to} className={`font-medium ${t.text} underline-offset-4 hover:underline focus:outline-none focus:ring-2 focus:ring-white/30 rounded-sm ${className}`} {...props}>{children}</Link>;
}
