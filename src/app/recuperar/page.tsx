import type { Metadata } from "next";
import Link from "next/link";
import { AuthFrame } from "@/components/auth-frame";
import { RecoverForm } from "./recover-form";

export const metadata: Metadata = { title: "Recuperar acesso" };

export default function Page() {
  return (
    <AuthFrame title="Recuperar acesso" description="Enviaremos um link para você criar uma nova senha.">
      <RecoverForm />
      <Link href="/entrar" className="mt-3 flex min-h-11 items-center justify-center text-sm text-primary-2 hover:underline">Voltar ao login</Link>
    </AuthFrame>
  );
}
