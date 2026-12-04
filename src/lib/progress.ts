export interface Activity { text: string; at: number }
export interface Progress {
  version: 1;
  awards: Record<string, number>;
  activities: Activity[];
  quiz: Record<string, { best: number; attempts: number }>;
  cards: Record<string, boolean>;
  days: string[];
}
export const STORAGE_KEY = "netlab-tkj:v1";
export const emptyProgress = (): Progress => ({ version: 1, awards: {}, activities: [], quiz: {}, cards: {}, days: [] });

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** Data LocalStorage bisa rusak atau diubah manual, jadi disaring dulu. */
export function parseProgress(raw: string | null): Progress {
  const base = emptyProgress();
  if (!raw) return base;
  try {
    const d: unknown = JSON.parse(raw);
    if (!isObj(d)) return base;
    if (isObj(d.awards)) for (const [k, v] of Object.entries(d.awards)) if (typeof v === "number") base.awards[k] = v;
    if (isObj(d.quiz)) for (const [k, v] of Object.entries(d.quiz)) if (isObj(v) && typeof v.best === "number" && typeof v.attempts === "number") base.quiz[k] = { best: v.best, attempts: v.attempts };
    if (isObj(d.cards)) for (const [k, v] of Object.entries(d.cards)) if (typeof v === "boolean") base.cards[k] = v;
    if (Array.isArray(d.activities)) base.activities = d.activities.filter((a): a is Activity => isObj(a) && typeof a.text === "string" && typeof a.at === "number").slice(0, 30);
    if (Array.isArray(d.days)) base.days = d.days.filter((x): x is string => typeof x === "string");
    return base;
  } catch { return base; }
}

export const totalXp = (p: Progress) => Object.values(p.awards).reduce((a, b) => a + b, 0);
export const XP_PER_LEVEL = 200;
export const levelOf = (xp: number) => Math.floor(xp / XP_PER_LEVEL) + 1;
export const LEVEL_NAMES = ["Pemula", "Teknisi Magang", "Teknisi Junior", "Admin Jaringan", "Network Engineer", "Master NetLab"];
export const levelName = (level: number) => LEVEL_NAMES[Math.min(level, LEVEL_NAMES.length) - 1];
export const countAwards = (p: Progress, prefix: string) => Object.keys(p.awards).filter((k) => k.startsWith(prefix)).length;

export interface Badge { id: string; name: string; desc: string; goal: number; value: (p: Progress) => number }
export const BADGES: Badge[] = [
  { id: "first", name: "Link Up", desc: "Dapatkan XP pertamamu", goal: 1, value: (p) => Object.keys(p.awards).length },
  { id: "reader", name: "Kutu Buku", desc: "Selesaikan 3 materi", goal: 3, value: (p) => countAwards(p, "materi:") },
  { id: "scholar", name: "Khatam Materi", desc: "Selesaikan seluruh 16 materi", goal: 16, value: (p) => countAwards(p, "materi:") },
  { id: "cyber", name: "Cyber Defender", desc: "Selesaikan materi Keamanan & Cybersecurity", goal: 2, value: (p) => (p.awards["materi:security"] ? 1 : 0) + (p.awards["materi:cybersecurity"] ? 1 : 0) },
  { id: "ping", name: "Reply From", desc: "Ping sukses di Playground", goal: 1, value: (p) => countAwards(p, "playground:") },
  { id: "subnet", name: "Raja Subnet", desc: "Jawab 5 soal subnetting", goal: 5, value: (p) => countAwards(p, "subnet:") },
  { id: "crimp", name: "Juru Crimping", desc: "Rakit kabel straight dan crossover", goal: 2, value: (p) => countAwards(p, "kabel:") },
  { id: "cli", name: "Anak Terminal", desc: "Selesaikan 8 tugas CLI", goal: 8, value: (p) => countAwards(p, "cli:") },
  { id: "fire", name: "Penjaga Gerbang", desc: "Lulus semua misi firewall", goal: 3, value: (p) => countAwards(p, "firewall:") },
  { id: "fix", name: "Problem Solver", desc: "Selesaikan semua kasus troubleshooting", goal: 6, value: (p) => countAwards(p, "fix:") },
  { id: "quiz", name: "Nilai Sempurna", desc: "Skor 100 di salah satu kuis", goal: 100, value: (p) => Math.max(0, ...Object.values(p.quiz).map((q) => q.best)) },
  { id: "cards", name: "Ingatan Kuat", desc: "Hafal 20 flashcard", goal: 20, value: (p) => Object.values(p.cards).filter(Boolean).length },
  { id: "streak", name: "Rajin Masuk Lab", desc: "Belajar di 3 hari berbeda", goal: 3, value: (p) => p.days.length },
];
export const earned = (p: Progress) => BADGES.filter((b) => b.value(p) >= b.goal);
