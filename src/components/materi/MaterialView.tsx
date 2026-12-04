"use client";
import Link from "next/link";
import { useState } from "react";
import { Button, Feedback, PageHeader, Panel, buttonClass } from "@/components/ui";
import { materials } from "@/data/materials";
import { useStore } from "@/lib/store";
import { Illustration } from "./Illustration";

export function MaterialView({ slug }: { slug: string }) {
  const { progress, award, notify } = useStore();
  const [pick, setPick] = useState<number | null>(null);
  const i = materials.findIndex((x) => x.slug === slug);
  const mat = materials[i];
  if (!mat) return <p>Materi tidak ditemukan.</p>;
  const next = materials[i + 1];
  const done = progress.awards[`materi:${slug}`] !== undefined;
  const copy = (code: string) => navigator.clipboard?.writeText(code).then(() => notify("Contoh disalin.", "ok"), () => notify("Gagal menyalin.", "bad")) ?? notify("Browser tidak mendukung salin otomatis.", "bad");
  return (
    <article className="max-w-3xl space-y-4">
      <Link href="/materi" className="text-sm text-accent underline">← Semua materi</Link>
      <PageHeader title={mat.title} desc={mat.summary} />
      <Illustration kind={mat.slug} />
      {mat.sections.map((s) => (
        <Panel key={s.title} title={s.title}>
          <p>{s.text}</p>
          {s.points && <ul className="mt-2 list-disc space-y-1 pl-5">{s.points.map((p) => <li key={p}>{p}</li>)}</ul>}
          {s.example && <div className="mt-3 rounded-md border border-line bg-bg p-3"><div className="mb-2 flex justify-between gap-2 text-sm text-muted"><span>{s.example.label}</span><button className="text-accent underline" onClick={() => copy(s.example!.code)}>Salin</button></div><pre className="overflow-x-auto font-mono text-sm">{s.example.code}</pre></div>}
        </Panel>
      ))}
      <Panel title="Cek pemahaman">
        <p className="mb-3">{mat.check.q}</p>
        <div className="grid gap-2">{mat.check.options.map((o, n) => <Button key={o} variant={pick === n ? "primary" : "ghost"} className="justify-start" onClick={() => { setPick(n); if (n === mat.check.answer) award(`materi:${slug}`, 50, `Menyelesaikan materi ${mat.title}`); }}>{o}</Button>)}</div>
        {pick !== null && <div className="mt-3"><Feedback ok={pick === mat.check.answer}>{pick === mat.check.answer ? mat.check.why : "Baca lagi materinya lalu pilih jawaban lain."}</Feedback></div>}
        {done && <p className="mt-3 text-sm text-ok">Materi ini sudah ditandai selesai.</p>}
      </Panel>
      <div className="flex flex-wrap gap-2">
        <Link href={mat.practice.href} className={buttonClass()}>{mat.practice.label}</Link>
        {next && <Link href={`/materi/${next.slug}`} className={buttonClass("ghost")}>Berikutnya: {next.title}</Link>}
      </div>
    </article>
  );
}
