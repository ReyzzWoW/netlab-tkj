"use client";
import { useState } from "react";
import { m } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui";
import type { Visual } from "@/data/materials";

const flows: Record<Visual, { nodes: string[]; caption: string }> = {
  fundamentals: { nodes: ["PC Client", "Switch LAN", "Router", "Server / WAN"], caption: "Switch menghubungkan perangkat dalam satu LAN; Router menghubungkan antar jaringan." },
  layers: { nodes: ["Data", "Segment", "Packet", "Frame → Bit"], caption: "Tiap layer menambahkan informasinya pada data (enkapsulasi)." },
  media: { nodes: ["Laptop", "Wi-Fi AP", "UTP Cat6", "Fiber ISP"], caption: "Satu perjalanan data dapat melewati gelombang radio, tembaga, hingga cahaya." },
  addressing: { nodes: ["PC .10/24", "Switch", "Gateway .1", "Subnet Lain"], caption: "PC memeriksa subnet mask; tujuan beda subnet dikirim ke Default Gateway." },
  ports: { nodes: ["Client :51000", "SYN", "SYN-ACK", "Server :443"], caption: "Port membedakan layanan aplikasi; TCP membuka sesi dengan handshake." },
  config: { nodes: ["LAN Privat", "ether2", "NAT Masquerade", "ether1 → WAN"], caption: "NAT mengganti IP privat client menjadi IP publik saat keluar ke internet." },
  routing: { nodes: ["LAN A (.1.0)", "Router 1", "Link /30", "Router 2 (.2.0)"], caption: "Router meneruskan paket antar-subnet berdasarkan tabel routing." },
  services: { nodes: ["Discover", "Offer", "Request", "ACK (IP + DNS)"], caption: "Proses DORA pada DHCP memberikan konfigurasi IP otomatis ke client." },
  vpn: { nodes: ["LAN Cabang", "Router + Enkripsi", "Tunnel Internet", "LAN Pusat"], caption: "VPN membungkus dan mengenkripsi paket lokal agar aman melintasi jaringan publik." },
  dns_adv: { nodes: ["Client Query", "Recursive DNS", "Root & TLD", "Authoritative IP"], caption: "Resolver menelusuri hierarki Root, TLD, hingga server otoritatif dengan validasi DNSSEC." },
  fiber_adv: { nodes: ["OLT Sentral", "ODC / Splitter", "ODP Tiang", "ONT Pelanggan"], caption: "Arsitektur FTTH membagi sinyal cahaya lewat splitter pasif hingga ke ONT pengguna." },
  qos_monitoring: { nodes: ["Trafik Lab", "Queue Limit", "SNMP Agent", "Server Zabbix"], caption: "QoS mengatur batas bandwidth sementara SNMP mengirim metrik ke server monitoring." },
  cloud_virt: { nodes: ["Server Fisik", "Hypervisor / OS", "VM & Container", "Akses SSH / Web"], caption: "Virtualisasi memecah satu server fisik menjadi banyak layanan terisolasi." },
  security: { nodes: ["Internet", "Firewall Rules", "Switch", "Server Lokal"], caption: "Firewall menyaring setiap paket dari atas ke bawah sebelum masuk ke LAN." },
  cybersecurity: { nodes: ["User + MFA", "Terowongan VPN", "IDS / Firewall", "Server Terenkripsi"], caption: "Pertahanan berlapis melindungi kerahasiaan, integritas, dan ketersediaan data." },
  troubleshooting: { nodes: ["Layer 1 Fisik", "Layer 2 VLAN", "Layer 3 IP/Route", "Layer 7 DNS/App"], caption: "Diagnosis sistematis dimulai dari lapisan fisik menuju lapisan aplikasi." },
};

export function Illustration({ kind }: { kind: Visual }) {
  const [on, setOn] = useState(false);
  const f = flows[kind];
  return (
    <figure className="gridpaper rounded-lg border border-line bg-panel p-4">
      <div className="relative">
        <div className="absolute left-[12%] right-[12%] top-1/2 h-0.5 bg-line" />
        {on && <m.span className="absolute top-1/2 z-10 -ml-2 -mt-2 h-4 w-4 rounded-full bg-accent" initial={{ left: "12%" }} animate={{ left: "88%" }} transition={{ duration: 2.4, repeat: Infinity, ease: "linear" }} />}
        <ol className="relative grid grid-cols-4 gap-2">{f.nodes.map((n) => <li key={n} className="flex min-h-20 items-center justify-center break-words rounded-md border border-line bg-raised p-1 text-center font-mono text-xs sm:text-sm">{n}</li>)}</ol>
      </div>
      <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm text-muted"><span>{f.caption}</span><Button variant="ghost" onClick={() => setOn(!on)}>{on ? <Pause size={15} /> : <Play size={15} />}{on ? "Jeda" : "Putar animasi"}</Button></figcaption>
    </figure>
  );
}
