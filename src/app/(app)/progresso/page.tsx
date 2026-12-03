import { ChartNoAxesColumn } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/app/empty-state";
import { PageHeader } from "@/components/app/page-header";
import { requireAccess } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Meu Progresso" };

export default async function Page() {
  await requireAccess();
  return (
    <>
      <PageHeader title="Meu Progresso" description="Seu aprendizado, registrado a partir do que você fizer." />
      <EmptyState icon={ChartNoAxesColumn} title="Nenhuma atividade ainda">O registro de ferramentas, quizzes e conquistas está em desenvolvimento.</EmptyState>
    </>
  );
}
