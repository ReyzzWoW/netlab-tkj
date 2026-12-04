"use client";
import Link from "next/link";
import { CircleCheck } from "lucide-react";
import { PageHeader } from "@/components/ui";
import { materials } from "@/data/materials";
import { useStore } from "@/lib/store";

export default function MateriPage() {
  const { progress } = useStore();
  return (
    <>
      <PageHeader title="Materi Learning Path" desc={`${materials.length} modul pembelajaran terstruktur, dari fundamental jaringan, routing, hingga cybersecurity.`} />
      <ol className="divide-y divide-line rounded-lg border border-line bg-panel">
        {materials.map((m, i) => (
          <li key={m.slug}>
            <Link href={`/materi/${m.slug}`} className="flex items-center gap-4 p-4 hover:bg-raised">
              <span className="font-mono text-xl text-accent">{String(i + 1).padStart(2, "0")}</span>
              <span className="min-w-0 flex-1"><strong className="block">{m.title}</strong><span className="text-sm text-muted">{m.summary} · {m.minutes} menit</span></span>
              {progress.awards[`materi:${m.slug}`] !== undefined && <CircleCheck className="shrink-0 text-ok" aria-label="Selesai" />}
            </Link>
          </li>
        ))}
      </ol>
    </>
  );
}
