import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { ToolGrid } from "@/components/app/tool-grid";
import { toolsBySection } from "@/lib/catalog";

export const metadata: Metadata = { title: "Laboratório Astronômico" };

export default function Page() {
  return (
    <>
      <PageHeader title="Laboratório Astronômico" description="Experimente com modelos físicos simplificados." />
      <h2 className="sr-only">Ferramentas</h2>
      <ToolGrid tools={toolsBySection("laboratorio")} />
    </>
  );
}
