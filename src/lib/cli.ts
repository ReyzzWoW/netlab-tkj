import { calcSubnet, intToIp, parsePrefix, ipToInt, prefixToMask } from "./ip";

export interface CliState {
  vendor: "cisco" | "mikrotik";
  mode: "user" | "priv" | "config" | "if";
  hostname: string;
  current: string;
  ifaces: Record<string, { ip: string; prefix: number; up: boolean }>;
  routes: { dst: string; via: string }[];
  dns: string;
  nat: string;
  saved: boolean;
}
export interface CliResult { state: CliState; output: string[]; clear?: boolean }

export function initCli(vendor: CliState["vendor"]): CliState {
  const names = vendor === "cisco" ? ["GigabitEthernet0/0", "GigabitEthernet0/1"] : ["ether1", "ether2"];
  return {
    vendor, mode: "user", hostname: vendor === "cisco" ? "Router" : "MikroTik", current: "",
    ifaces: Object.fromEntries(names.map((n) => [n, { ip: "", prefix: 0, up: vendor === "mikrotik" }])),
    routes: [], dns: "", nat: "", saved: false,
  };
}

export function prompt(s: CliState): string {
  if (s.vendor === "mikrotik") return `[admin@${s.hostname}] >`;
  return s.hostname + { user: ">", priv: "#", config: "(config)#", if: "(config-if)#" }[s.mode];
}

/** Cocokkan singkatan ala Cisco: "sh ip int br" = "show ip interface brief". */
function match(words: string[], pattern: string): string[] | null {
  const parts = pattern.split(" ");
  const args: string[] = [];
  if (words.length !== parts.length) return null;
  for (let i = 0; i < parts.length; i++) {
    if (parts[i] === "*") args.push(words[i]);
    else if (!parts[i].startsWith(words[i].toLowerCase())) return null;
  }
  return args;
}

function ciscoIface(name: string): string | null {
  const m = name.toLowerCase().match(/^(g|gi|gig|gigabitethernet)(0\/[01])$/);
  return m ? `GigabitEthernet${m[2]}` : null;
}

function runCisco(s: CliState, line: string): CliResult {
  const w = line.split(/\s+/);
  const out = (output: string[], patch: Partial<CliState> = {}): CliResult => ({ state: { ...s, ...patch }, output });
  const invalid = () => out(["% Invalid input. Ketik ? untuk daftar perintah di mode ini."]);
  if (line === "?" || line === "help") {
    return out({
      user: ["enable", "ping <ip>", "exit"],
      priv: ["configure terminal", "show ip interface brief", "show ip route", "show running-config", "write memory", "ping <ip>", "disable"],
      config: ["hostname <nama>", "interface <g0/0|g0/1>", "ip route <network> <mask> <next-hop>", "exit", "end"],
      if: ["ip address <ip> <mask>", "no shutdown", "shutdown", "interface <g0/0|g0/1>", "exit", "end"],
    }[s.mode]);
  }
  let a: string[] | null;
  if (match(w, "exit")) return out([], { mode: s.mode === "if" ? "config" : s.mode === "config" ? "priv" : "user" });
  if (match(w, "end") && (s.mode === "config" || s.mode === "if")) return out([], { mode: "priv" });
  if ((a = match(w, "ping *")) && (s.mode === "user" || s.mode === "priv")) {
    const target = a[0];
    if (ipToInt(target) === null) return out(["% Alamat tidak valid."]);
    const reachable = Object.values(s.ifaces).some((i) => i.up && i.ip && calcSubnet(i.ip, i.prefix)!.network === calcSubnet(target, i.prefix)!.network);
    return out([`Sending 5 ICMP Echos to ${target}:`, reachable ? "!!!!!  Success rate is 100 percent" : ".....  Success rate is 0 percent (tidak ada interface aktif satu subnet)"]);
  }
  if (s.mode === "user") return match(w, "enable") ? out([], { mode: "priv" }) : invalid();
  if (s.mode === "priv") {
    if (match(w, "disable")) return out([], { mode: "user" });
    if (match(w, "configure terminal")) return out(["Enter configuration commands, one per line."], { mode: "config" });
    if (match(w, "write memory") || match(w, "write") || match(w, "copy running-config startup-config"))
      return out(["Building configuration... [OK]"], { saved: true });
    if (match(w, "show ip interface brief"))
      return out(["Interface            IP-Address       Status", ...Object.entries(s.ifaces).map(([n, i]) => `${n.padEnd(21)}${(i.ip || "unassigned").padEnd(17)}${i.up ? "up" : "administratively down"}`)]);
    if (match(w, "show ip route")) {
      const c = Object.entries(s.ifaces).filter(([, i]) => i.up && i.ip).map(([n, i]) => `C  ${calcSubnet(i.ip, i.prefix)!.network}/${i.prefix} directly connected, ${n}`);
      const st = s.routes.map((r) => `S  ${r.dst} via ${r.via}`);
      return out(c.length + st.length ? [...c, ...st] : ["(tabel routing kosong)"]);
    }
    if (match(w, "show running-config"))
      return out([`hostname ${s.hostname}`, ...Object.entries(s.ifaces).flatMap(([n, i]) => [`interface ${n}`, i.ip ? ` ip address ${i.ip} ${intToIp(prefixToMask(i.prefix))}` : " no ip address", i.up ? " no shutdown" : " shutdown"]), ...s.routes.map((r) => `ip route ${r.dst.split("/")[0]} ${intToIp(prefixToMask(Number(r.dst.split("/")[1])))} ${r.via}`)]);
    return invalid();
  }
  if ((a = match(w, "interface *"))) {
    const n = ciscoIface(a[0]);
    return n ? out([], { mode: "if", current: n }) : out(["% Interface tidak ada. Gunakan g0/0 atau g0/1."]);
  }
  if (s.mode === "config") {
    if ((a = match(w, "hostname *"))) return out([], { hostname: a[0], saved: false });
    if ((a = match(w, "ip route * * *"))) {
      const p = parsePrefix(a[1]);
      if (ipToInt(a[0]) === null || p === null || ipToInt(a[2]) === null) return out(["% Alamat atau mask tidak valid."]);
      return out([], { routes: [...s.routes, { dst: `${calcSubnet(a[0], p)!.network}/${p}`, via: a[2] }], saved: false });
    }
    return invalid();
  }
  const cur = s.ifaces[s.current];
  const setIf = (patch: Partial<typeof cur>, output: string[] = []) => out(output, { ifaces: { ...s.ifaces, [s.current]: { ...cur, ...patch } }, saved: false });
  if ((a = match(w, "ip address * *"))) {
    const p = parsePrefix(a[1]);
    return ipToInt(a[0]) === null || p === null ? out(["% IP atau mask tidak valid."]) : setIf({ ip: a[0], prefix: p });
  }
  if (match(w, "no shutdown")) return setIf({ up: true }, [`%LINK-3-UPDOWN: Interface ${s.current}, changed state to up`]);
  if (match(w, "shutdown")) return setIf({ up: false });
  return invalid();
}

function runMikrotik(s: CliState, line: string): CliResult {
  const out = (output: string[], patch: Partial<CliState> = {}): CliResult => ({ state: { ...s, ...patch }, output });
  const args: Record<string, string> = {};
  const cmd = line.replace(/(\S+)=("[^"]*"|\S+)/g, (_m, k: string, v: string) => { args[k] = v.replace(/"/g, ""); return ""; })
    .replace(/\//g, " ").trim().replace(/\s+/g, " ").toLowerCase();
  const pingArg = cmd.match(/^ping (\S+)$/);
  if (cmd === "?" || cmd === "help") return out(["/system identity set name=<nama>", "/interface print", "/ip address add address=<ip/prefix> interface=<ether1|ether2>", "/ip address print", "/ip route add dst-address=<net/prefix> gateway=<ip>", "/ip route print", "/ip dns set servers=<ip>", "/ip firewall nat add chain=srcnat out-interface=ether1 action=masquerade", "/export", "ping <ip>"]);
  if (cmd === "system identity set") return args.name ? out([], { hostname: args.name }) : out(["missing value: name="]);
  if (cmd === "interface print") return out(["#  NAME     STATUS", ...Object.keys(s.ifaces).map((n, i) => `${i}  ${n.padEnd(9)}running`)]);
  if (cmd === "ip address add") {
    const [ip, pre] = (args.address ?? "").split("/");
    const p = pre === undefined ? null : parsePrefix(pre);
    if (ipToInt(ip ?? "") === null || p === null) return out(["invalid value for argument address (contoh: 192.168.1.1/24)"]);
    if (!args.interface || !Object.hasOwn(s.ifaces, args.interface)) return out(["input does not match any value of interface"]);
    return out([], { ifaces: { ...s.ifaces, [args.interface]: { ip, prefix: p, up: true } } });
  }
  if (cmd === "ip address print") {
    const rows = Object.entries(s.ifaces).filter(([, i]) => i.ip).map(([n, i]) => `${`${i.ip}/${i.prefix}`.padEnd(20)}${calcSubnet(i.ip, i.prefix)!.network.padEnd(17)}${n}`);
    return out(["ADDRESS             NETWORK          INTERFACE", ...rows]);
  }
  if (cmd === "ip route add") {
    const dst = args["dst-address"] ?? "0.0.0.0/0";
    const [ip, pre] = dst.split("/");
    if (ipToInt(ip) === null || parsePrefix(pre ?? "") === null || ipToInt(args.gateway ?? "") === null) return out(["invalid value (contoh: dst-address=0.0.0.0/0 gateway=10.0.0.1)"]);
    return out([], { routes: [...s.routes, { dst, via: args.gateway }] });
  }
  if (cmd === "ip route print") return out(["DST-ADDRESS         GATEWAY", ...Object.entries(s.ifaces).filter(([, i]) => i.ip).map(([n, i]) => `${`${calcSubnet(i.ip, i.prefix)!.network}/${i.prefix}`.padEnd(20)}${n}`), ...s.routes.map((r) => `${r.dst.padEnd(20)}${r.via}`)]);
  if (cmd === "ip dns set") return ipToInt(args.servers ?? "") === null ? out(["invalid value for argument servers"]) : out([], { dns: args.servers });
  if (cmd === "ip firewall nat add") {
    if (args.chain !== "srcnat" || args.action !== "masquerade" || !Object.hasOwn(s.ifaces, args["out-interface"] ?? "")) return out(["Simulator ini mendukung: chain=srcnat out-interface=ether1 action=masquerade"]);
    return out([], { nat: args["out-interface"] });
  }
  if (cmd === "export") return out([`/system identity set name=${s.hostname}`, ...Object.entries(s.ifaces).filter(([, i]) => i.ip).map(([n, i]) => `/ip address add address=${i.ip}/${i.prefix} interface=${n}`), ...s.routes.map((r) => `/ip route add dst-address=${r.dst} gateway=${r.via}`), ...(s.dns ? [`/ip dns set servers=${s.dns}`] : []), ...(s.nat ? [`/ip firewall nat add chain=srcnat out-interface=${s.nat} action=masquerade`] : [])]);
  if (pingArg) {
    const t = pingArg[1];
    if (ipToInt(t) === null) return out(["invalid address"]);
    const ok = Object.values(s.ifaces).some((i) => i.ip && calcSubnet(i.ip, i.prefix)!.network === calcSubnet(t, i.prefix)!.network);
    return out([ok ? `${t}  64 byte  ttl=64  time=1ms  (3 sent, 3 received)` : `${t}  timeout  (tidak ada interface satu subnet)`]);
  }
  return out(["bad command name. Ketik ? untuk bantuan."]);
}

export function runCommand(s: CliState, raw: string): CliResult {
  const line = raw.trim();
  if (!line) return { state: s, output: [] };
  if (line === "clear") return { state: s, output: [], clear: true };
  return s.vendor === "cisco" ? runCisco(s, line) : runMikrotik(s, line);
}

export interface CliTask { text: string; hint: string; done: (s: CliState) => boolean }
export const cliTasks: Record<CliState["vendor"], CliTask[]> = {
  cisco: [
    { text: "Ganti hostname menjadi R1", hint: "enable → configure terminal → hostname R1", done: (s) => s.hostname === "R1" },
    { text: "Beri IP 192.168.10.1/24 pada g0/0", hint: "interface g0/0 → ip address 192.168.10.1 255.255.255.0", done: (s) => s.ifaces["GigabitEthernet0/0"]?.ip === "192.168.10.1" && s.ifaces["GigabitEthernet0/0"].prefix === 24 },
    { text: "Aktifkan interface g0/0", hint: "di mode config-if: no shutdown", done: (s) => !!s.ifaces["GigabitEthernet0/0"]?.up },
    { text: "Tambahkan default route via 192.168.10.254", hint: "exit → ip route 0.0.0.0 0.0.0.0 192.168.10.254", done: (s) => s.routes.some((r) => r.dst === "0.0.0.0/0" && r.via === "192.168.10.254") },
    { text: "Simpan konfigurasi", hint: "end → write memory", done: (s) => s.saved },
  ],
  mikrotik: [
    { text: "Ganti identity menjadi Lab-TKJ", hint: "/system identity set name=Lab-TKJ", done: (s) => s.hostname === "Lab-TKJ" },
    { text: "Beri IP 192.168.88.1/24 pada ether2", hint: "/ip address add address=192.168.88.1/24 interface=ether2", done: (s) => s.ifaces.ether2?.ip === "192.168.88.1" && s.ifaces.ether2.prefix === 24 },
    { text: "Tambahkan default route via 10.10.10.1", hint: "/ip route add dst-address=0.0.0.0/0 gateway=10.10.10.1", done: (s) => s.routes.some((r) => r.dst === "0.0.0.0/0" && r.via === "10.10.10.1") },
    { text: "Atur DNS ke 8.8.8.8", hint: "/ip dns set servers=8.8.8.8", done: (s) => s.dns === "8.8.8.8" },
    { text: "Aktifkan NAT masquerade lewat ether1", hint: "/ip firewall nat add chain=srcnat out-interface=ether1 action=masquerade", done: (s) => s.nat === "ether1" },
  ],
};
