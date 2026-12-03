import type { Metadata } from "next";
import { Favorites } from "@/components/app/favorites";
import { PageHeader } from "@/components/app/page-header";

export const metadata: Metadata = { title: "Favoritos" };

export default function Page() {
  return (
    <>
      <PageHeader title="Favoritos" description="Seus itens salvos neste aparelho." />
      <Favorites />
    </>
  );
}
