import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { ProgressSummary } from "@/components/app/progress-summary";
import { ToolGrid } from "@/components/app/tool-grid";
import { TOOLS } from "@/lib/catalog";

export const metadata: Metadata = { title: "Início" };

export default function Page() {
  return (
    <>
      <PageHeader title="Pronto para explorar o Universo?"
        description="Explore fenômenos astronômicos, realize simulações e descubra o Universo de uma maneira completamente interativa." />
      <ProgressSummary />
      <h2 className="mt-10 mb-4 text-lg font-semibold">Acesso rápido</h2>
      <ToolGrid tools={TOOLS.slice(0, 6)} />
    </>
  );
}
