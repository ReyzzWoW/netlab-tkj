"use client";
import { useEffect, useState } from "react";
import { TopologyLab } from "@/components/network/TopologyLab";
import { Button, PageHeader } from "@/components/ui";
import { lanTopology, routedTopology } from "@/data/challenges";
import type { Topology } from "@/lib/network";
import { useStore } from "@/lib/store";

const KEY = "netlab-tkj:playground";

export default function PlaygroundPage() {
  const { award, notify } = useStore();
  const [topo, setTopo] = useState<Topology>(lanTopology);
  const [version, setVersion] = useState(0);
  const load = (t: Topology, text: string) => { setTopo(t); setVersion((v) => v + 1); notify(text); };
  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(KEY) ?? "null");
      if (Array.isArray(saved?.links) && Array.isArray(saved?.devices) && saved.devices.every((d: { ifaces?: unknown; routes?: unknown }) => d && typeof d.ifaces === "object" && Array.isArray(d.routes))) setTopo(saved);
    } catch { /* data rusak: pakai contoh bawaan */ }
  }, []);
  const save = () => { try { window.localStorage.setItem(KEY, JSON.stringify(topo)); notify("Topologi disimpan.", "ok"); } catch { notify("Gagal menyimpan.", "bad"); } };
  return (
    <>
      <PageHeader title="Network Playground" desc="Susun perangkat, pasang kabel, isi IP, lalu uji dengan ping. Perangkat bisa digeser.">
        <div className="flex flex-wrap gap-2">
          <Button onClick={save}>Simpan</Button>
          <Button variant="ghost" onClick={() => load(lanTopology(), "Contoh LAN dimuat. Coba ping 192.168.1.11.")}>Contoh LAN</Button>
          <Button variant="ghost" onClick={() => load(routedTopology(), "Contoh routing dimuat. Coba ping netlab.sch.id.")}>Contoh routing</Button>
          <Button variant="danger" onClick={() => load({ devices: [], links: [] }, "Kanvas dikosongkan.")}>Kosongkan</Button>
        </div>
      </PageHeader>
      <TopologyLab key={version} topology={topo} onChange={setTopo} onPing={(r, from, to) => { const own = topo.devices.find((d) => d.id === from)?.ifaces.eth0?.ip; if (r.ok && to !== own) award("playground:ping", 40, "Ping pertama sukses di Playground"); }} />
    </>
  );
}
