import { Trophy } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/app/empty-state";
import { PageHeader } from "@/components/app/page-header";

export const metadata: Metadata = { title: "Desafios e Quizzes" };

export default function Page() {
  return (
    <>
      <PageHeader title="Desafios e Quizzes" description="Teste seus conhecimentos por categoria." />
      <EmptyState icon={Trophy} title="Quizzes em desenvolvimento">As perguntas passarão por revisão científica antes de serem publicadas.</EmptyState>
    </>
  );
}
