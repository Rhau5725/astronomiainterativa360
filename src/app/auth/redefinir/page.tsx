import type { Metadata } from "next";
import Link from "next/link";
import { AuthFrame } from "@/components/auth-frame";
import { PasswordForm } from "@/components/password-form";
import { requireUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Nova senha" };

export default async function Page() {
  await requireUser();
  return (
    <AuthFrame title="Criar nova senha" description="Escolha uma senha só sua.">
      <PasswordForm />
      <Link href="/inicio" className="mt-3 flex min-h-11 items-center justify-center text-sm text-primary-2 hover:underline">Ir para a plataforma</Link>
    </AuthFrame>
  );
}
