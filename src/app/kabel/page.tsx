"use client";
import { useState } from "react";
import { Button, Feedback, PageHeader, Panel, Tabs, cx } from "@/components/ui";
import { T568A, T568B, WIRES, checkCable, wireMap, type CableType } from "@/lib/cable";
import { shuffle } from "@/lib/random";
import { useStore } from "@/lib/store";

type Pins = (string | null)[];
const blank = (): Pins => Array(8).fill(null);
const wire = (id: string | null) => WIRES.find((w) => w.id === id);
const paint = (id: string | null) => { const w = wire(id); return !w ? "transparent" : w.striped ? `repeating-linear-gradient(45deg, ${w.color} 0 5px, #fff 5px 10px)` : w.color; };

function Lab({ type }: { type: CableType }) {
  const { award, notify } = useStore();
  const [a, setA] = useState<Pins>(blank), [b, setB] = useState<Pins>(blank);
  const [end, setEnd] = useState<0 | 1>(0);
  const [held, setHeld] = useState<string | null>(null);
  const [res, setRes] = useState<{ ok: boolean; message: string } | null>(null);
  const [tray] = useState(() => shuffle(WIRES));
  const pins = end === 0 ? a : b;
  const set = end === 0 ? setA : setB;

  function place(i: number) {
    const next = [...pins];
    if (held) { const old = next.indexOf(held); if (old >= 0) next[old] = null; next[i] = held; setHeld(null); }
    else if (next[i]) next[i] = null;
    else return notify("Pilih warna kabel dulu, lalu klik pin.");
    set(next); setRes(null);
  }
  function test() {
    const r = checkCable(type, a, b);
    setRes(r); notify(r.ok ? "Kabel lulus tes." : "Kabel belum benar.", r.ok ? "ok" : "bad");
    if (r.ok) award(`kabel:${type}`, 60, `Merakit kabel ${type}`);
  }
  const map = res ? wireMap(a, b) : null;
  return (
    <div className="space-y-4">
      <Panel title={`Rakit kabel ${type}`}>
        <div className="mb-3 flex flex-wrap gap-2">{[0, 1].map((n) => <Button key={n} variant={end === n ? "primary" : "ghost"} onClick={() => setEnd(n as 0 | 1)}>Ujung {n ? "B" : "A"} ({(n ? b : a).filter(Boolean).length}/8)</Button>)}</div>
        <p className="mb-2 text-sm text-muted">Klik warna, lalu klik pin. Klik pin terisi (tanpa memegang warna) untuk mencabut.</p>
        <div className="mb-4 flex flex-wrap gap-2">{tray.map((w) => <button key={w.id} disabled={pins.includes(w.id)} aria-pressed={held === w.id} onClick={() => setHeld(held === w.id ? null : w.id)} className={cx("flex items-center gap-2 rounded-md border-2 px-2 py-2 text-sm", held === w.id ? "border-accent" : "border-line")}><span className="h-4 w-8 rounded" style={{ background: paint(w.id) }} />{w.name}</button>)}</div>
        <div className="grid max-w-lg grid-cols-8 gap-1 rounded-b-2xl rounded-t-md border-2 border-line bg-raised p-2">
          {pins.map((p, i) => <button key={i} aria-label={`Pin ${i + 1}: ${wire(p)?.name ?? "kosong"}`} title={wire(p)?.name} onClick={() => place(i)} className="flex flex-col items-center gap-1"><span className="font-mono text-xs">{i + 1}</span><span className="h-28 w-full rounded border border-line" style={{ background: paint(p) }} /></button>)}
        </div>
        <p className="mt-2 text-sm text-muted">{pins.map((p, i) => `${i + 1}. ${wire(p)?.name ?? "–"}`).join("  ·  ")}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button onClick={test}>Tes kabel</Button>
          <Button variant="ghost" onClick={() => { setA(blank()); setB(blank()); setHeld(null); setRes(null); notify("Susunan dikosongkan."); }}>Ulangi</Button>
        </div>
      </Panel>
      {res && map && <Panel title="LAN tester"><Feedback ok={res.ok}>{res.message}</Feedback><div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-8">{map.map((to, i) => <div key={i} className="rounded border border-line p-2 text-center font-mono text-sm"><span className={cx("mx-auto mb-1 block h-3 w-3 rounded-full", to ? "bg-ok" : "bg-bad")} />{i + 1} → {to ?? "×"}</div>)}</div></Panel>}
    </div>
  );
}

export default function CablePage() {
  const [type, setType] = useState<CableType>("straight");
  const [guide, setGuide] = useState(false);
  return (
    <>
      <PageHeader title="Cable Simulator" desc="Susun delapan kawat di kedua konektor RJ45, lalu uji dengan LAN tester."><Button variant="ghost" onClick={() => setGuide(!guide)}>{guide ? "Tutup panduan" : "Lihat panduan warna"}</Button></PageHeader>
      {guide && <Panel className="mb-4"><div className="grid gap-4 sm:grid-cols-2">{([["T568A", T568A], ["T568B", T568B]] as const).map(([n, list]) => <div key={n}><h2 className="mb-1 font-bold">{n}</h2><ol className="list-decimal pl-5 text-sm">{list.map((id) => <li key={id}>{wire(id)!.name}</li>)}</ol></div>)}</div></Panel>}
      <Tabs value={type} onChange={setType} items={[{ id: "straight", label: "Straight" }, { id: "crossover", label: "Crossover" }]} />
      <Lab key={type} type={type} />
    </>
  );
}
