import type { Metadata } from "next";
import { signOut } from "@/app/auth/actions";
import { PageHeader } from "@/components/app/page-header";
import { PasswordForm } from "@/components/password-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requireAccess } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Minha Conta" };

export default async function Page() {
  const { user } = await requireAccess();
  return (
    <>
      <PageHeader title="Minha Conta" description="Dados de acesso e segurança." />
      <div className="grid max-w-md gap-4">
        <Card>
          <h2 className="text-sm text-muted">E-mail</h2>
          <p className="mt-1 break-all">{user.email}</p>
          <p className="mt-3 text-sm text-accent">Acesso ativo · pagamento único, sem mensalidade</p>
        </Card>
        <Card>
          <h2 className="mb-4 font-semibold">Definir ou trocar senha</h2>
          <PasswordForm />
        </Card>
        <form action={signOut}><Button type="submit" variant="outline" className="w-full">Sair da conta</Button></form>
      </div>
    </>
  );
}
