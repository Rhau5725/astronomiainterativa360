import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { Quizzes } from "@/components/app/quiz";

export const metadata: Metadata = { title: "Desafios e Quizzes" };

export default function Page() {
  return (
    <>
      <PageHeader title="Desafios e Quizzes" description="Teste seus conhecimentos, veja a explicação de cada resposta e refaça quando quiser." />
      <Quizzes />
    </>
  );
}
