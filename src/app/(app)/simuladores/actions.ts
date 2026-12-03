"use server";

import { requireAccess } from "@/lib/auth/session";
import { TOOLS } from "@/lib/catalog";

export async function recordVisit(slug: string) {
  const { supabase } = await requireAccess();
  if (!TOOLS.some((t) => t.available && t.slug === slug)) return;
  const { error } = await supabase.rpc("record_tool_visit", { p_slug: slug });
  if (error) console.error("record_tool_visit", error.message);
}
