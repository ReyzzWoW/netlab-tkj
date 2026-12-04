"use client";
import { useState } from "react";
import { Button, Feedback, Meter, PageHeader, Panel, cx } from "@/components/ui";
import { questions, quizCategories, type Question } from "@/data/quiz";
import { shuffle } from "@/lib/random";
import { useStore } from "@/lib/store";

interface Session { id: string; list: Question[]; i: number; picks: number[]; done: boolean }

export default function QuizPage() {
  const { progress, saveQuiz, notify } = useStore();
  const [s, setS] = useState<Session | null>(null);
  const start = (id: string) => {
    const pool = id === "campur" ? questions : questions.filter((q) => q.category === id);
    setS({ id, list: shuffle(pool).slice(0, id === "campur" ? 10 : pool.length), i: 0, picks: [], done: false });
  };
  const header = <PageHeader title="Quiz Center" desc="Pilihan ganda dengan skor dan pembahasan. Skor terbaik disimpan." />;
  if (!s) {
    return (<>{header}<div className="grid gap-3 sm:grid-cols-2">{[...quizCategories, { id: "campur", name: "Ujian Campuran" }].map((c) => { const r = progress.quiz[c.id]; return <Panel key={c.id} title={c.name}><p className="mb-3 text-sm text-muted">{c.id === "campur" ? 10 : questions.filter((q) => q.category === c.id).length} soal · {r ? `terbaik ${r.best}, dicoba ${r.attempts}×` : "belum dicoba"}</p><Button onClick={() => start(c.id)}>Mulai kuis</Button></Panel>; })}</div></>);
  }
  const correct = s.list.filter((q, k) => s.picks[k] === q.answer).length;
  const score = Math.round((correct / s.list.length) * 100);
  if (s.done) {
    return (<>{header}
      <Panel title={`Skor kamu: ${score}`}><p className="mb-3">{correct} dari {s.list.length} benar.</p><div className="flex flex-wrap gap-2"><Button onClick={() => start(s.id)}>Ulangi kuis</Button><Button variant="ghost" onClick={() => setS(null)}>Pilih kategori lain</Button></div></Panel>
      <ol className="mt-4 space-y-3">{s.list.map((q, k) => <li key={q.id}><Panel><p className="mb-2 font-semibold">{k + 1}. {q.q}</p><Feedback ok={s.picks[k] === q.answer}>Jawabanmu: {q.options[s.picks[k]]}. Kunci: {q.options[q.answer]}. {q.why}</Feedback></Panel></li>)}</ol>
    </>);
  }
  const q = s.list[s.i];
  const pick: number | undefined = s.picks[s.i];
  const answered = pick !== undefined;
  const next = () => {
    if (s.i < s.list.length - 1) return setS({ ...s, i: s.i + 1 });
    setS({ ...s, done: true }); saveQuiz(s.id, score); notify(`Kuis selesai. Skor ${score}.`, "ok");
  };
  return (<>{header}
    <Panel title={`Soal ${s.i + 1} dari ${s.list.length}`} action={<Button variant="ghost" onClick={() => setS(null)}>Keluar</Button>}>
      <Meter label="Progres kuis" value={s.i + (answered ? 1 : 0)} max={s.list.length} />
      <p className="my-4 text-lg">{q.q}</p>
      <div className="grid gap-2">{q.options.map((o, n) => <button key={o} disabled={answered && n !== q.answer && n !== pick} onClick={() => { if (!answered) setS({ ...s, picks: [...s.picks, n] }); }} className={cx("rounded-md border p-3 text-left", answered && n === q.answer ? "border-ok bg-raised" : answered && n === pick ? "border-bad bg-raised" : "border-line hover:border-accent")}>{String.fromCharCode(65 + n)}. {o}</button>)}</div>
      {answered && <div className="mt-4 space-y-3"><Feedback ok={pick === q.answer}>{q.why}</Feedback><Button onClick={next}>{s.i < s.list.length - 1 ? "Soal berikutnya" : "Lihat hasil"}</Button></div>}
    </Panel>
  </>);
}
