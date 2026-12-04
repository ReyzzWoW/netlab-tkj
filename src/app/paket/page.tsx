"use client";
import { useEffect, useState } from "react";
import { m } from "framer-motion";
import { Cloud, Monitor, Network, Router, Server } from "lucide-react";
import { Button, PageHeader, Panel, Tabs, cx } from "@/components/ui";
import { useStore } from "@/lib/store";

type Proto = "https" | "dns" | "icmp";
const info: Record<Proto, { app: string; l4: string }> = {
  https: { app: "HTTP GET / (dienkripsi TLS)", l4: "TCP 51514 → 443" },
  dns: { app: "Query A netlab.sch.id", l4: "UDP 53000 → 53" },
  icmp: { app: "Echo request", l4: "ICMP (tanpa port)" },
};
const nodes = [{ n: "PC", icon: Monitor }, { n: "Switch", icon: Network }, { n: "Router", icon: Router }, { n: "Internet", icon: Cloud }, { n: "Server", icon: Server }];
const steps = [
  { at: 0, title: "PC menyusun paket", text: "Data dibungkus berlapis. Tujuan beda jaringan, jadi MAC tujuan adalah MAC gateway.", frame: "PC → Router (LAN)", src: "192.168.1.10", ttl: 64 },
  { at: 1, title: "Switch meneruskan frame", text: "Switch hanya membaca MAC tujuan lalu mengirim ke port router. Isi IP tidak diubah.", frame: "PC → Router (LAN)", src: "192.168.1.10", ttl: 64 },
  { at: 2, title: "Router melakukan routing dan NAT", text: "Frame lama dibuang, TTL dikurangi, IP sumber diganti IP publik, lalu dibuat frame baru.", frame: "Router (WAN) → ISP", src: "203.0.113.5", ttl: 63 },
  { at: 3, title: "Melintasi internet", text: "Tiap router di jalur mengganti MAC dan mengurangi TTL. IP tujuan tetap sama.", frame: "ISP → Gateway server", src: "203.0.113.5", ttl: 60 },
  { at: 4, title: "Server menerima", text: "Server membuka bungkus dari layer bawah ke atas, lalu menyiapkan balasan.", frame: "Gateway server → Server", src: "203.0.113.5", ttl: 59 },
];

export default function PacketPage() {
  const { award, notify } = useStore();
  const [proto, setProto] = useState<Proto>("https");
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const s = steps[i];
  const go = (n: number) => { setI(n); if (n === steps.length - 1) award(`paket:${proto}`, 20, `Mengikuti perjalanan paket ${proto.toUpperCase()}`); };
  useEffect(() => {
    if (!playing) return;
    if (i >= steps.length - 1) { setPlaying(false); return; }
    const t = window.setTimeout(() => go(i + 1), 2000);
    return () => window.clearTimeout(t);
  });
  const layers = [["L7 Data", info[proto].app], ["L4 Transport", info[proto].l4], ["L3 IP", `${s.src} → 198.51.100.20 · TTL ${s.ttl}`], ["L2 Frame (MAC)", s.frame], ["L1 Bit", "Sinyal pada kabel, fiber, atau radio"]];
  return (
    <>
      <PageHeader title="Packet Journey" desc="Ikuti satu paket dari PC sampai server dan lihat apa yang berubah di tiap titik." />
      <Tabs value={proto} onChange={(p) => { setProto(p); setI(0); setPlaying(false); }} items={[{ id: "https", label: "HTTPS" }, { id: "dns", label: "DNS" }, { id: "icmp", label: "Ping" }]} />
      <Panel className="gridpaper">
        <div className="relative">
          <ol className="grid grid-cols-5 gap-1">{nodes.map(({ n, icon: Icon }, k) => <li key={n}><button onClick={() => { setPlaying(false); go(k); }} className={cx("flex w-full flex-col items-center rounded-md border bg-raised py-3 text-[11px] sm:text-sm", s.at === k ? "border-accent" : "border-line")}><Icon className="text-accent" aria-hidden />{n}</button></li>)}</ol>
          <div className="relative mt-3 h-6"><div className="absolute inset-x-[10%] top-3 h-0.5 bg-line" /><m.div className="absolute top-0 -ml-5 h-6 w-10 rounded bg-accent text-center font-mono text-xs leading-6 text-onaccent" animate={{ left: `${10 + s.at * 20}%` }} initial={false} transition={{ duration: 0.7 }}>PKT</m.div></div>
        </div>
      </Panel>
      <div className="my-4 flex flex-wrap items-center gap-2">
        <Button onClick={() => { if (i === steps.length - 1) setI(0); setPlaying(!playing); }}>{playing ? "Jeda" : "Putar otomatis"}</Button>
        <Button variant="ghost" disabled={i === 0} onClick={() => { setPlaying(false); go(i - 1); }}>Sebelumnya</Button>
        <Button variant="ghost" disabled={i === steps.length - 1} onClick={() => { setPlaying(false); go(i + 1); }}>Berikutnya</Button>
        <Button variant="ghost" onClick={() => { setPlaying(false); setI(0); notify("Perjalanan diulang."); }}>Ulangi</Button>
        <span className="text-sm text-muted">Langkah {i + 1} dari {steps.length}</span>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Panel title={s.title}><p>{s.text}</p></Panel>
        <Panel title="Isi paket saat ini"><ul className="space-y-1">{layers.map(([k, v], n) => <li key={k} className="rounded border border-line bg-raised p-2 text-sm" style={{ marginLeft: n * 6 }}><span className="block text-xs text-accent">{k}</span><span className="font-mono">{v}</span></li>)}</ul></Panel>
      </div>
    </>
  );
}
