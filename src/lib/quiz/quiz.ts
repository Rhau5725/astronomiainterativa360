import { CATEGORIES, type Level } from "./questions";

export type Question = { id: string; level: Level; text: string; answer: string; options: string[]; explanation: string };
export type Attempt = { cat: string; level: Level | 0; score: number; total: number; correct: string[]; at: string };

function shuffle<T>(list: T[], random: () => number): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Perguntas de uma categoria (nível 0 = todos), com ordem e alternativas embaralhadas. */
export function buildQuiz(cat: string, level: Level | 0, random: () => number = Math.random): Question[] {
  const rows = CATEGORIES.find((c) => c.id === cat)?.rows ?? [];
  return shuffle(
    rows.map((r, i) => ({ id: `${cat}-${i}`, level: r[0], text: r[1], answer: r[2], options: shuffle([r[2], r[3], r[4], r[5]], random), explanation: r[6] }))
      .filter((q) => level === 0 || q.level === level),
    random,
  );
}

export function parseAttempts(raw: string | null): Attempt[] {
  try {
    const data: unknown = JSON.parse(raw ?? "[]");
    if (!Array.isArray(data)) return [];
    return data.filter((a): a is Attempt => typeof a?.cat === "string" && typeof a?.score === "number" && typeof a?.total === "number" && Array.isArray(a?.correct) && typeof a?.at === "string");
  } catch {
    return [];
  }
}

/** Perguntas distintas já acertadas em uma categoria. */
export const mastered = (attempts: Attempt[], cat: string) => new Set(attempts.filter((a) => a.cat === cat).flatMap((a) => a.correct)).size;
