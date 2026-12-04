import Link from "next/link";
export default function NotFound() {
  return <div className="py-16 text-center"><h1 className="text-3xl font-bold">404 · Destination unreachable</h1><p className="mt-2 text-muted">Halaman yang kamu cari tidak ada.</p><Link href="/" className="mt-4 inline-block text-accent underline">Kembali ke Dashboard</Link></div>;
}
