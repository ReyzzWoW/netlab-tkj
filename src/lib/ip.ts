export function ipToInt(ip: string): number | null {
  const p = ip.trim().split(".");
  if (p.length !== 4) return null;
  let n = 0;
  for (const s of p) {
    if (!/^\d{1,3}$/.test(s) || Number(s) > 255) return null;
    n = n * 256 + Number(s);
  }
  return n;
}

export function intToIp(n: number): string {
  return [24, 16, 8, 0].map((s) => (n >>> s) & 255).join(".");
}

export function prefixToMask(prefix: number): number {
  return prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
}

/** Menerima "24", "/24", atau "255.255.255.0". */
export function parsePrefix(value: string): number | null {
  const v = value.trim().replace(/^\//, "");
  if (/^\d{1,2}$/.test(v)) return Number(v) <= 32 ? Number(v) : null;
  const m = ipToInt(v);
  if (m === null) return null;
  for (let p = 0; p <= 32; p++) if (prefixToMask(p) === m) return p;
  return null;
}

export interface Subnet {
  ip: number; prefix: number; mask: string; wildcard: string; network: string; broadcast: string;
  firstHost: string; lastHost: string; hosts: number; total: number; ipClass: string; scope: string;
}

export function calcSubnet(ip: string, prefix: number): Subnet | null {
  const n = ipToInt(ip);
  if (n === null || !Number.isInteger(prefix) || prefix < 0 || prefix > 32) return null;
  const mask = prefixToMask(prefix);
  const net = (n & mask) >>> 0;
  const bc = (net | ~mask) >>> 0;
  const total = 2 ** (32 - prefix);
  const small = prefix >= 31;
  const a = n >>> 24;
  const b = (n >>> 16) & 255;
  const ipClass = a < 128 ? "A" : a < 192 ? "B" : a < 224 ? "C" : a < 240 ? "D (multicast)" : "E (eksperimen)";
  const scope =
    a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) ? "Privat"
    : a === 127 ? "Loopback" : a === 169 && b === 254 ? "Link-local (APIPA)" : a >= 224 ? "Khusus" : "Publik";
  return {
    ip: n, prefix, mask: intToIp(mask), wildcard: intToIp(~mask >>> 0),
    network: intToIp(net), broadcast: intToIp(bc),
    firstHost: intToIp(small ? net : net + 1), lastHost: intToIp(small ? bc : bc - 1),
    hosts: prefix === 32 ? 1 : prefix === 31 ? 2 : total - 2, total, ipClass, scope,
  };
}

export function toBinary(n: number): string {
  return (n >>> 0).toString(2).padStart(32, "0").replace(/(.{8})(?=.)/g, "$1.");
}

export function sameSubnet(a: string, b: string, prefix: number): boolean {
  const x = ipToInt(a), y = ipToInt(b);
  if (x === null || y === null) return false;
  const m = prefixToMask(prefix);
  return ((x & m) >>> 0) === ((y & m) >>> 0);
}
