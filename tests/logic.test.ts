import assert from "node:assert/strict";
import { calcSubnet, parsePrefix } from "../src/lib/ip";
import { connect, ping } from "../src/lib/network";
import { challenges, lanTopology, routedTopology } from "../src/data/challenges";
import { evaluate, type Rule } from "../src/lib/firewall";
import { cliTasks, initCli, runCommand, type CliState } from "../src/lib/cli";
import { T568A, T568B, checkCable } from "../src/lib/cable";
import { parseProgress } from "../src/lib/progress";
import { questions } from "../src/data/quiz";
import { missions, packets } from "../src/data/firewall";

// subnetting
const s = calcSubnet("192.168.1.70", 26)!;
assert.deepEqual([s.network, s.broadcast, s.firstHost, s.lastHost, s.hosts], ["192.168.1.64", "192.168.1.127", "192.168.1.65", "192.168.1.126", 62]);
assert.equal(calcSubnet("10.0.0.1", 0)!.broadcast, "255.255.255.255");
assert.equal(calcSubnet("10.0.0.1", 32)!.hosts, 1);
assert.equal(parsePrefix("255.255.240.0"), 20);
assert.equal(parsePrefix("255.0.255.0"), null);
assert.equal(calcSubnet("300.1.1.1", 24), null);

// jaringan
assert.ok(ping(lanTopology(), "pc1", "192.168.1.11").ok);
assert.ok(ping(routedTopology(), "pc1", "192.168.2.53").ok);
assert.ok(ping(routedTopology(), "pc1", "netlab.sch.id").ok);

// setiap kasus: rusak di awal, lulus setelah diperbaiki
const fixes: Record<string, (t: ReturnType<typeof lanTopology>) => ReturnType<typeof lanTopology>> = {
  cable: (t) => connect(t, "pc2", "sw1").topology,
  gateway: (t) => { t.devices.find((d) => d.id === "pc1")!.gateway = "192.168.1.1"; return t; },
  dup: (t) => { t.devices.find((d) => d.id === "pc2")!.ifaces.eth0.ip = "192.168.1.11"; return t; },
  down: (t) => { t.devices.find((d) => d.id === "r1")!.ifaces.sw2.up = true; return t; },
  dns: (t) => { t.devices.find((d) => d.id === "pc1")!.dns = "192.168.2.53"; return t; },
  route: (t) => { t.devices.find((d) => d.id === "r2")!.routes.push({ network: "192.168.1.0", mask: "255.255.255.0", via: "10.0.0.1" }); return t; },
};
for (const c of challenges) {
  assert.ok(c.tests.some((x) => !ping(c.build(), x.from, x.to).ok), `${c.id} harus rusak`);
  const fixed = fixes[c.id](c.build());
  for (const x of c.tests) { const r = ping(fixed, x.from, x.to); assert.ok(r.ok, `${c.id}: ${r.message}`); }
}

// firewall: tiap misi punya solusi
const R = (action: Rule["action"], proto: Rule["proto"], source: string, port: string): Rule => ({ id: source + port + action, action, proto, source, port });
const solutions: Record<string, Rule[]> = {
  web: [R("allow", "tcp", "any", "443")],
  ssh: [R("allow", "tcp", "192.168.99.0/24", "22"), R("allow", "tcp", "any", "443")],
  ping: [R("allow", "tcp", "any", "443"), R("allow", "icmp", "192.168.10.0/24", "any")],
};
for (const m of missions) for (const [k, want] of m.expect) assert.equal(evaluate(solutions[m.id], packets[k], "block").action, want, m.id);

// CLI: semua tugas bisa diselesaikan
function run(v: CliState["vendor"], cmds: string[]) {
  const st = cmds.reduce((a, c) => runCommand(a, c).state, initCli(v));
  cliTasks[v].forEach((t) => assert.ok(t.done(st), `${v}: ${t.text}`));
}
run("cisco", ["en", "conf t", "hostname R1", "int g0/0", "ip add 192.168.10.1 255.255.255.0", "no shut", "exit", "ip route 0.0.0.0 0.0.0.0 192.168.10.254", "end", "wr"]);
run("mikrotik", ["/system identity set name=Lab-TKJ", "/ip address add address=192.168.88.1/24 interface=ether2", "/ip route add dst-address=0.0.0.0/0 gateway=10.10.10.1", "/ip dns set servers=8.8.8.8", "/ip firewall nat add chain=srcnat out-interface=ether1 action=masquerade"]);

// kabel
assert.ok(checkCable("straight", T568B, T568B).ok);
assert.ok(checkCable("crossover", T568A, T568B).ok);
assert.ok(!checkCable("crossover", T568B, T568B).ok);

// progres rusak tidak membuat error
for (const raw of ["{", "null", "[]", '{"awards":5,"activities":[null]}']) assert.deepEqual(parseProgress(raw).activities, []);

// data kuis
for (const q of questions) assert.ok(q.options[q.answer] && new Set(q.options).size === q.options.length, q.id);

console.log(`Semua tes logika lulus (${questions.length} soal diperiksa).`);
