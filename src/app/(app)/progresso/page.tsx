import type { Metadata } from "next";
import { Achievements, Categories, Hero, Recent, Trail } from "@/components/app/dashboard";
import { PageHeader } from "@/components/app/page-header";

export const metadata: Metadata = { title: "Meu Progresso" };

export default function Page() {
  return (
    <>
      <PageHeader title="Meu Progresso" description="Fica salvo somente neste aparelho e navegador." />
      <Hero />
      <h2 className="mt-10 mb-4 text-lg font-semibold">Por categoria</h2>
      <Categories />
      <h2 className="mt-10 mb-4 text-lg font-semibold">Conquistas</h2>
      <Achievements />
      <h2 className="mt-10 mb-4 text-lg font-semibold">Trilha de aprendizado</h2>
      <Trail />
      <h2 className="mt-10 mb-4 text-lg font-semibold">Atividade recente</h2>
      <Recent />
    </>
  );
}
