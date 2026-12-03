import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { ToolGrid } from "@/components/app/tool-grid";
import { toolsBySection } from "@/lib/catalog";

export const metadata: Metadata = { title: "Exploração do Universo" };

export default function Page() {
  return (
    <>
      <PageHeader title="Exploração do Universo" description="Constelações, buracos negros e galáxias." />
      <h2 className="sr-only">Ferramentas</h2>
      <ToolGrid tools={toolsBySection("exploracao")} />
    </>
  );
}
