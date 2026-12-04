"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { LazyMotion, MotionConfig, domAnimation, m } from "framer-motion";
import { Menu, Moon, Sun, X } from "lucide-react";
import { StoreProvider, useStore } from "@/lib/store";
import { levelName, levelOf, totalXp, XP_PER_LEVEL } from "@/lib/progress";
import { Meter, cx } from "@/components/ui";
import { Toasts } from "@/components/ui/Toasts";
import { navGroups } from "./nav";

function Brand() {
  return (
    <Link href="/" className="block">
      <span className="font-mono text-xl font-bold tracking-tight">NET<span className="text-accent">LAB</span> TKJ</span>
      <span className="block text-xs text-muted">Learn. Simulate. Connect.</span>
    </Link>
  );
}

function Sidebar({ close }: { close: () => void }) {
  const path = usePathname();
  const { progress, theme, toggleTheme } = useStore();
  const xp = totalXp(progress);
  return (
    <div className="flex h-full flex-col gap-4 overflow-y-auto p-4">
      <div className="flex items-start justify-between"><Brand /><button className="p-2 lg:hidden" aria-label="Tutup menu" onClick={close}><X size={20} /></button></div>
      <nav aria-label="Navigasi utama" className="flex-1 space-y-4">
        {navGroups.map((g) => (
          <div key={g.label}>
            <p className="mb-1 px-2 text-xs font-semibold text-muted">{g.label}</p>
            {g.items.map(({ href, label, icon: Icon }) => {
              const active = href === "/" ? path === "/" : path.startsWith(href);
              return (
                <Link key={href} href={href} onClick={close} aria-current={active ? "page" : undefined}
                  className={cx("flex items-center gap-3 rounded-md border-l-2 px-2 py-2 text-sm", active ? "border-accent bg-raised font-semibold text-accent" : "border-transparent hover:bg-raised")}>
                  <Icon size={17} aria-hidden />{label}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
      <div className="space-y-2 border-t border-line pt-3 text-sm">
        <div className="flex justify-between gap-2"><span>Lv {levelOf(xp)} · {levelName(levelOf(xp))}</span><span className="font-mono text-accent">{xp} XP</span></div>
        <Meter label="XP menuju level berikutnya" value={xp % XP_PER_LEVEL} max={XP_PER_LEVEL} />
        <button onClick={toggleTheme} className="flex items-center gap-2 py-1 text-muted hover:text-ink">{theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}Mode {theme === "dark" ? "terang" : "gelap"}</button>
      </div>
    </div>
  );
}

function Frame({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const { ready } = useStore();
  useEffect(() => setOpen(false), [path]);
  return (
    <div className="min-h-screen lg:pl-64">
      <aside className={cx("fixed inset-y-0 left-0 z-40 w-64 border-r border-line bg-panel lg:block", open ? "block" : "hidden")}><Sidebar close={() => setOpen(false)} /></aside>
      {open && <button aria-label="Tutup menu" className="fixed inset-0 z-30 bg-black/60 lg:hidden" onClick={() => setOpen(false)} />}
      <div className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-panel px-4 py-3 lg:hidden"><Brand /><button className="p-2" aria-label="Buka menu" aria-expanded={open} onClick={() => setOpen(true)}><Menu /></button></div>
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-8">
        {ready ? <m.div key={path} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>{children}</m.div> : <p className="text-muted">Memuat lab…</p>}
      </main>
      <Toasts />
    </div>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  return (
    <StoreProvider>
      <LazyMotion features={domAnimation} strict>
        <MotionConfig reducedMotion="user"><Frame>{children}</Frame></MotionConfig>
      </LazyMotion>
    </StoreProvider>
  );
}
