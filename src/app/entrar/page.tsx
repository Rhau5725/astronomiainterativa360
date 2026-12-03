import type { Metadata } from "next";
import { AuthFrame } from "@/components/auth-frame";
import { safeNext } from "@/lib/auth/redirect";
import { supabaseEnv } from "@/lib/supabase/env";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Entrar" };
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <AuthFrame title="Acesse sua conta" description="Use o mesmo e-mail informado na compra.">
      {supabaseEnv()
        ? <LoginForm next={safeNext(next)} />
        : <p role="alert" className="text-sm text-danger">O acesso ainda não foi configurado. Siga a seção “Configurar o Supabase” do README.</p>}
    </AuthFrame>
  );
}
