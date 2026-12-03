import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthFrame } from "@/components/auth-frame";
import { ConfirmForm } from "./confirm-form";

export const metadata: Metadata = { title: "Confirmar acesso" };

// O token só é consumido no clique: verificadores de e-mail que abrem o link não o gastam.
export default async function Page({ searchParams }: { searchParams: Promise<{ token_hash?: string; type?: string }> }) {
  const { token_hash, type } = await searchParams;
  if (!token_hash) redirect("/entrar");
  return (
    <AuthFrame title="Quase lá" description="Toque no botão para confirmar que é você.">
      <ConfirmForm tokenHash={token_hash} type={type ?? "email"} />
    </AuthFrame>
  );
}
