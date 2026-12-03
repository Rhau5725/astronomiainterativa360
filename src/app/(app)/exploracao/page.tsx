import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { ToolGrid } from "@/components/app/tool-grid";
import { requireAccess } from "@/lib/auth/session";
import { toolsBySection } from "@/lib/catalog";

export const metadata: Metadata = { title: "Exploração do Universo" };

export default async function Page() {
  await requireAccess();
  return (
    <>
      <PageHeader title="Exploração do Universo" description="Constelações, buracos negros e galáxias." />
      <h2 className="sr-only">Ferramentas</h2>
      <ToolGrid tools={toolsBySection("exploracao")} />
    </>
  );
}
