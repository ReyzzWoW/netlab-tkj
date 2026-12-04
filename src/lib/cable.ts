export const WIRES = [
  { id: "po", name: "Putih Oranye", color: "#f97316", striped: true },
  { id: "o", name: "Oranye", color: "#f97316", striped: false },
  { id: "ph", name: "Putih Hijau", color: "#22c55e", striped: true },
  { id: "bl", name: "Biru", color: "#3b82f6", striped: false },
  { id: "pbl", name: "Putih Biru", color: "#3b82f6", striped: true },
  { id: "h", name: "Hijau", color: "#22c55e", striped: false },
  { id: "pc", name: "Putih Cokelat", color: "#a16207", striped: true },
  { id: "c", name: "Cokelat", color: "#a16207", striped: false },
] as const;

export const T568B = ["po", "o", "ph", "bl", "pbl", "h", "pc", "c"];
export const T568A = ["ph", "h", "po", "bl", "pbl", "o", "pc", "c"];
export type CableType = "straight" | "crossover";

const eq = (a: (string | null)[], b: string[]) => b.every((v, i) => a[i] === v);

export function checkCable(type: CableType, a: (string | null)[], b: (string | null)[]): { ok: boolean; message: string } {
  if ([...a, ...b].some((v) => !v)) return { ok: false, message: "Masih ada pin yang kosong di salah satu ujung." };
  const std = (x: (string | null)[]) => (eq(x, T568A) ? "T568A" : eq(x, T568B) ? "T568B" : null);
  const sa = std(a), sb = std(b);
  if (!sa || !sb) return { ok: false, message: `Ujung ${!sa ? "A" : "B"} belum mengikuti urutan T568A atau T568B.` };
  if (type === "straight") return sa === sb ? { ok: true, message: `Straight benar: kedua ujung ${sa}.` } : { ok: false, message: "Straight harus memakai standar yang sama di kedua ujung." };
  return sa !== sb ? { ok: true, message: `Crossover benar: ujung A ${sa}, ujung B ${sb}.` } : { ok: false, message: "Crossover harus T568A di satu ujung dan T568B di ujung lain." };
}

/** Untuk tiap pin ujung A, pin ujung B yang menerima kabel warna sama (null = putus). */
export function wireMap(a: (string | null)[], b: (string | null)[]): (number | null)[] {
  return a.map((w) => { const i = w ? b.indexOf(w) : -1; return i === -1 ? null : i + 1; });
}
