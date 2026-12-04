"use client";
import { useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { Button, Feedback, PageHeader, Panel, cx } from "@/components/ui";
import { osiLayers } from "@/data/osi";
import { useStore } from "@/lib/store";

const puzzles = [
  { item: "Alamat MAC", layer: 2 }, { item: "Nomor port TCP", layer: 4 }, { item: "Kabel UTP", layer: 1 }, { item: "Alamat IP", layer: 3 },
  { item: "Permintaan HTTP", layer: 7 }, { item: "Kompresi gambar JPEG", layer: 6 }, { item: "Membuka dan menutup sesi", layer: 5 },
];

export default function OsiPage() {
  const { award } = useStore();
  const [sel, setSel] = useState(7);
  const [q, setQ] = useState(0);
  const [ans, setAns] = useState<number | null>(null);
  const layer = osiLayers.find((l) => l.n === sel)!;
  const p = puzzles[q];
  const rows: [string, string][] = [["Fungsi", layer.role], ["PDU", layer.pdu], ["Protokol", layer.protocols], ["Perangkat", layer.devices], ["Saat bermasalah", layer.trouble], ["Analogi", layer.analogy]];
  return (
    <>
      <PageHeader title="OSI Explorer" desc="Klik sebuah layer untuk melihat fungsi, PDU, protokol, dan cara memeriksanya." />
      <div className="grid gap-4 md:grid-cols-[16rem_1fr]">
        <div className="flex flex-col gap-1">{osiLayers.map((l) => <button key={l.n} aria-pressed={sel === l.n} onClick={() => setSel(l.n)} className={cx("flex items-center gap-3 rounded-md border p-3 text-left", sel === l.n ? "border-accent bg-accent text-onaccent" : "border-line bg-panel hover:border-accent")}><span className="font-mono font-bold">L{l.n}</span>{l.name}</button>)}</div>
        <Panel title={`Layer ${layer.n}: ${layer.name}`}>
          <AnimatePresence mode="wait"><m.dl key={sel} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className="space-y-3">{rows.map(([k, v]) => <div key={k}><dt className="text-sm text-muted">{k}</dt><dd>{v}</dd></div>)}</m.dl></AnimatePresence>
        </Panel>
      </div>
      <Panel title="Tebak layer" className="mt-4">
        <p className="mb-3">Di layer mana <strong className="text-accent">{p.item}</strong> berada?</p>
        <div className="flex flex-wrap gap-2">{[1, 2, 3, 4, 5, 6, 7].map((n) => <Button key={n} variant={ans === n ? "primary" : "ghost"} onClick={() => { setAns(n); if (n === p.layer) award(`osi:${q}`, 10, `OSI: ${p.item} di layer ${n}`); }}>L{n}</Button>)}</div>
        {ans !== null && <div className="mt-3"><Feedback ok={ans === p.layer}>{ans === p.layer ? `${p.item} berada di layer ${ans}.` : "Coba pilih layer lain."}</Feedback></div>}
        <Button variant="ghost" className="mt-3" onClick={() => { setQ((q + 1) % puzzles.length); setAns(null); }}>Soal berikutnya</Button>
      </Panel>
    </>
  );
}
