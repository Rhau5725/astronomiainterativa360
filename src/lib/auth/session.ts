import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { checkAccess } from "./access";

export const requireUser = cache(async () => {
  const supabase = await createClient();
  if (!supabase) redirect("/entrar");
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/entrar");
  return { supabase, user };
});

/** Chamar em TODA página ou ação premium: o layout sozinho não basta. */
export const requireAccess = cache(async () => {
  const session = await requireUser();
  const state = await checkAccess(session.supabase);
  if (state === "unavailable") throw new Error("Não foi possível verificar o seu acesso.");
  if (state === "denied") redirect("/sem-acesso");
  return session;
});
