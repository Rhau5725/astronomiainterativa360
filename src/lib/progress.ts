import { ACHIEVEMENTS, TOOLS } from "./catalog";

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
    achievements: achievements.filter((a) => (ACHIEVEMENTS as readonly string[]).includes(a)),
  };
}

// Sem login: o progresso fica no próprio aparelho.
const KEY = "ai360-visitas";

export function parseVisits(raw: string | null): Visit[] {
  try {
    const data: unknown = JSON.parse(raw ?? "[]");
    if (!Array.isArray(data)) return [];
    return data.filter((v): v is Visit => typeof v?.tool_slug === "string" && typeof v?.last_opened_at === "string");
  } catch {
    return [];
  }
}

export const addVisit = (visits: Visit[], slug: string, at: string): Visit[] =>
  [...visits.filter((v) => v.tool_slug !== slug), { tool_slug: slug, last_opened_at: at }];

export function readStoredVisits() {
  try { return localStorage.getItem(KEY); } catch { return null; }
}

export function saveVisit(slug: string) {
  try {
    localStorage.setItem(KEY, JSON.stringify(addVisit(parseVisits(readStoredVisits()), slug, new Date().toISOString())));
  } catch { /* armazenamento bloqueado: o site funciona sem salvar */ }
}
