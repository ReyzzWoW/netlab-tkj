import { HOST_KEY, connect, makeDevice, type Device, type Kind, type Topology } from "@/lib/network";

function host(kind: Kind, id: string, name: string, x: number, y: number, ip: string, gateway: string, extra: Partial<Device> = {}): Device {
  return { ...makeDevice(kind, id, name, x, y), gateway, ifaces: { [HOST_KEY]: { ip, mask: "255.255.255.0", up: true } }, ...extra };
}
const link = (t: Topology, pairs: [string, string][]) => pairs.reduce((acc, [a, b]) => connect(acc, a, b).topology, t);
function setIf(t: Topology, id: string, key: string, ip: string, up = true): Topology {
  return { ...t, devices: t.devices.map((d) => (d.id === id ? { ...d, ifaces: { ...d.ifaces, [key]: { ip, mask: "255.255.255.0", up } } } : d)) };
}

export function lanTopology(): Topology {
  return link({ links: [], devices: [
    host("pc", "pc1", "PC-1", 14, 25, "192.168.1.10", "192.168.1.1"),
    host("pc", "pc2", "PC-2", 14, 75, "192.168.1.11", "192.168.1.1"),
    makeDevice("switch", "sw1", "Switch-1", 42, 50),
  ] }, [["pc1", "sw1"], ["pc2", "sw1"]]);
}

/** Dua LAN yang dihubungkan satu router. Konfigurasi awal sudah benar. */
export function routedTopology(): Topology {
  let t: Topology = { links: [], devices: [
    host("pc", "pc1", "PC-1", 12, 22, "192.168.1.10", "192.168.1.1", { dns: "192.168.2.53" }),
    host("pc", "pc2", "PC-2", 12, 78, "192.168.1.11", "192.168.1.1", { dns: "192.168.2.53" }),
    makeDevice("switch", "sw1", "Switch-1", 33, 50),
    makeDevice("router", "r1", "Router-1", 57, 50),
    makeDevice("switch", "sw2", "Switch-2", 76, 50),
    host("server", "srv", "Server", 90, 22, "192.168.2.53", "192.168.2.1", { records: { "netlab.sch.id": "192.168.2.53" } }),
  ] };
  t = link(t, [["pc1", "sw1"], ["pc2", "sw1"], ["sw1", "r1"], ["r1", "sw2"], ["sw2", "srv"]]);
  return setIf(setIf(t, "r1", "sw1", "192.168.1.1"), "r1", "sw2", "192.168.2.1");
}

function twoRouters(): Topology {
  let t: Topology = { links: [], devices: [
    host("pc", "pc1", "PC-1", 10, 50, "192.168.1.10", "192.168.1.1"),
    makeDevice("router", "r1", "Router-1", 36, 30),
    makeDevice("router", "r2", "Router-2", 64, 70),
    host("pc", "pc2", "PC-2", 90, 50, "192.168.3.10", "192.168.3.1"),
  ] };
  t = link(t, [["pc1", "r1"], ["r1", "r2"], ["r2", "pc2"]]);
  t = setIf(setIf(t, "r1", "pc1", "192.168.1.1"), "r1", "r2", "10.0.0.1");
  t = setIf(setIf(t, "r2", "r1", "10.0.0.2"), "r2", "pc2", "192.168.3.1");
  return { ...t, devices: t.devices.map((d) => (d.id === "r1" ? { ...d, routes: [{ network: "192.168.3.0", mask: "255.255.255.0", via: "10.0.0.2" }] } : d)) };
}

const patch = (t: Topology, id: string, p: Partial<Device>): Topology => ({ ...t, devices: t.devices.map((d) => (d.id === id ? { ...d, ...p } : d)) });

export interface Challenge { id: string; title: string; story: string; level: "Mudah" | "Sedang" | "Sulit"; hints: string[]; build: () => Topology; tests: { from: string; to: string }[]; explain: string }

export const challenges: Challenge[] = [
  { id: "cable", title: "Lampu port mati", level: "Mudah", story: "PC-2 tidak bisa ping PC-1.", hints: ["Periksa layer 1 dulu.", "Apakah semua PC punya garis kabel?"], build: () => { const t = lanTopology(); return { ...t, links: t.links.filter((l) => l.a !== "pc2") }; }, tests: [{ from: "pc2", to: "192.168.1.10" }], explain: "Kabel PC-2 ke switch tidak terpasang. Selalu mulai pemeriksaan dari fisik." },
  { id: "gateway", title: "Tidak bisa keluar LAN", level: "Mudah", story: "PC-1 bisa ping PC-2, tetapi tidak bisa ping Server 192.168.2.53.", hints: ["Masalah hanya muncul untuk jaringan lain.", "Bandingkan gateway PC-1 dengan IP router."], build: () => patch(routedTopology(), "pc1", { gateway: "192.168.1.100" }), tests: [{ from: "pc1", to: "192.168.2.53" }], explain: "Gateway PC-1 salah. Nilainya harus IP interface router di LAN tersebut." },
  { id: "dup", title: "Koneksi bentrok", level: "Sedang", story: "Setelah PC-2 diset ulang, PC-1 gagal ping Server.", hints: ["Baca pesan hasil tes.", "Dua perangkat tidak boleh punya IP sama."], build: () => setIf(routedTopology(), "pc2", HOST_KEY, "192.168.1.10"), tests: [{ from: "pc1", to: "192.168.2.53" }, { from: "pc2", to: "192.168.2.53" }], explain: "IP ganda menyebabkan konflik. Gunakan IP unik atau DHCP." },
  { id: "down", title: "Server menghilang", level: "Sedang", story: "Tidak ada PC yang bisa menjangkau jaringan 192.168.2.0/24.", hints: ["Periksa perangkat di tengah.", "Lihat status interface Router-1."], build: () => setIf(routedTopology(), "r1", "sw2", "192.168.2.1", false), tests: [{ from: "pc1", to: "192.168.2.53" }], explain: "Interface router dalam keadaan mati (shutdown)." },
  { id: "dns", title: "IP bisa, nama tidak", level: "Sedang", story: "PC-1 bisa ping 192.168.2.53 tetapi gagal ping netlab.sch.id.", hints: ["Layanan apa yang menerjemahkan nama?", "Cek kolom DNS PC-1."], build: () => patch(routedTopology(), "pc1", { dns: "192.168.2.35" }), tests: [{ from: "pc1", to: "netlab.sch.id" }], explain: "Alamat DNS server salah ketik." },
  { id: "route", title: "Balasan tidak pulang", level: "Sulit", story: "PC-1 ping PC-2 (192.168.3.10) selalu timed out.", hints: ["Paket pergi sampai, bagaimana jalur baliknya?", "Router-2 perlu tahu jalan ke 192.168.1.0/24."], build: twoRouters, tests: [{ from: "pc1", to: "192.168.3.10" }], explain: "Router-2 butuh static route 192.168.1.0/24 via 10.0.0.1." },
];
