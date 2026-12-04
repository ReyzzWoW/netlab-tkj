"use client";
import { useState } from "react";
import { m } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui";
import type { Visual } from "@/data/materials";

const flows: Record<Visual, { nodes: string[]; caption: string }> = {
  addressing: { nodes: ["PC .10", "Switch", "Gateway .1", "DNS 8.8.8.8"], caption: "PC bertanya ke DNS lewat gateway karena DNS berada di jaringan lain." },
  media: { nodes: ["Laptop", "Wi-Fi AP", "UTP", "Fiber ISP"], caption: "Satu perjalanan bisa melewati radio, tembaga, lalu cahaya." },
  security: { nodes: ["Internet", "Firewall", "Switch", "Server"], caption: "Firewall memeriksa paket sebelum masuk ke jaringan lokal." },
  layers: { nodes: ["Data", "Segment", "Packet", "Frame → Bit"], caption: "Tiap layer menambahkan informasinya pada data." },
  ports: { nodes: ["Client :51000", "SYN", "SYN-ACK", "Server :443"], caption: "Port membedakan aplikasi; TCP membuka koneksi dulu." },
  config: { nodes: ["LAN privat", "ether2", "NAT", "ether1 → Internet"], caption: "NAT mengganti IP privat saat keluar menuju internet." },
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
