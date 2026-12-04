"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { STORAGE_KEY, earned, emptyProgress, levelOf, parseProgress, totalXp, type Progress } from "./progress";

export type Tone = "info" | "ok" | "bad";
export interface Toast { id: number; text: string; tone: Tone }
interface Store {
  progress: Progress; ready: boolean; toasts: Toast[]; theme: "dark" | "light";
  notify: (text: string, tone?: Tone) => void;
  award: (key: string, xp: number, activity: string) => void;
  saveQuiz: (id: string, score: number) => void;
  setCard: (id: string, known: boolean) => void;
  reset: () => void; toggleTheme: () => void;
}
const Ctx = createContext<Store | null>(null);

function today() { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }
function touch(p: Progress, text: string): Progress {
  const day = today();
  return { ...p, days: p.days.includes(day) ? p.days : [...p.days, day], activities: [{ text, at: Date.now() }, ...p.activities].slice(0, 30) };
}
function read(key: string): string | null { try { return window.localStorage.getItem(key); } catch { return null; } }
function write(key: string, value: string): boolean { try { window.localStorage.setItem(key, value); return true; } catch { return false; } }

export function StoreProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<Progress>(emptyProgress);
  const [ready, setReady] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const ref = useRef<Progress>(progress);
  const nextId = useRef(1);

  const notify = useCallback((text: string, tone: Tone = "info") => {
    const id = nextId.current++;
    setToasts((t) => [...t.slice(-2), { id, text, tone }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
  }, []);

  useEffect(() => {
    ref.current = parseProgress(read(STORAGE_KEY));
    setProgress(ref.current);
    if (read(STORAGE_KEY + ":theme") === "light") { setTheme("light"); document.documentElement.dataset.theme = "light"; }
    setReady(true);
    const sync = (e: StorageEvent) => { if (e.key === STORAGE_KEY) { ref.current = parseProgress(e.newValue); setProgress(ref.current); } };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  const commit = useCallback((next: Progress) => {
    const prev = ref.current;
    ref.current = next;
    setProgress(next);
    if (!write(STORAGE_KEY, JSON.stringify(next))) notify("Progres tidak bisa disimpan di browser ini.", "bad");
    if (levelOf(totalXp(next)) > levelOf(totalXp(prev))) notify(`Naik ke level ${levelOf(totalXp(next))}!`, "ok");
    const had = new Set(earned(prev).map((b) => b.id));
    for (const b of earned(next)) if (!had.has(b.id)) notify(`Badge baru: ${b.name}`, "ok");
  }, [notify]);

  const award = useCallback((key: string, xp: number, activity: string) => {
    if (ref.current.awards[key] !== undefined) return;
    notify(`+${xp} XP · ${activity}`, "ok");
    commit(touch({ ...ref.current, awards: { ...ref.current.awards, [key]: xp } }, activity));
  }, [commit, notify]);

  const saveQuiz = useCallback((id: string, score: number) => {
    const old = ref.current.quiz[id];
    const xpKey = `quiz:${id}`;
    const xp = Math.max(ref.current.awards[xpKey] ?? 0, score);
    commit(touch({ ...ref.current, quiz: { ...ref.current.quiz, [id]: { best: Math.max(old?.best ?? 0, score), attempts: (old?.attempts ?? 0) + 1 } }, awards: { ...ref.current.awards, [xpKey]: xp } }, `Kuis selesai dengan skor ${score}`));
  }, [commit]);

  const setCard = useCallback((id: string, known: boolean) => {
    const awards = { ...ref.current.awards };
    if (known) awards[`card:${id}`] = 5;
    let next: Progress = { ...ref.current, cards: { ...ref.current.cards, [id]: known }, awards };
    if (known) next = touch(next, `Menghafal kartu ${id}`);
    commit(next);
  }, [commit]);

  const reset = useCallback(() => { commit(emptyProgress()); notify("Progres telah direset."); }, [commit, notify]);
  const toggleTheme = useCallback(() => {
    setTheme((t) => {
      const n = t === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = n;
      write(STORAGE_KEY + ":theme", n);
      return n;
    });
  }, []);

  const value = useMemo(() => ({ progress, ready, toasts, theme, notify, award, saveQuiz, setCard, reset, toggleTheme }), [progress, ready, toasts, theme, notify, award, saveQuiz, setCard, reset, toggleTheme]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore harus dipakai di dalam StoreProvider");
  return s;
}
