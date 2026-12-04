"use client";
import { useState } from "react";
import { m } from "framer-motion";
import { Button, Meter, PageHeader, Select } from "@/components/ui";
import { cards } from "@/data/cards";
import { shuffle } from "@/lib/random";
import { useStore } from "@/lib/store";

const groups = ["Semua", "Belum hafal", ...Array.from(new Set(cards.map((c) => c.group)))];

export default function FlashcardsPage() {
  const { progress, setCard, notify } = useStore();
  const [group, setGroup] = useState("Semua");
  const [order, setOrder] = useState(() => cards.map((c) => c.id));
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const list = order.map((id) => cards.find((c) => c.id === id)!).filter((c) => group === "Semua" || (group === "Belum hafal" ? !progress.cards[c.id] : c.group === group));
  const index = list.length ? i % list.length : 0;
  const card = list[index];
  const known = cards.filter((c) => progress.cards[c.id]).length;
  const go = (n: number) => { setI((n + list.length) % list.length); setFlip(false); };
  function mark(v: boolean) {
    setCard(card.id, v);
    notify(v ? "Ditandai hafal." : "Masuk daftar belum hafal.", v ? "ok" : "info");
    // Pada filter "Belum hafal", kartu yang dihafal keluar dari daftar sehingga indeks tidak perlu maju.
    if (group === "Belum hafal" && v) setFlip(false); else go(index + 1);
  }
  return (
    <>
      <PageHeader title="Flashcards" desc="Baca istilahnya, tebak artinya, lalu balik kartu." />
      <div className="mx-auto max-w-xl space-y-4">
        <Select label="Kelompok kartu" value={group} onChange={(g) => { setGroup(g); setI(0); setFlip(false); }} options={groups.map((g) => ({ value: g, label: g }))} />
        <div><p className="mb-1 text-sm text-muted">Hafal {known} dari {cards.length}</p><Meter label="Kartu hafal" value={known} max={cards.length} /></div>
        {!card ? <p className="rounded-lg border border-line bg-panel p-8 text-center">Semua kartu sudah hafal. Pilih kelompok lain untuk mengulang.</p> : <>
          <m.button key={`${card.id}-${flip}`} initial={{ rotateX: 70, opacity: 0.3 }} animate={{ rotateX: 0, opacity: 1 }} transition={{ duration: 0.2 }} onClick={() => setFlip(!flip)} className="gridpaper flex min-h-60 w-full flex-col items-center justify-center rounded-xl border-2 border-accent bg-panel p-6 text-center">
            <span className="mb-2 text-sm text-muted">{card.group} · {index + 1}/{list.length}{progress.cards[card.id] ? " · hafal" : ""}</span>
            <span className={flip ? "text-xl" : "text-3xl font-bold"}>{flip ? card.meaning : card.term}</span>
            <span className="mt-4 text-sm text-accent">{flip ? "Klik untuk melihat istilah" : "Klik untuk membalik"}</span>
          </m.button>
          <div className="grid grid-cols-2 gap-2"><Button onClick={() => mark(true)}>Sudah hafal</Button><Button variant="ghost" onClick={() => mark(false)}>Belum hafal</Button><Button variant="ghost" onClick={() => go(index - 1)}>Sebelumnya</Button><Button variant="ghost" onClick={() => go(index + 1)}>Berikutnya</Button></div>
        </>}
        <Button variant="ghost" className="w-full" onClick={() => { setOrder(shuffle(order)); setI(0); setFlip(false); notify("Kartu diacak."); }}>Acak urutan</Button>
      </div>
    </>
  );
}
