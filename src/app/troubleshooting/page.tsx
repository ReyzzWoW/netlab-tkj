"use client";
import { useState } from "react";
import { TopologyLab } from "@/components/network/TopologyLab";
import { Button, Feedback, PageHeader, Panel, cx } from "@/components/ui";
import { challenges, type Challenge } from "@/data/challenges";
import { ping, type Topology } from "@/lib/network";
import { useStore } from "@/lib/store";

function Case({ c }: { c: Challenge }) {
  const { award, notify } = useStore();
  const [topo, setTopo] = useState<Topology>(c.build);
  const [version, setVersion] = useState(0);
  const [hint, setHint] = useState(0);
  const [verdict, setVerdict] = useState<{ ok: boolean; text: string } | null>(null);
  const name = (id: string) => topo.devices.find((d) => d.id === id)?.name ?? id;
  function verify() {
    const missing = c.build().devices.some((d) => !topo.devices.some((x) => x.id === d.id));
    if (missing) { setVerdict({ ok: false, text: "Ada perangkat asli yang dihapus. Tekan Ulangi kasus." }); return; }
    for (const test of c.tests) {
      const r = ping(topo, test.from, test.to);
      if (!r.ok) { setVerdict({ ok: false, text: `${name(test.from)} → ${test.to}: ${r.message}` }); notify("Masalah belum teratasi.", "bad"); return; }
    }
    setVerdict({ ok: true, text: c.explain });
    notify("Kasus terpecahkan!", "ok");
    award(`fix:${c.id}`, 60, `Memecahkan kasus: ${c.title}`);
  }
  return (
    <div className="space-y-4">
      <Panel title={c.title}>
        <p>{c.story}</p>
        <p className="mt-1 text-sm text-muted">Target: {c.tests.map((t) => `${name(t.from)} berhasil ping ${t.to}`).join("; ")}.</p>
        {c.hints.slice(0, hint).map((h) => <p key={h} className="mt-2 text-sm text-warn">Petunjuk: {h}</p>)}
        <div className="mt-3 flex flex-wrap gap-2">
          <Button onClick={verify}>Periksa solusi</Button>
          <Button variant="ghost" disabled={hint >= c.hints.length} onClick={() => setHint(hint + 1)}>Petunjuk</Button>
          <Button variant="ghost" onClick={() => { setTopo(c.build()); setVersion(version + 1); setVerdict(null); notify("Kasus diulang."); }}>Ulangi kasus</Button>
        </div>
        {verdict && <div className="mt-3"><Feedback ok={verdict.ok}>{verdict.text}</Feedback></div>}
      </Panel>
      <TopologyLab key={version} topology={topo} onChange={(t) => { setTopo(t); setVerdict(null); }} />
    </div>
  );
}

export default function TroubleshootingPage() {
  const { progress } = useStore();
  const [id, setId] = useState(challenges[0].id);
  return (
    <>
      <PageHeader title="Troubleshooting Lab" desc="Setiap kasus punya gangguan nyata di topologi. Temukan, perbaiki, lalu periksa." />
      <div className="mb-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {challenges.map((c) => <button key={c.id} aria-pressed={id === c.id} onClick={() => setId(c.id)} className={cx("rounded-md border bg-panel p-3 text-left", id === c.id ? "border-accent" : "border-line")}><strong className="block text-sm">{c.title}</strong><span className="text-xs text-muted">{c.level}</span>{progress.awards[`fix:${c.id}`] !== undefined && <span className="ml-2 text-xs text-ok">Selesai</span>}</button>)}
      </div>
      <Case key={id} c={challenges.find((c) => c.id === id)!} />
    </>
  );
}
