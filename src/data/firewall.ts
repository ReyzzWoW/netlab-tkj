import type { Action, Packet } from "@/lib/firewall";

export const packets: Packet[] = [
  { label: "Siswa membuka web HTTPS", source: "192.168.10.25", proto: "tcp", port: "443" },
  { label: "Admin SSH ke server", source: "192.168.99.5", proto: "tcp", port: "22" },
  { label: "Penyerang SSH dari internet", source: "203.0.113.66", proto: "tcp", port: "22" },
  { label: "Telnet dari LAN siswa", source: "192.168.10.30", proto: "tcp", port: "23" },
  { label: "Ping dari LAN siswa", source: "192.168.10.25", proto: "icmp", port: "any" },
];
export const missions: { id: string; title: string; goal: string; expect: [number, Action][] }[] = [
  { id: "web", title: "Hanya web", goal: "Izinkan HTTPS siswa, blokir SSH penyerang dan Telnet.", expect: [[0, "allow"], [2, "block"], [3, "block"]] },
  { id: "ssh", title: "SSH khusus admin", goal: "SSH hanya boleh dari jaringan admin 192.168.99.0/24. HTTPS tetap jalan.", expect: [[0, "allow"], [1, "allow"], [2, "block"]] },
  { id: "ping", title: "Diagnostik LAN", goal: "Izinkan ping dan HTTPS dari LAN siswa, blokir Telnet dan semua SSH.", expect: [[0, "allow"], [4, "allow"], [3, "block"], [1, "block"], [2, "block"]] },
];
