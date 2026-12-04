"use client";
import { useState } from "react";
import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import { Button, Feedback, Field, PageHeader, Panel, Select, cx } from "@/components/ui";
import { missions, packets } from "@/data/firewall";
import { evaluate, validSource, type Action, type Proto, type Rule } from "@/lib/firewall";
import { useStore } from "@/lib/store";

const actions = [{ value: "allow", label: "Allow" }, { value: "block", label: "Block" }];

export default function FirewallPage() {
  const { award, notify, progress } = useStore();
  const [rules, setRules] = useState<Rule[]>([]);
  const [policy, setPolicy] = useState<Action>("allow");
  const [action, setAction] = useState<Action>("allow");
  const [proto, setProto] = useState<Proto>("tcp");
  const [source, setSource] = useState("any");
  const [port, setPort] = useState("443");
  const [tested, setTested] = useState<number | null>(null);
  const [mid, setMid] = useState(missions[0].id);
  const [verdict, setVerdict] = useState<{ ok: boolean; text: string } | null>(null);
  const mission = missions.find((x) => x.id === mid)!;
  const edit = (r: Rule[]) => { setRules(r); setVerdict(null); };

  function add() {
    const s = source.trim() || "any", p = proto === "icmp" ? "any" : port.trim() || "any";
    if (!validSource(s)) return notify("Sumber harus 'any', IP, atau IP/prefix.", "bad");
    if (p !== "any" && !(/^\d+$/.test(p) && +p >= 1 && +p <= 65535)) return notify("Port harus 1–65535 atau 'any'.", "bad");
    if (rules.length >= 20) return notify("Maksimal 20 aturan.", "bad");
    edit([...rules, { id: `${Date.now()}-${rules.length}`, action, proto, source: s, port: p }]);
    notify("Aturan ditambahkan.", "ok");
  }
  function move(i: number, d: number) { const r = [...rules]; [r[i], r[i + d]] = [r[i + d], r[i]]; edit(r); notify("Urutan diubah."); }
  function check() {
    const wrong = mission.expect.filter(([k, want]) => evaluate(rules, packets[k], policy).action !== want);
    const ok = wrong.length === 0;
    setVerdict({ ok, text: ok ? "Semua paket diperlakukan sesuai target." : wrong.map(([k, w]) => `"${packets[k].label}" seharusnya ${w}`).join("; ") });
    if (ok) award(`firewall:${mid}`, 50, `Misi firewall: ${mission.title}`); else notify("Misi belum lulus.", "bad");
  }
  const t = tested === null ? null : evaluate(rules, packets[tested], policy);
  return (
    <>
      <PageHeader title="Firewall Simulator" desc="Buat aturan allow/block. Aturan dibaca dari atas, yang pertama cocok dipakai." />
      <Panel title="Misi" className="mb-4">
        <div className="mb-2 flex flex-wrap gap-2">{missions.map((x) => <Button key={x.id} variant={x.id === mid ? "primary" : "ghost"} onClick={() => { setMid(x.id); setVerdict(null); }}>{x.title}{progress.awards[`firewall:${x.id}`] !== undefined ? " ✓" : ""}</Button>)}</div>
        <p className="mb-3">{mission.goal}</p><Button onClick={check}>Periksa misi</Button>
        {verdict && <div className="mt-3"><Feedback ok={verdict.ok}>{verdict.text}</Feedback></div>}
      </Panel>
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Aturan">
          <form className="grid grid-cols-2 items-end gap-2" onSubmit={(e) => { e.preventDefault(); add(); }}>
            <Select label="Aksi" value={action} onChange={(v) => setAction(v as Action)} options={actions} />
            <Select label="Protokol" value={proto} onChange={(v) => setProto(v as Proto)} options={["any", "tcp", "udp", "icmp"].map((v) => ({ value: v, label: v.toUpperCase() }))} />
            <Field label="Sumber" value={source} onChange={setSource} placeholder="any / 192.168.99.0/24" />
            <Field label="Port tujuan" value={proto === "icmp" ? "any" : port} onChange={setPort} />
            <Button type="submit" className="col-span-2">Tambah aturan</Button>
          </form>
          <ol className="mt-4 space-y-2">{rules.map((r, i) => <li key={r.id} className={cx("flex items-center gap-2 rounded-md border p-2 text-sm", t?.index === i ? "border-accent" : "border-line")}><span className="font-mono">{i + 1}</span><strong className={r.action === "allow" ? "text-ok" : "text-bad"}>{r.action}</strong><span className="min-w-0 flex-1 break-words font-mono">{r.proto} {r.source} :{r.port}</span>
            <button className="p-1" aria-label="Naikkan" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp size={16} /></button><button className="p-1" aria-label="Turunkan" disabled={i === rules.length - 1} onClick={() => move(i, 1)}><ArrowDown size={16} /></button><button className="p-1 text-bad" aria-label="Hapus aturan" onClick={() => { edit(rules.filter((x) => x.id !== r.id)); notify("Aturan dihapus."); }}><Trash2 size={16} /></button></li>)}</ol>
          {rules.length === 0 && <p className="mt-3 text-sm text-muted">Belum ada aturan; semua paket mengikuti kebijakan default.</p>}
          <div className="mt-3"><Select label="Kebijakan default (jika tidak ada yang cocok)" value={policy} onChange={(v) => { setPolicy(v as Action); setVerdict(null); }} options={actions} /></div>
          <Button variant="danger" className="mt-3" onClick={() => { edit([]); setPolicy("allow"); setTested(null); notify("Firewall direset."); }}>Reset</Button>
        </Panel>
        <Panel title="Uji paket">
          <ul className="space-y-2">{packets.map((p, k) => <li key={p.label} className="flex items-center justify-between gap-2 rounded-md border border-line p-2 text-sm"><span>{p.label}<span className="block font-mono text-xs text-muted">{p.source} · {p.proto} · {p.port}</span></span><Button variant="ghost" onClick={() => setTested(k)}>Kirim</Button></li>)}</ul>
          {t && tested !== null && <p role="status" className={cx("mt-3 rounded-md bg-raised p-3 font-semibold", t.action === "allow" ? "text-ok" : "text-bad")}>{packets[tested].label}: {t.action === "allow" ? "DIIZINKAN" : "DIBLOKIR"} oleh {t.index < 0 ? "kebijakan default" : `aturan #${t.index + 1}`}.</p>}
        </Panel>
      </div>
    </>
  );
}
