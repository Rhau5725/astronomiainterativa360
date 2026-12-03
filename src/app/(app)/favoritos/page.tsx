import { Heart } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/app/empty-state";
import { PageHeader } from "@/components/app/page-header";
import { requireAccess } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Favoritos" };

export default async function Page() {
  await requireAccess();
  return (
    <>
      <PageHeader title="Favoritos" description="Seus itens salvos." />
      <EmptyState icon={Heart} title="Nada salvo ainda">A opção de favoritar será liberada junto com os conteúdos.</EmptyState>
    </>
  );
}
