import { calcSubnet, ipToInt, parsePrefix, sameSubnet } from "./ip";

export type Kind = "pc" | "server" | "switch" | "router";
export interface Iface { ip: string; mask: string; up: boolean }
export interface Route { network: string; mask: string; via: string }
export interface Device {
  id: string; kind: Kind; name: string; x: number; y: number;
  /** PC/server: satu interface. Router: satu per kabel, kuncinya id perangkat lawan. */
  ifaces: Record<string, Iface>;
  gateway: string; dns: string; routes: Route[];
  records?: Record<string, string>;
}
export interface Link { a: string; b: string }
export interface Topology { devices: Device[]; links: Link[] }
export interface PingResult { ok: boolean; message: string; path: string[]; log: string[] }

export const HOST_KEY = "eth0";
export const isHost = (d: Device) => d.kind === "pc" || d.kind === "server";
export const blankIface = (): Iface => ({ ip: "", mask: "255.255.255.0", up: true });

export function makeDevice(kind: Kind, id: string, name: string, x: number, y: number): Device {
  return {
    id, kind, name, x, y, gateway: "", dns: "", routes: [],
    ifaces: kind === "pc" || kind === "server" ? { [HOST_KEY]: blankIface() } : {},
  };
}

export function neighbors(t: Topology, id: string): string[] {
  return t.links.flatMap((l) => (l.a === id ? [l.b] : l.b === id ? [l.a] : []));
}

export function connect(t: Topology, a: string, b: string): { topology: Topology; error?: string } {
  const da = t.devices.find((d) => d.id === a), db = t.devices.find((d) => d.id === b);
  if (!da || !db || a === b) return { topology: t, error: "Pilih dua perangkat yang berbeda." };
  if (neighbors(t, a).includes(b)) return { topology: t, error: "Kedua perangkat sudah terhubung." };
  for (const d of [da, db])
    if (isHost(d) && neighbors(t, d.id).length > 0)
      return { topology: t, error: `${d.name} hanya punya satu port LAN dan sudah terpakai.` };
  const devices = t.devices.map((d) => {
    const other = d.id === a ? b : d.id === b ? a : null;
    if (!other || d.kind !== "router" || d.ifaces[other]) return d;
    return { ...d, ifaces: { ...d.ifaces, [other]: blankIface() } };
  });
  return { topology: { devices, links: [...t.links, { a, b }] } };
}

export function removeLink(t: Topology, a: string, b: string): Topology {
  return {
    links: t.links.filter((l) => !((l.a === a && l.b === b) || (l.a === b && l.b === a))),
    devices: t.devices.map((d) => {
      if (d.kind !== "router" || (d.id !== a && d.id !== b)) return d;
      const ifaces = { ...d.ifaces };
      delete ifaces[d.id === a ? b : a];
      return { ...d, ifaces };
    }),
  };
}

export function removeDevice(t: Topology, id: string): Topology {
  const next = neighbors(t, id).reduce((acc, other) => removeLink(acc, id, other), t);
  return { ...next, devices: next.devices.filter((d) => d.id !== id) };
}

interface Endpoint { device: Device; iface: Iface; path: string[] }

/** Semua interface ber-IP yang berada di broadcast domain yang sama (menembus switch). */
function segment(t: Topology, from: string, firstHop?: string): Endpoint[] {
  const found: Endpoint[] = [];
  const seen = new Set<string>([from]);
  const queue = (firstHop ? [firstHop] : neighbors(t, from)).map((id) => ({ id, prev: from, path: [from, id] }));
  while (queue.length) {
    const cur = queue.shift()!;
    if (seen.has(cur.id)) continue;
    seen.add(cur.id);
    const d = t.devices.find((x) => x.id === cur.id);
    if (!d) continue;
    if (d.kind === "switch") {
      for (const n of neighbors(t, d.id)) queue.push({ id: n, prev: d.id, path: [...cur.path, n] });
      continue;
    }
    const iface = d.ifaces[d.kind === "router" ? cur.prev : HOST_KEY];
    if (iface && iface.up) found.push({ device: d, iface, path: cur.path });
  }
  return found;
}

export function findDuplicateIp(t: Topology): string | null {
  const seen = new Set<string>();
  for (const d of t.devices)
    for (const i of Object.values(d.ifaces)) {
      if (!i.ip) continue;
      if (seen.has(i.ip)) return i.ip;
      seen.add(i.ip);
    }
  return null;
}

function validHost(ip: string, mask: string): string | null {
  const p = parsePrefix(mask);
  if (ipToInt(ip) === null) return `IP "${ip || "(kosong)"}" tidak valid.`;
  if (p === null) return `Subnet mask "${mask}" tidak valid.`;
  const s = calcSubnet(ip, p)!;
  if (p < 31 && (ip === s.network || ip === s.broadcast)) return `${ip} adalah alamat network/broadcast pada /${p}.`;
  return null;
}

/** Mengirim satu arah dari perangkat sumber menuju IP tujuan. */
function forward(t: Topology, src: Device, dstIp: string): PingResult {
  const log: string[] = [];
  const path: string[] = [src.id];
  const fail = (message: string): PingResult => ({ ok: false, message, path, log: [...log, message] });
  let current = src;
  for (let ttl = 0; ttl < 8; ttl++) {
    const own = Object.entries(current.ifaces).filter(([, i]) => i.up && i.ip);
    if (own.some(([, i]) => i.ip === dstIp)) return { ok: true, message: "Sampai di tujuan", path, log };
    const direct = own.find(([, i]) => {
      const p = parsePrefix(i.mask);
      return p !== null && sameSubnet(i.ip, dstIp, p);
    });
    let nextIp = dstIp;
    let out = direct;
    if (!direct) {
      if (isHost(current)) {
        if (!current.gateway) return fail(`${current.name}: tujuan beda jaringan, tetapi gateway belum diisi.`);
        nextIp = current.gateway;
      } else {
        const route = current.routes.find((r) => {
          const p = parsePrefix(r.mask);
          return p !== null && sameSubnet(r.network, dstIp, p);
        });
        if (!route) return fail(`${current.name}: tidak ada rute menuju ${dstIp}.`);
        nextIp = route.via;
      }
      out = own.find(([, i]) => {
        const p = parsePrefix(i.mask);
        return p !== null && sameSubnet(i.ip, nextIp, p);
      });
      if (!out) return fail(`${current.name}: next hop ${nextIp} tidak satu subnet dengan interface mana pun.`);
    }
    const peers = segment(t, current.id, current.kind === "router" ? out![0] : undefined);
    const hop = peers.find((e) => e.iface.ip === nextIp);
    if (!hop) return fail(`${current.name}: ARP gagal, ${nextIp} tidak ditemukan. Periksa kabel, IP, dan status interface.`);
    log.push(`${current.name} → ${hop.device.name} (next hop ${nextIp})`);
    path.push(...hop.path.slice(1));
    if (hop.iface.ip === dstIp) return { ok: true, message: "Sampai di tujuan", path, log };
    if (hop.device.kind !== "router") return fail(`${hop.device.name} bukan router, paket tidak diteruskan.`);
    current = hop.device;
  }
  return fail("TTL habis: kemungkinan terjadi routing loop.");
}

export function ping(t: Topology, srcId: string, target: string): PingResult {
  const src = t.devices.find((d) => d.id === srcId);
  const fail = (message: string): PingResult => ({ ok: false, message, path: [], log: [message] });
  if (!src || !isHost(src)) return fail("Sumber ping harus PC atau server.");
  const iface = src.ifaces[HOST_KEY];
  const invalid = validHost(iface.ip, iface.mask);
  if (invalid) return fail(`${src.name}: ${invalid}`);
  if (!iface.up) return fail(`${src.name}: interface dalam keadaan mati.`);
  const dup = findDuplicateIp(t);
  if (dup) return fail(`Konflik IP: ${dup} dipakai lebih dari satu interface.`);
  let dstIp = target.trim();
  const preLog: string[] = [];
  if (ipToInt(dstIp) === null) {
    if (!/[a-z]/i.test(dstIp)) return fail("Tujuan harus berupa alamat IP atau nama domain.");
    if (!src.dns) return fail(`${src.name}: DNS server belum diisi, nama "${dstIp}" tidak bisa diterjemahkan.`);
    const q = ping(t, srcId, src.dns);
    if (!q.ok) return fail(`DNS server ${src.dns} tidak terjangkau. ${q.message}`);
    const server = t.devices.find((d) => d.records && d.ifaces[HOST_KEY]?.ip === src.dns);
    if (!server) return fail(`${src.dns} bukan DNS server.`);
    const answer = server.records![dstIp.toLowerCase()];
    if (!answer) return fail(`DNS: nama "${dstIp}" tidak ditemukan.`);
    preLog.push(`DNS: ${dstIp} = ${answer}`);
    dstIp = answer;
  }
  const go = forward(t, src, dstIp);
  if (!go.ok) return { ...go, log: [...preLog, ...go.log] };
  const dst = t.devices.find((d) => Object.values(d.ifaces).some((i) => i.ip === dstIp))!;
  const targetIface = Object.values(dst.ifaces).find((i) => i.ip === dstIp)!;
  const bad = validHost(targetIface.ip, targetIface.mask);
  if (bad) return fail(`${dst.name}: ${bad}`);
  const back = dst.id === src.id ? go : forward(t, dst, iface.ip);
  if (!back.ok) return { ok: false, message: `Request timed out. Balasan gagal: ${back.message}`, path: go.path, log: [...preLog, ...go.log, "Jalur balik:", ...back.log] };
  return { ok: true, message: `Balasan dari ${dstIp}: sukses`, path: go.path, log: [...preLog, ...go.log, `Balasan dari ${dstIp} diterima.`] };
}
