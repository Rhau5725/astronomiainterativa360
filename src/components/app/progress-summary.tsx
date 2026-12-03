"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TOOLS } from "@/lib/catalog";
import { parseVisits, readStoredVisits, summarize } from "@/lib/progress";

const subscribe = (notify: () => void) => {
  window.addEventListener("storage", notify);
  return () => window.removeEventListener("storage", notify);
};

export function ProgressSummary() {
  const raw = useSyncExternalStore(subscribe, readStoredVisits, () => null);
  const progress = summarize(parseVisits(raw), 0, []);
  const available = TOOLS.filter((t) => t.available).length;
  const stats = [
    ["Simulações disponíveis", `${available} de ${TOOLS.length}`],
    ["Ferramentas exploradas", `${progress.percent}%`],
    ["Última ferramenta usada", progress.lastTool ?? "Nenhuma ainda"],
  ];
  return (
    <>
      <Button asChild className="w-full sm:w-auto">
        <Link href={progress.lastHref ?? "/simuladores"}>Continuar explorando <ArrowRight className="size-4" aria-hidden /></Link>
      </Button>
      <dl className="mt-6 grid gap-3 sm:grid-cols-3">
        {stats.map(([label, value]) => (
          <Card key={label} className="flex flex-col justify-between gap-2 p-4">
            <dt className="text-xs text-muted">{label}</dt>
            <dd className="font-display text-xl font-semibold">{value}</dd>
          </Card>
        ))}
      </dl>
    </>
  );
}
