import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { applyRemember, REMEMBER_COOKIE } from "@/lib/auth/remember";
import { supabaseEnv } from "./env";

export async function createClient(rememberOverride?: boolean) {
  // cookies() vem primeiro para que nenhuma página com sessão seja gerada como estática no build.
  const store = await cookies();
  const env = supabaseEnv();
  if (!env) return null;
  const remember = rememberOverride ?? store.get(REMEMBER_COOKIE)?.value !== "0";

  return createServerClient(env.url, env.key, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          for (const { name, value, options } of list) store.set(name, value, applyRemember(options, remember));
        } catch {
          // Server Components não podem gravar cookies; o proxy renova a sessão.
        }
      },
    },
  });
}
