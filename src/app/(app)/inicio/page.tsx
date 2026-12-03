import type { Metadata } from "next";
import { Achievements, Categories, Hero, MoonToday, Recent, Trail } from "@/components/app/dashboard";
import { PageHeader } from "@/components/app/page-header";
import { ToolGrid } from "@/components/app/tool-grid";
import { TOOLS } from "@/lib/catalog";

export const metadata: Metadata = { title: "Início" };

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="mb-4 text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export default function Page() {
  return (
    <>
      <PageHeader title="Pronto para explorar o Universo?"
        description="Explore fenômenos astronômicos, realize simulações e descubra o Universo de uma maneira completamente interativa." />
      <Hero />
      <div className="mt-4"><MoonToday /></div>
      <div className="grid gap-x-4 lg:grid-cols-2">
        <Block title="Progresso por categoria"><Categories /></Block>
        <Block title="Atividade recente"><Recent /></Block>
      </div>
      <Block title="Todas as ferramentas"><ToolGrid tools={TOOLS} /></Block>
      <Block title="Trilha de aprendizado"><Trail /></Block>
      <Block title="Conquistas"><Achievements /></Block>
    </>
  );
}
