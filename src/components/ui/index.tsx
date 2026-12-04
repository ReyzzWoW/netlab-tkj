"use client";
import type { ButtonHTMLAttributes, ReactNode } from "react";

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

type Variant = "primary" | "ghost" | "danger";
const styles: Record<Variant, string> = {
  primary: "bg-accent text-onaccent border-accent hover:brightness-110",
  ghost: "border-line bg-raised text-ink hover:border-accent",
  danger: "border-bad text-bad hover:bg-raised",
};
export const buttonClass = (variant: Variant = "primary") => cx("inline-flex min-h-10 items-center justify-center gap-2 rounded-md border px-4 py-2 text-sm font-semibold transition", styles[variant]);

export function Button({ variant = "primary", className, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button type="button" {...props} className={cx(buttonClass(variant), className)} />;
}

export function Panel({ title, children, className, action }: { title?: string; children: ReactNode; className?: string; action?: ReactNode }) {
  return (
    <section className={cx("min-w-0 rounded-lg border border-line bg-panel p-4 sm:p-5", className)}>
      {(title || action) && <div className="mb-3 flex flex-wrap items-center justify-between gap-2">{title && <h2 className="text-lg font-bold">{title}</h2>}{action}</div>}
      {children}
    </section>
  );
}

export function PageHeader({ title, desc, children }: { title: string; desc: string; children?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
      <div><h1 className="text-2xl font-bold sm:text-3xl">{title}</h1><p className="mt-1 max-w-2xl text-muted">{desc}</p></div>
      {children}
    </header>
  );
}

export function Meter({ value, max, label }: { value: number; max: number; label: string }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} className="h-2 overflow-hidden rounded-full bg-raised">
      <div className="h-full bg-accent transition-all duration-500" style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Tabs<T extends string>({ items, value, onChange }: { items: { id: T; label: string }[]; value: T; onChange: (id: T) => void }) {
  return (
    <div className="mb-4 flex flex-wrap gap-2">
      {items.map((i) => <Button key={i.id} aria-pressed={value === i.id} variant={value === i.id ? "primary" : "ghost"} onClick={() => onChange(i.id)}>{i.label}</Button>)}
    </div>
  );
}

export function Field({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <label className="block min-w-0 text-sm">
      <span className="mb-1 block text-muted">{label}</span>
      <input className="field font-mono" value={value} placeholder={placeholder} spellCheck={false} autoCapitalize="off" onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

export function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[] }) {
  return (
    <label className="block min-w-0 text-sm">
      <span className="mb-1 block text-muted">{label}</span>
      <select className="field" value={value} onChange={(e) => onChange(e.target.value)}>{options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
    </label>
  );
}

export function Feedback({ ok, children }: { ok: boolean; children: ReactNode }) {
  return <div role="status" className={cx("rounded-md border-l-4 bg-raised p-3 text-sm", ok ? "border-ok" : "border-bad")}><strong className={ok ? "text-ok" : "text-bad"}>{ok ? "Berhasil. " : "Belum tepat. "}</strong>{children}</div>;
}
