import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/app/page-header";
import { requireAccess } from "@/lib/auth/session";
import { TOOLS } from "@/lib/catalog";
import { RecordVisit } from "./record-visit";

export async function ToolPage({ slug, children }: { slug: string; children: React.ReactNode }) {
  await requireAccess();
  const tool = TOOLS.find((t) => t.slug === slug)!;
  return (
    <>
      <Link href={`/${tool.section}`} className="mb-2 inline-flex min-h-11 items-center gap-1 text-sm text-muted hover:text-text">
        <ChevronLeft className="size-4" aria-hidden /> Voltar
      </Link>
      <PageHeader title={tool.name} description={tool.description} />
      <RecordVisit slug={slug} />
      {children}
    </>
  );
}
