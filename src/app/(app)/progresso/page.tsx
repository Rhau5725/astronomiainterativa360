import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { ProgressSummary } from "@/components/app/progress-summary";

export const metadata: Metadata = { title: "Meu Progresso" };

export default function Page() {
  return (
    <>
      <PageHeader title="Meu Progresso" description="Fica salvo somente neste aparelho e navegador." />
      <ProgressSummary />
    </>
  );
}
