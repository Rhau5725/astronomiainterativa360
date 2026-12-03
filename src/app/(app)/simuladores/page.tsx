import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { ToolGrid } from "@/components/app/tool-grid";
import { toolsBySection } from "@/lib/catalog";

export const metadata: Metadata = { title: "Simuladores" };

export default function Page() {
  return (
    <>
      <PageHeader title="Simuladores" description="Veja os fenômenos acontecerem e mude os parâmetros." />
      <h2 className="sr-only">Ferramentas</h2>
      <ToolGrid tools={toolsBySection("simuladores")} />
    </>
  );
}
