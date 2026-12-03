import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/app/page-header";
import { ToolGrid } from "@/components/app/tool-grid";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requireAccess } from "@/lib/auth/session";
import { ACHIEVEMENTS, TOOLS } from "@/lib/catalog";
import { getProgress } from "@/lib/progress";

export const metadata: Metadata = { title: "Início" };

export default async function Page() {
  const { supabase, user } = await requireAccess();
  const progress = await getProgress(supabase, user.id);
  const available = TOOLS.filter((t) => t.available).length;
  const stats = [
    ["Simulações disponíveis", `${available} de ${TOOLS.length}`],
    ["Ferramentas exploradas", `${progress.percent}%`],
    ["Última ferramenta usada", progress.lastTool ?? "Nenhuma ainda"],
    ["Quizzes realizados", String(progress.quizzes)],
    ["Conquistas desbloqueadas", `${progress.achievements.length} de ${ACHIEVEMENTS.length}`],
  ];

  return (
    <>
      <PageHeader title="Pronto para explorar o Universo?"
        description="Explore fenômenos astronômicos, realize simulações e descubra o Universo de uma maneira completamente interativa." />
      <Button asChild className="w-full sm:w-auto">
        <Link href={progress.lastHref ?? "/simuladores"}>Continuar explorando <ArrowRight className="size-4" aria-hidden /></Link>
      </Button>

      <dl className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-5">
        {stats.map(([label, value]) => (
          <Card key={label} className="flex flex-col justify-between gap-2 p-4 last:col-span-2 lg:last:col-span-1">
            <dt className="text-xs text-muted">{label}</dt>
            <dd className="font-display text-xl font-semibold">{value}</dd>
          </Card>
        ))}
      </dl>

      <h2 className="mt-10 mb-4 text-lg font-semibold">Acesso rápido</h2>
      <ToolGrid tools={TOOLS.slice(0, 6)} />
    </>
  );
}
