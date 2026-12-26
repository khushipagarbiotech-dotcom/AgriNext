import { AlertTriangle, CheckCircle2, ExternalLink, Loader2 } from "lucide-react";
import type { ReactNode } from "react";

export function PageHeader({ title, subtitle, official }: { title: string; subtitle: string; official?: { label: string; url: string } }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-extrabold sm:text-4xl">{title}</h1>
        <p className="mt-2 text-mute">{subtitle}</p>
      </div>
      {official && <ExtLink href={official.url} className="btn-ghost">{official.label}</ExtLink>}
    </header>
  );
}

export function ExtLink({ href, children, className = "" }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}<ExternalLink size={14} aria-hidden="true" className="shrink-0" /><span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

export function ErrorBox({ message }: { message: string | null }) {
  if (!message) return null;
  return <div role="alert" className="mt-4 flex gap-2 rounded-xl border border-red-400/50 bg-red-500/10 p-3 text-sm"><AlertTriangle size={18} className="mt-0.5 shrink-0 text-red-500" /><span>{message}</span></div>;
}
export function Notice({ children }: { children: ReactNode }) {
  return <div className="mb-6 flex gap-2 rounded-xl border border-cyan2/50 bg-cyan2/10 p-3 text-sm"><CheckCircle2 size={18} className="mt-0.5 shrink-0 text-accent" /><div>{children}</div></div>;
}
export function Spinner({ label }: { label: string }) {
  return <div role="status" className="mt-4 flex items-center gap-2 text-sm text-mute"><Loader2 className="animate-spin" size={16} />{label}</div>;
}
export function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return <div className="rounded-xl border border-line bg-surface p-4"><div className="text-xs text-mute">{label}</div><div className="mt-1 font-display text-2xl font-bold">{value}</div>{hint && <div className="mt-1 text-xs text-mute">{hint}</div>}</div>;
}
export function Bar({ percent, color = "bg-emerald-500" }: { percent: number; color?: string }) {
  return <div className="h-2 w-full overflow-hidden rounded-full bg-line"><div className={`h-full ${color}`} style={{ width: `${Math.min(100, percent)}%` }} /></div>;
}
export function FileToText({ onText, accept = ".fa,.fasta,.fna,.faa,.txt" }: { onText: (t: string) => void; accept?: string }) {
  return (
    <label className="btn-ghost cursor-pointer">
      Upload FASTA
      <input type="file" accept={accept} className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; if (f) onText(await f.text()); e.target.value = ""; }} />
    </label>
  );
}
