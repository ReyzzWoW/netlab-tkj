"use client";
import { useState } from "react";
import { Award, Lock } from "lucide-react";
import { Button, Meter, PageHeader, Panel, cx } from "@/components/ui";
import { BADGES, XP_PER_LEVEL, levelName, levelOf, totalXp } from "@/lib/progress";
import { useStore } from "@/lib/store";

export default function AchievementPage() {
  const { progress, reset } = useStore();
  const [confirm, setConfirm] = useState(false);
  const xp = totalXp(progress), lv = levelOf(xp);
  return (
    <>
      <PageHeader title="Achievement" desc="XP didapat sekali untuk tiap tantangan. Nilai kuis dihitung dari skor terbaik." />
      <Panel title={`Level ${lv}: ${levelName(lv)}`} className="mb-4">
        <p className="mb-2"><span className="font-mono text-accent">{xp} XP</span> · {XP_PER_LEVEL - (xp % XP_PER_LEVEL)} XP lagi ke level {lv + 1}</p>
        <Meter label="Progres level" value={xp % XP_PER_LEVEL} max={XP_PER_LEVEL} />
      </Panel>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {BADGES.map((b) => { const v = Math.min(b.value(progress), b.goal), got = v >= b.goal; return (
          <div key={b.id} className={cx("rounded-lg border bg-panel p-4", got ? "border-accent" : "border-line")}>
            <div className="flex items-center gap-3">{got ? <Award className="text-accent" /> : <Lock className="text-muted" />}<div><h2 className="font-bold">{b.name}</h2><p className="text-sm text-muted">{b.desc}</p></div></div>
            <div className="mt-3"><Meter label={b.name} value={v} max={b.goal} /><p className="mt-1 text-xs text-muted">{got ? "Terbuka" : `${v}/${b.goal}`}</p></div>
          </div>); })}
      </div>
      <Panel title="Reset progres" className="mt-4">
        <p className="mb-3 text-sm text-muted">Menghapus XP, badge, skor kuis, dan flashcard di browser ini.</p>
        {confirm ? <div className="flex flex-wrap gap-2"><Button variant="danger" onClick={() => { reset(); setConfirm(false); }}>Ya, hapus semua</Button><Button variant="ghost" onClick={() => setConfirm(false)}>Batal</Button></div> : <Button variant="danger" onClick={() => setConfirm(true)}>Reset progres</Button>}
      </Panel>
    </>
  );
}
