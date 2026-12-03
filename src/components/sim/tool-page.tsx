import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { FavoriteButton } from "@/components/app/favorite-button";
import { PageHeader } from "@/components/app/page-header";
import { TOOLS } from "@/lib/catalog";
import { RecordVisit } from "./record-visit";

export function ToolPage({ slug, children }: { slug: string; children: React.ReactNode }) {
  const tool = TOOLS.find((t) => t.slug === slug)!;
  return (
    <>
      <div className="mb-2 flex items-center justify-between gap-3">
        <Link href={`/${tool.section}`} className="inline-flex min-h-11 items-center gap-1 text-sm text-muted hover:text-text">
          <ChevronLeft className="size-4" aria-hidden /> Voltar
        </Link>
        <FavoriteButton id={`tool:${slug}`} name={tool.name} />
      </div>
      <PageHeader title={tool.name} description={tool.description} />
      <RecordVisit slug={slug} />
      {children}
    </>
  );
}
