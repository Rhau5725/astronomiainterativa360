import { Heart } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/app/empty-state";
import { PageHeader } from "@/components/app/page-header";

export const metadata: Metadata = { title: "Favoritos" };

export default function Page() {
  return (
    <>
      <PageHeader title="Favoritos" description="Seus itens salvos." />
      <EmptyState icon={Heart} title="Nada salvo ainda">A opção de favoritar será liberada junto com os conteúdos.</EmptyState>
    </>
  );
}
