"use client";
import { useRef, useState, type PointerEvent } from "react";
import { m } from "framer-motion";
import { Cable, Monitor, Network, Router, Server, Trash2 } from "lucide-react";
import { Button, Feedback, Field, Panel, Select, cx } from "@/components/ui";
import { HOST_KEY, connect, isHost, makeDevice, neighbors, ping, removeDevice, removeLink, type Device, type Iface, type Kind, type PingResult, type Topology } from "@/lib/network";
import { useStore } from "@/lib/store";

const icons = { pc: Monitor, server: Server, switch: Network, router: Router };
const names: Record<Kind, string> = { pc: "PC", server: "Server", switch: "Switch", router: "Router" };

interface Props { topology: Topology; onChange: (t: Topology) => void; onPing?: (r: PingResult, from: string, to: string) => void }

export function TopologyLab({ topology: t, onChange, onPing }: Props) {
  const { notify } = useStore();
  const [selected, setSelected] = useState<string | null>(null);
  const [wiring, setWiring] = useState(false);
  const [first, setFirst] = useState<string | null>(null);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [result, setResult] = useState<PingResult | null>(null);
  const [run, setRun] = useState(0);
  const board = useRef<HTMLDivElement>(null);
  const drag = useRef<string | null>(null);

  const dev = t.devices.find((d) => d.id === selected);
  const hosts = t.devices.filter(isHost);
  const source = hosts.find((h) => h.id === from) ?? hosts[0];
  const find = (id: string) => t.devices.find((d) => d.id === id);
  const change = (next: Topology) => { setResult(null); onChange(next); };
  const update = (id: string, p: Partial<Device>) => change({ ...t, devices: t.devices.map((d) => (d.id === id ? { ...d, ...p } : d)) });
  const setIface = (d: Device, key: string, p: Partial<Iface>) => update(d.id, { ifaces: { ...d.ifaces, [key]: { ...d.ifaces[key], ...p } } });

  function add(kind: Kind) {
    if (t.devices.length >= 14) return notify("Maksimal 14 perangkat agar tetap ringan.", "bad");
    let n = 1;
    while (t.devices.some((d) => d.name === `${names[kind]}-${n}`)) n++;
    const id = `${kind}-${Date.now().toString(36)}`;
    const slot = t.devices.length;
    change({ ...t, devices: [...t.devices, makeDevice(kind, id, `${names[kind]}-${n}`, 12 + (slot % 5) * 19, 18 + (Math.floor(slot / 5) % 3) * 31)] });
    setSelected(id);
    notify(`${names[kind]}-${n} ditambahkan.`);
  }

  function pick(id: string) {
    setSelected(id);
    if (!wiring) return;
    if (!first) return setFirst(id);
    if (first === id) return setFirst(null);
    const r = connect(t, first, id);
    if (r.error) notify(r.error, "bad"); else { change(r.topology); notify("Kabel terpasang.", "ok"); }
    setFirst(null);
  }

  function move(e: PointerEvent) {
    if (!drag.current || !board.current) return;
    const r = board.current.getBoundingClientRect();
    const clamp = (v: number) => Math.min(92, Math.max(8, v));
    const x = clamp(((e.clientX - r.left) / r.width) * 100), y = clamp(((e.clientY - r.top) / r.height) * 100);
    onChange({ ...t, devices: t.devices.map((d) => (d.id === drag.current ? { ...d, x, y } : d)) });
  }

  function send() {
    if (!source) return notify("Tambahkan PC terlebih dahulu.", "bad");
    if (!to.trim()) return notify("Isi alamat tujuan ping.", "bad");
    const r = ping(t, source.id, to);
    setResult(r); setRun((n) => n + 1);
    notify(r.ok ? "Ping sukses." : "Ping gagal.", r.ok ? "ok" : "bad");
    onPing?.(r, source.id, to.trim());
  }

  const points = (result?.path ?? []).map(find).filter((d): d is Device => !!d);

  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_20rem]">
      <div className="min-w-0 space-y-4">
        <div className="flex flex-wrap gap-2">
          {(Object.keys(names) as Kind[]).map((k) => <Button key={k} variant="ghost" onClick={() => add(k)}>+ {names[k]}</Button>)}
          <Button variant={wiring ? "primary" : "ghost"} aria-pressed={wiring} onClick={() => { setWiring(!wiring); setFirst(null); }}><Cable size={16} />{wiring ? "Selesai memasang" : "Pasang kabel"}</Button>
        </div>
        {wiring && <p role="status" className="text-sm text-accent">{first ? `Sekarang klik perangkat kedua untuk disambung ke ${find(first)?.name ?? ""}.` : "Klik perangkat pertama."}</p>}
        <div className="overflow-x-auto rounded-lg border border-line">
          <div ref={board} className="gridpaper relative h-96 min-w-[34rem] touch-none bg-panel" onPointerMove={move} onPointerUp={() => (drag.current = null)} onPointerLeave={() => (drag.current = null)}>
            <svg className="absolute inset-0 h-full w-full" aria-hidden>
              {t.links.map((l) => { const a = find(l.a), b = find(l.b); return a && b ? <line key={`${l.a}-${l.b}`} x1={`${a.x}%`} y1={`${a.y}%`} x2={`${b.x}%`} y2={`${b.y}%`} stroke="var(--accent)" strokeWidth={2} opacity={0.65} /> : null; })}
            </svg>
            {t.devices.map((d) => {
              const Icon = icons[d.kind];
              return (
                <button key={d.id} onClick={() => pick(d.id)} onPointerDown={() => { if (!wiring) drag.current = d.id; }}
                  style={{ left: `${d.x}%`, top: `${d.y}%` }}
                  className={cx("absolute flex w-24 -translate-x-1/2 -translate-y-1/2 select-none flex-col items-center rounded-md border-2 bg-raised p-1.5 text-xs", first === d.id ? "border-warn" : selected === d.id ? "border-accent" : "border-line")}>
                  <Icon size={22} className="text-accent" aria-hidden />
                  <span className="font-semibold">{d.name}</span>
                  {isHost(d) && <span className="font-mono text-[10px] text-muted">{d.ifaces[HOST_KEY].ip || "tanpa IP"}</span>}
                </button>
              );
            })}
            {points.length > 1 && <m.span key={run} className={cx("pointer-events-none absolute -ml-2 -mt-2 h-4 w-4 rounded-full", result?.ok ? "bg-ok" : "bg-bad")} initial={{ left: `${points[0].x}%`, top: `${points[0].y}%` }} animate={{ left: points.map((p) => `${p.x}%`), top: points.map((p) => `${p.y}%`) }} transition={{ duration: points.length * 0.45, ease: "linear" }} />}
            {t.devices.length === 0 && <p className="p-6 text-muted">Kanvas kosong. Tambahkan perangkat dari tombol di atas.</p>}
          </div>
        </div>
        <Panel title="Tes ping">
          <div className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
            <Select label="Dari" value={source?.id ?? ""} onChange={setFrom} options={hosts.map((h) => ({ value: h.id, label: h.name }))} />
            <Field label="Tujuan (IP atau domain)" value={to} onChange={setTo} placeholder="192.168.1.11" />
            <Button onClick={send}>Kirim ping</Button>
          </div>
          {result && <div className="mt-3 space-y-2"><Feedback ok={result.ok}>{result.message}</Feedback><ol className="list-decimal pl-5 font-mono text-xs text-muted">{result.log.map((l, i) => <li key={i}>{l}</li>)}</ol></div>}
        </Panel>
      </div>
      <Panel title={dev ? dev.name : "Konfigurasi"}>
        {!dev ? <p className="text-muted">Klik sebuah perangkat untuk mengatur IP, gateway, dan kabelnya.</p> : (
          <div className="space-y-3">
            {Object.entries(dev.ifaces).map(([key, i]) => (
              <fieldset key={`${dev.id}-${key}`} className="space-y-2 border-b border-line pb-3">
                <legend className="text-sm font-semibold">{dev.kind === "router" ? `Port ke ${find(key)?.name ?? key}` : "Interface LAN"}</legend>
                <Field label="IP address" value={i.ip} onChange={(v) => setIface(dev, key, { ip: v.trim() })} placeholder="192.168.1.10" />
                <Field label="Subnet mask" value={i.mask} onChange={(v) => setIface(dev, key, { mask: v.trim() })} />
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={i.up} onChange={(e) => setIface(dev, key, { up: e.target.checked })} />Interface aktif</label>
              </fieldset>
            ))}
            {isHost(dev) && <><Field label="Default gateway" value={dev.gateway} onChange={(v) => update(dev.id, { gateway: v.trim() })} /><Field label="DNS server" value={dev.dns} onChange={(v) => update(dev.id, { dns: v.trim() })} /></>}
            {dev.records && <p className="text-sm text-muted">Data DNS: {Object.entries(dev.records).map(([n, ip]) => `${n} → ${ip}`).join(", ")}</p>}
            {dev.kind === "switch" && <p className="text-sm text-muted">Switch layer 2 tidak memerlukan IP.</p>}
            {dev.kind === "router" && (
              <div className="space-y-2">
                <h3 className="text-sm font-semibold">Static route</h3>
                {dev.routes.map((r, n) => (
                  <fieldset key={n} className="space-y-2 rounded-md border border-line p-2">
                    {(["network", "mask", "via"] as const).map((f) => <Field key={f} label={f === "via" ? "Next hop" : f === "mask" ? "Mask" : "Network tujuan"} value={r[f]} onChange={(v) => update(dev.id, { routes: dev.routes.map((x, k) => (k === n ? { ...x, [f]: v.trim() } : x)) })} />)}
                    <Button variant="danger" onClick={() => update(dev.id, { routes: dev.routes.filter((_, k) => k !== n) })}>Hapus rute</Button>
                  </fieldset>
                ))}
                <Button variant="ghost" onClick={() => update(dev.id, { routes: [...dev.routes, { network: "", mask: "255.255.255.0", via: "" }] })}>+ Tambah rute</Button>
              </div>
            )}
            <div>
              <h3 className="text-sm font-semibold">Kabel</h3>
              {neighbors(t, dev.id).length === 0 && <p className="text-sm text-muted">Belum ada kabel.</p>}
              {neighbors(t, dev.id).map((n) => <div key={n} className="flex items-center justify-between gap-2 text-sm"><span>ke {find(n)?.name}</span><button className="p-1 text-bad underline" onClick={() => { change(removeLink(t, dev.id, n)); notify("Kabel dicabut."); }}>Cabut</button></div>)}
            </div>
            <Button variant="danger" onClick={() => { change(removeDevice(t, dev.id)); setSelected(null); setFirst(null); notify(`${dev.name} dihapus.`); }}><Trash2 size={15} />Hapus perangkat</Button>
          </div>
        )}
      </Panel>
    </div>
  );
}
