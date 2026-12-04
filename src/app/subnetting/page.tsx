"use client";
import { useState } from "react";
import { Button, Feedback, Field, PageHeader, Panel, Select, Tabs } from "@/components/ui";
import { calcSubnet, intToIp, ipToInt, parsePrefix, toBinary, type Subnet } from "@/lib/ip";
import { useStore } from "@/lib/store";

function Calculator() {
  const { notify } = useStore();
  const [ip, setIp] = useState("192.168.1.70");
  const [mask, setMask] = useState("26");
  const [res, setRes] = useState<Subnet | null>(() => calcSubnet("192.168.1.70", 26));
  const [error, setError] = useState("");
  const [split, setSplit] = useState("28");
  function run() {
    const p = parsePrefix(mask);
    const r = p === null ? null : calcSubnet(ip, p);
    setRes(r); setError(r ? "" : "Periksa IP (contoh 10.0.0.5) dan mask (contoh 24 atau 255.255.255.0).");
    notify(r ? "Perhitungan selesai." : "Input tidak valid.", r ? "ok" : "bad");
  }
  const sp = res ? Math.max(res.prefix, Number(split)) : 0;
  const count = res ? 2 ** (sp - res.prefix) : 0;
  const base = res ? ipToInt(res.network)! : 0;
  return (
    <div className="space-y-4">
      <Panel>
        <form className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]" onSubmit={(e) => { e.preventDefault(); run(); }}>
          <Field label="IP address" value={ip} onChange={setIp} />
          <Field label="Prefix atau subnet mask" value={mask} onChange={setMask} />
          <Button type="submit">Hitung</Button>
        </form>
        {error && <div className="mt-3"><Feedback ok={false}>{error}</Feedback></div>}
      </Panel>
      {res && <>
        <Panel title="Hasil">
          <dl className="grid gap-x-6 sm:grid-cols-2">{([["Network ID", `${res.network}/${res.prefix}`], ["Broadcast", res.broadcast], ["Subnet mask", res.mask], ["Wildcard", res.wildcard], ["Host pertama", res.firstHost], ["Host terakhir", res.lastHost], ["Host usable", res.hosts.toLocaleString("id-ID")], ["Total alamat", res.total.toLocaleString("id-ID")], ["Kelas", res.ipClass], ["Jenis", res.scope]]).map(([k, v]) => <div key={k} className="flex justify-between gap-3 border-b border-line py-2"><dt className="text-muted">{k}</dt><dd className="text-right font-mono">{v}</dd></div>)}</dl>
          {res.prefix >= 31 && <p className="mt-2 text-sm text-warn">/31 dipakai untuk link point-to-point dan /32 untuk satu host.</p>}
        </Panel>
        <Panel title="Biner">
          <p className="mb-2 text-sm text-muted">Bit berwarna adalah bagian network.</p>
          {([["IP", res.ip], ["Mask", ipToInt(res.mask)!], ["Network", base]] as [string, number][]).map(([k, n]) => { const b = toBinary(n); const cut = res.prefix + Math.max(0, Math.floor((res.prefix - 1) / 8)); return <p key={k} className="overflow-x-auto whitespace-nowrap font-mono text-sm"><span className="inline-block w-20 text-muted">{k}</span><span className="text-accent">{b.slice(0, res.prefix ? cut : 0)}</span>{b.slice(res.prefix ? cut : 0)}</p>; })}
        </Panel>
        <Panel title="Pecah menjadi subnet">
          <div className="max-w-48"><Select label="Prefix baru" value={String(sp)} onChange={setSplit} options={Array.from({ length: 31 - Math.min(res.prefix, 30) }, (_, i) => Math.min(res.prefix, 30) + i).map((p) => ({ value: String(p), label: `/${p}` }))} /></div>
          <p className="my-2 text-sm text-muted">{count.toLocaleString("id-ID")} subnet{count > 32 ? ", menampilkan 32 pertama" : ""}.</p>
          <div className="overflow-x-auto"><table className="w-full text-left font-mono text-sm"><thead><tr className="text-muted"><th className="p-2">#</th><th className="p-2">Network</th><th className="p-2">Rentang host</th><th className="p-2">Broadcast</th></tr></thead><tbody>{Array.from({ length: Math.min(count, 32) }, (_, i) => { const s = calcSubnet(intToIp(base + i * 2 ** (32 - sp)), sp)!; return <tr key={i} className="border-t border-line"><td className="p-2">{i + 1}</td><td className="p-2">{s.network}</td><td className="whitespace-nowrap p-2">{s.firstHost} – {s.lastHost}</td><td className="p-2">{s.broadcast}</td></tr>; })}</tbody></table></div>
        </Panel>
      </>}
    </div>
  );
}

function newQuestion() {
  const prefix = 24 + Math.floor(Math.random() * 7);
  return calcSubnet(`192.168.${Math.floor(Math.random() * 255)}.${1 + Math.floor(Math.random() * 253)}`, prefix)!;
}

function Practice() {
  const { award, notify, progress } = useStore();
  const [q, setQ] = useState(newQuestion);
  const [net, setNet] = useState(""), [bc, setBc] = useState(""), [hosts, setHosts] = useState("");
  const [res, setRes] = useState<{ ok: boolean; text: string } | null>(null);
  const solved = Object.keys(progress.awards).filter((k) => k.startsWith("subnet:")).length;
  function check() {
    const ok = net.trim() === q.network && bc.trim() === q.broadcast && Number(hosts) === q.hosts;
    setRes({ ok, text: ok ? "Semua jawaban benar." : `Periksa lagi: ${[net.trim() !== q.network && "network ID", bc.trim() !== q.broadcast && "broadcast", Number(hosts) !== q.hosts && "jumlah host"].filter(Boolean).join(", ")}.` });
    if (ok) award(`subnet:${intToIp(q.ip)}/${q.prefix}`, 20, "Menjawab soal subnetting"); else notify("Jawaban belum tepat.", "bad");
  }
  return (
    <Panel title={`Soal: ${intToIp(q.ip)}/${q.prefix}`}>
      <form className="grid gap-3 sm:grid-cols-3" onSubmit={(e) => { e.preventDefault(); check(); }}>
        <Field label="Network ID" value={net} onChange={setNet} /><Field label="Broadcast" value={bc} onChange={setBc} /><Field label="Jumlah host usable" value={hosts} onChange={setHosts} />
        <div className="flex flex-wrap gap-2 sm:col-span-3">
          <Button type="submit">Periksa jawaban</Button>
          <Button variant="ghost" onClick={() => setRes({ ok: false, text: `Kunci: network ${q.network}, broadcast ${q.broadcast}, host ${q.hosts}. Ukuran blok ${q.total}.` })}>Lihat kunci</Button>
          <Button variant="ghost" onClick={() => { setQ(newQuestion()); setNet(""); setBc(""); setHosts(""); setRes(null); }}>Soal baru</Button>
        </div>
      </form>
      {res && <div className="mt-3"><Feedback ok={res.ok}>{res.text}</Feedback></div>}
      <p className="mt-3 text-sm text-muted">Soal terjawab benar: {solved}</p>
    </Panel>
  );
}

export default function SubnettingPage() {
  const [tab, setTab] = useState<"calc" | "latih">("calc");
  return (<><PageHeader title="Subnetting Lab" desc="Hitung network ID, broadcast, dan host, lalu uji dirimu." /><Tabs value={tab} onChange={setTab} items={[{ id: "calc", label: "Kalkulator" }, { id: "latih", label: "Latihan soal" }]} />{tab === "calc" ? <Calculator /> : <Practice />}</>);
}
