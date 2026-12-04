import { ipToInt, parsePrefix, sameSubnet } from "./ip";

export type Action = "allow" | "block";
export type Proto = "any" | "tcp" | "udp" | "icmp";
export interface Rule { id: string; action: Action; proto: Proto; source: string; port: string }
export interface Packet { source: string; proto: Exclude<Proto, "any">; port: string; label: string }

export function validSource(s: string): boolean {
  if (s === "any") return true;
  const [ip, p, extra] = s.split("/");
  return extra === undefined && ipToInt(ip) !== null && (p === undefined || parsePrefix(p) !== null);
}

export function matches(r: Rule, p: Packet): boolean {
  if (r.proto !== "any" && r.proto !== p.proto) return false;
  if (r.port !== "any" && (p.proto === "icmp" || r.port !== p.port)) return false;
  if (r.source === "any") return true;
  const [ip, prefix] = r.source.split("/");
  return sameSubnet(ip, p.source, prefix === undefined ? 32 : parsePrefix(prefix) ?? 32);
}

/** Aturan dibaca dari atas; aturan pertama yang cocok menang. */
export function evaluate(rules: Rule[], p: Packet, policy: Action): { action: Action; index: number } {
  const index = rules.findIndex((r) => matches(r, p));
  return { action: index === -1 ? policy : rules[index].action, index };
}
