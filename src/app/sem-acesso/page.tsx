import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { signOut } from "@/app/auth/actions";
import { AuthFrame } from "@/components/auth-frame";
import { Button } from "@/components/ui/button";
import { checkAccess } from "@/lib/auth/access";
import { requireUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Acesso não liberado" };

export default async function Page() {
  const { supabase, user } = await requireUser();
  if ((await checkAccess(supabase)) === "granted") redirect("/inicio");
  const support = process.env.NEXT_PUBLIC_SUPPORT_URL;
  return (
    <AuthFrame title="Acesso ainda não liberado" description={`Não encontramos uma compra ativa para ${user.email}.`}>
      <p className="mb-5 text-sm text-muted">Confira se este é o e-mail usado na compra. Se você acabou de pagar, aguarde alguns minutos e verifique novamente.</p>
      <div className="space-y-3">
        <Button asChild className="w-full"><Link href="/inicio" prefetch={false}>Verificar novamente</Link></Button>
        {support && <Button asChild variant="outline" className="w-full"><a href={support} target="_blank" rel="noreferrer">Falar com o suporte</a></Button>}
        <form action={signOut}><Button type="submit" variant="outline" className="w-full">Sair e usar outro e-mail</Button></form>
      </div>
    </AuthFrame>
  );
}
