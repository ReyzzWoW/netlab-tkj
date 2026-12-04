"use client";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { CircleCheck, Circle } from "lucide-react";
import { Button, PageHeader, Panel, Tabs } from "@/components/ui";
import { cliTasks, initCli, prompt, runCommand, type CliState } from "@/lib/cli";
import { useStore } from "@/lib/store";

function Terminal({ vendor }: { vendor: CliState["vendor"] }) {
  const { award, notify, progress } = useStore();
  const [state, setState] = useState(() => initCli(vendor));
  const [lines, setLines] = useState<string[]>([`Simulator ${vendor === "cisco" ? "Cisco IOS" : "MikroTik RouterOS"}. Ketik ? untuk bantuan.`]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [pos, setPos] = useState(-1);
  const screen = useRef<HTMLDivElement>(null);
  const tasks = cliTasks[vendor];
  useEffect(() => { screen.current?.scrollTo(0, screen.current.scrollHeight); }, [lines]);

  function exec() {
    const r = runCommand(state, input);
    setState(r.state);
    setLines((l) => (r.clear ? [] : [...l, `${prompt(state)} ${input}`, ...r.output].slice(-200)));
    if (input.trim()) setHistory((h) => [input, ...h].slice(0, 30));
    setInput(""); setPos(-1);
    tasks.forEach((t, i) => { if (t.done(r.state)) award(`cli:${vendor}-${i}`, 25, `Tugas CLI: ${t.text}`); });
  }
  function keys(e: KeyboardEvent) {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    const n = Math.max(-1, Math.min(history.length - 1, pos + (e.key === "ArrowUp" ? 1 : -1)));
    setPos(n); setInput(n < 0 ? "" : history[n]);
  }
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_20rem]">
      <div className="min-w-0 rounded-lg border border-line bg-[#02070d] font-mono text-sm text-[#d7f5ff]">
        <div ref={screen} className="h-80 overflow-auto p-3" aria-live="polite">{lines.map((l, i) => <div key={i} className="whitespace-pre">{l || " "}</div>)}</div>
        <form className="flex flex-wrap items-center gap-2 border-t border-[#233a52] p-3" onSubmit={(e) => { e.preventDefault(); exec(); }}>
          <label htmlFor="cmd" className="text-[#22d3ee]">{prompt(state)}</label>
          <input id="cmd" className="min-w-32 flex-1 bg-transparent outline-none" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={keys} autoComplete="off" autoCapitalize="off" spellCheck={false} placeholder="ketik perintah" />
          <Button type="submit">Jalankan</Button>
        </form>
      </div>
      <Panel title="Tugas latihan">
        <ul className="space-y-3 text-sm">{tasks.map((t, i) => { const ok = t.done(state) || progress.awards[`cli:${vendor}-${i}`] !== undefined; return <li key={t.text} className="flex gap-2">{ok ? <CircleCheck size={18} className="mt-0.5 shrink-0 text-ok" aria-label="Selesai" /> : <Circle size={18} className="mt-0.5 shrink-0 text-muted" aria-label="Belum" />}<details><summary className="cursor-pointer">{t.text}</summary><code className="text-muted">{t.hint}</code></details></li>; })}</ul>
        <p className="mt-3 text-xs text-muted">Klik tugas untuk melihat petunjuk. Panah atas/bawah memanggil riwayat.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button variant="ghost" onClick={() => setInput("?")}>Isi perintah ?</Button>
          <Button variant="danger" onClick={() => { setState(initCli(vendor)); setLines(["Router direset."]); notify("Konfigurasi simulator direset."); }}>Reset router</Button>
        </div>
      </Panel>
    </div>
  );
}

export default function CliPage() {
  const [vendor, setVendor] = useState<CliState["vendor"]>("cisco");
  return (<><PageHeader title="CLI Simulator" desc="Latihan perintah dasar. Ini simulator dengan sebagian perintah, bukan router asli." /><Tabs value={vendor} onChange={setVendor} items={[{ id: "cisco", label: "Cisco" }, { id: "mikrotik", label: "MikroTik" }]} /><Terminal key={vendor} vendor={vendor} /></>);
}
