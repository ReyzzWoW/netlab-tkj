"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Meter, PageHeader, Panel, buttonClass } from "@/components/ui";
import { navGroups } from "@/components/layout/nav";
import { materials } from "@/data/materials";
import { challenges } from "@/data/challenges";
import { BADGES, countAwards, earned, levelName, levelOf, totalXp } from "@/lib/progress";
import { cliTasks } from "@/lib/cli";
import { useStore } from "@/lib/store";

export default function Dashboard() {
  const { progress } = useStore();
  const xp = totalXp(progress);
  const done = countAwards(progress, "materi:");
  const next = materials.find((m) => progress.awards[`materi:${m.slug}`] === undefined);
  const scores = Object.values(progress.quiz).map((q) => q.best);
  const stats = [
    ["Level", `${levelOf(xp)}`, levelName(levelOf(xp))],
    ["Total XP", `${xp}`, "poin pengalaman"],
    ["Rata-rata kuis", scores.length ? `${Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)}` : "–", scores.length ? "dari skor terbaik" : "belum ada kuis"],
    ["Badge", `${earned(progress).length}/${BADGES.length}`, "terkumpul"],
  ];
  const tracks: [string, number, number, string][] = [
    ["Materi", done, materials.length, "/materi"],
    ["Tugas CLI", countAwards(progress, "cli:"), cliTasks.cisco.length + cliTasks.mikrotik.length, "/cli"],
    ["Troubleshooting", countAwards(progress, "fix:"), challenges.length, "/troubleshooting"],
    ["Misi firewall", countAwards(progress, "firewall:"), 3, "/firewall"],
    ["Cable Simulator", countAwards(progress, "kabel:"), 2, "/kabel"],
  ];
  return (
    <>
      <PageHeader title="Dashboard" desc="Pantau progres belajar jaringanmu dan lanjutkan dari titik terakhir." />
      <Panel className="gridpaper mb-4">
        <p className="text-sm text-muted">{next ? (done ? "Lanjutkan belajar" : "Mulai dari sini") : "Semua materi selesai"}</p>
        <h2 className="mt-1 text-2xl font-bold">{next ? next.title : "Uji kemampuanmu di Quiz Center"}</h2>
        <p className="mb-4 text-muted">{next ? `${next.summary} Sekitar ${next.minutes} menit.` : "Pertahankan pemahaman dengan kuis dan flashcards."}</p>
        <Link className={buttonClass()} href={next ? `/materi/${next.slug}` : "/kuis"}>{next ? "Buka materi" : "Mulai kuis"}<ArrowRight size={16} /></Link>
      </Panel>
      <dl className="mb-4 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line lg:grid-cols-4">
        {stats.map(([k, v, s]) => <div key={k} className="bg-panel p-4"><dt className="text-sm text-muted">{k}</dt><dd className="font-mono text-2xl font-bold text-accent">{v}</dd><dd className="text-xs text-muted">{s}</dd></div>)}
      </dl>
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Progres belajar">
          <ul className="space-y-3">{tracks.map(([n, v, max, href]) => <li key={n}><Link href={href} className="mb-1 flex justify-between text-sm hover:text-accent"><span>{n}</span><span className="font-mono">{v}/{max}</span></Link><Meter label={n} value={v} max={max} /></li>)}</ul>
        </Panel>
        <Panel title="Aktivitas terakhir">
          {progress.activities.length === 0 ? <p className="text-muted">Belum ada aktivitas. Selesaikan materi atau lab pertama untuk mengisi daftar ini.</p> : (
            <ul className="divide-y divide-line text-sm">{progress.activities.slice(0, 6).map((a, i) => <li key={`${a.at}-${i}`} className="flex justify-between gap-3 py-2"><span>{a.text}</span><time className="shrink-0 text-muted">{new Date(a.at).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</time></li>)}</ul>
          )}
        </Panel>
      </div>
      <Panel title="Masuk ke lab" className="mt-4">
        <div className="grid grid-cols-2 gap-2 md:grid-cols-4">{navGroups[1].items.map(({ href, label, icon: Icon }) => <Link key={href} href={href} className="flex items-center gap-2 rounded-md border border-line p-3 text-sm hover:border-accent"><Icon size={18} className="shrink-0 text-accent" />{label}</Link>)}</div>
      </Panel>
    </>
  );
}
