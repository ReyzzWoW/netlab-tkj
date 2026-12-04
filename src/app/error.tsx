"use client";
import { Button } from "@/components/ui";
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return <div className="py-16 text-center"><h1 className="mb-3 text-2xl font-bold">Terjadi kesalahan</h1><Button onClick={reset}>Coba lagi</Button></div>;
}
