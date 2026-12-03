import { achievements } from "./achievements";
import { TOOLS } from "./catalog";

export type Progress = { percent: number; explored: string[]; lastTool: string | null; lastHref: string | null; recent: Visit[]; unlocked: number };
export type Visit = { tool_slug: string; last_opened_at: string };

export function summarize(visits: Visit[], marks: string[] = []): Progress {
  const recent = visits
    .filter((v) => TOOLS.some((t) => t.slug === v.tool_slug && t.available))
    .sort((a, b) => Date.parse(b.last_opened_at) - Date.parse(a.last_opened_at));
  const explored = recent.map((v) => v.tool_slug);
  const last = TOOLS.find((t) => t.slug === explored[0]);
  return {
    percent: Math.round((explored.length / TOOLS.length) * 100),
    explored,
    lastTool: last?.name ?? null,
    lastHref: last ? `/${last.section}/${last.slug}` : null,
    recent,
    unlocked: achievements(explored, marks).filter((a) => a.done >= a.total).length,
  };
}

// Sem login: o progresso fica no próprio aparelho.
export const VISITS = "ai360-visitas";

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

export function saveVisit(slug: string) {
  try {
    localStorage.setItem(VISITS, JSON.stringify(addVisit(parseVisits(localStorage.getItem(VISITS)), slug, new Date().toISOString())));
  } catch { /* armazenamento bloqueado: o site funciona sem salvar */ }
}
