"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { REMEMBER_COOKIE } from "@/lib/auth/remember";
import { safeNext } from "@/lib/auth/redirect";
import { requireUser } from "@/lib/auth/session";
import { isEmail, passwordProblem } from "@/lib/auth/validation";
import { createClient } from "@/lib/supabase/server";
import type { FormState } from "@/lib/auth/form-state";

const NOT_CONFIGURED: FormState = { error: "O sistema de acesso ainda não foi configurado." };

const text = (form: FormData, key: string) => String(form.get(key) ?? "").trim();

async function saveRemember(remember: boolean) {
  (await cookies()).set(REMEMBER_COOKIE, remember ? "1" : "0", {
    path: "/", sameSite: "lax", httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    ...(remember ? { maxAge: 60 * 60 * 24 * 400 } : {}),
  });
}

export async function signInWithPassword(_: FormState, form: FormData): Promise<FormState> {
  const email = text(form, "email").toLowerCase();
  const password = String(form.get("password") ?? "");
  if (!isEmail(email) || !password) return { error: "Informe seu e-mail e sua senha." };

  const remember = form.get("remember") === "on";
  const supabase = await createClient(remember);
  if (!supabase) return NOT_CONFIGURED;
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    return { error: error.status === 429
      ? "Muitas tentativas. Aguarde alguns minutos."
      : "E-mail ou senha incorretos. No primeiro acesso, use o link por e-mail." };
  }
  await saveRemember(remember);
  redirect(safeNext(form.get("next")));
}

export async function sendMagicLink(_: FormState, form: FormData): Promise<FormState> {
  const email = text(form, "email").toLowerCase();
  if (!isEmail(email)) return { error: "Informe um e-mail válido." };

  const remember = form.get("remember") === "on";
  const supabase = await createClient(remember);
  if (!supabase) return NOT_CONFIGURED;
  await saveRemember(remember);
  const { error } = await supabase.auth.signInWithOtp({ email });
  if (error) {
    return { error: error.status === 429
      ? "Aguarde um pouco antes de pedir outro link."
      : "Não foi possível enviar o link agora. Tente novamente." };
  }
  return { success: "Link enviado. Abra seu e-mail e confira também a caixa de spam." };
}

export async function requestRecovery(_: FormState, form: FormData): Promise<FormState> {
  const email = text(form, "email").toLowerCase();
  if (!isEmail(email)) return { error: "Informe um e-mail válido." };
  const supabase = await createClient();
  if (!supabase) return NOT_CONFIGURED;
  const { error } = await supabase.auth.resetPasswordForEmail(email);
  if (error?.status === 429) return { error: "Aguarde um pouco antes de tentar novamente." };
  if (error) return { error: "Não foi possível enviar agora. Tente novamente." };
  // Mensagem neutra: não revela se o e-mail está cadastrado.
  return { success: "Se houver uma conta com esse e-mail, você receberá as instruções." };
}

export async function confirmEmailLink(_: FormState, form: FormData): Promise<FormState> {
  const token_hash = text(form, "token_hash");
  const type = text(form, "type") === "recovery" ? "recovery" : "email";
  if (!token_hash) return { error: "Link inválido." };
  const supabase = await createClient();
  if (!supabase) return NOT_CONFIGURED;
  const { error } = await supabase.auth.verifyOtp({ type, token_hash });
  if (error) return { error: "Este link expirou ou já foi usado. Peça um novo." };
  redirect(type === "recovery" ? "/auth/redefinir" : "/inicio");
}

export async function updatePassword(_: FormState, form: FormData): Promise<FormState> {
  const password = String(form.get("password") ?? "");
  const problem = passwordProblem(password, String(form.get("confirm") ?? ""));
  if (problem) return { error: problem };
  const { supabase } = await requireUser();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: "Não foi possível salvar. Use uma senha diferente ou entre novamente." };
  return { success: "Senha salva." };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase?.auth.signOut({ scope: "local" });
  (await cookies()).delete(REMEMBER_COOKIE);
  redirect("/entrar");
}
