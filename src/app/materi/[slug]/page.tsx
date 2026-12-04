import { notFound } from "next/navigation";
import { MaterialView } from "@/components/materi/MaterialView";
import { materials } from "@/data/materials";

export const generateStaticParams = () => materials.map((m) => ({ slug: m.slug }));

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!materials.some((m) => m.slug === slug)) notFound();
  return <MaterialView key={slug} slug={slug} />;
}
