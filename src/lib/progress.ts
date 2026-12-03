import type { SupabaseClient } from "@supabase/supabase-js";
import { TOOLS } from "./catalog";

export type Progress = { percent: number; lastTool: string | null; lastHref: string | null; quizzes: number; achievements: string[] };
export type Visit = { tool_slug: string; last_opened_at: string };

export function summarize(visits: Visit[], quizzes: number, achievements: string[]): Progress {
  const known = visits
    .filter((v) => TOOLS.some((t) => t.slug === v.tool_slug && t.available))
    .sort((a, b) => Date.parse(b.last_opened_at) - Date.parse(a.last_opened_at));
  const last = TOOLS.find((t) => t.slug === known[0]?.tool_slug);
  return {
    percent: Math.round((known.length / TOOLS.length) * 100),
    lastTool: last?.name ?? null,
    lastHref: last ? `/${last.section}/${last.slug}` : null,
    quizzes,
    achievements,
  };
}

export async function getProgress(supabase: SupabaseClient, userId: string): Promise<Progress> {
  const [visits, quizzes, achievements] = await Promise.all([
    supabase.from("user_progress").select("tool_slug, last_opened_at").eq("user_id", userId),
    supabase.from("quiz_attempts").select("id", { count: "exact", head: true }).eq("user_id", userId).not("completed_at", "is", null),
    supabase.from("user_achievements").select("achievement_slug").eq("user_id", userId),
  ]);
  const error = visits.error ?? quizzes.error ?? achievements.error;
  if (error) throw new Error("Não foi possível carregar o seu progresso.");
  return summarize(visits.data ?? [], quizzes.count ?? 0, (achievements.data ?? []).map((a) => a.achievement_slug));
}
