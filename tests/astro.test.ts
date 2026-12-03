import { describe, expect, it } from "vitest";
import { PLANETS } from "@/lib/astro/bodies";
import { body, BODIES, logPosition } from "@/lib/astro/compare";
import { lunarType, moonLatitude, moonRadiusDeg, obscuration, PENUMBRA_KM, solarType, UMBRA_KM } from "@/lib/astro/eclipse";
import { illumination, litPath, PHASES, phaseIndex, SYNODIC_DAYS } from "@/lib/astro/moon";
import { existsSync } from "node:fs";
import { achievements, TRAIL } from "@/lib/achievements";
import { clockRate, schwarzschildKm, tidalAtHorizon } from "@/lib/astro/blackhole";
import { duration, LIGHT_KMS, TARGETS } from "@/lib/astro/distances";
import { jumpHeight, weightN, WORLDS } from "@/lib/astro/gravity";
import { circularKms, elements, escapeKms, trajectory } from "@/lib/astro/orbit";
import { daylightHours, declination, season, sunDistance } from "@/lib/astro/seasons";
import { center, CONSTELLATIONS, LINES, project, STARS } from "@/lib/astro/sky";
import { fateFor } from "@/lib/astro/stellar";
import { moonAge } from "@/lib/astro/today";
import { CATEGORIES } from "@/lib/quiz/questions";
import { buildQuiz, mastered, parseAttempts } from "@/lib/quiz/quiz";
import { TOOLS } from "@/lib/catalog";
import { addVisit, parseVisits, summarize } from "@/lib/progress";

describe("planetas", () => {
  it("são oito, em ordem de distância, obedecendo à 3ª lei de Kepler", () => {
    expect(PLANETS).toHaveLength(8);
    const k = PLANETS.map((p) => p.periodDays ** 2 / p.distanceMkm ** 3);
    for (const value of k) expect(value / k[2]).toBeCloseTo(1, 1);
    expect([...PLANETS].sort((a, b) => a.distanceMkm - b.distanceMkm)).toEqual(PLANETS);
  });
});

describe("fases da Lua", () => {
  it("percorre as oito fases na ordem", () => {
    expect(PHASES.map((_, i) => phaseIndex((i * SYNODIC_DAYS) / 8))).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    expect(phaseIndex(SYNODIC_DAYS - 0.2)).toBe(0);
  });
  it("ilumina 0%, 50% e 100% nos momentos certos", () => {
    expect(illumination(0)).toBeCloseTo(0);
    expect(illumination(SYNODIC_DAYS / 4)).toBeCloseTo(0.5);
    expect(illumination(SYNODIC_DAYS / 2)).toBeCloseTo(1);
  });
  it("a crescente aparece à esquerda no Sul e à direita no Norte", () => {
    expect(litPath(4, 90, true).litOnRight).toBe(false);
    expect(litPath(4, 90, false).litOnRight).toBe(true);
    expect(litPath(25, 90, true).litOnRight).toBe(true);
  });
});

describe("eclipses", () => {
  it("distingue total, anular, parcial e nenhum", () => {
    expect(solarType(0, moonRadiusDeg(363_000))).toBe("total");
    expect(solarType(0, moonRadiusDeg(405_000))).toBe("anular");
    expect(solarType(0.3, moonRadiusDeg(384_400))).toBe("parcial");
    expect(solarType(0.8, moonRadiusDeg(384_400))).toBe("nenhum");
  });
  it("calcula a área encoberta", () => {
    expect(obscuration(0, 0.28)).toBe(1);
    expect(obscuration(1, 0.26)).toBe(0);
    expect(obscuration(0.2666, 0.2666)).toBeCloseTo(0.391, 3);
  });
  it("usa sombras com os tamanhos esperados", () => {
    expect(UMBRA_KM).toBeGreaterThan(4500); expect(UMBRA_KM).toBeLessThan(4700);
    expect(PENUMBRA_KM).toBeGreaterThan(8100); expect(PENUMBRA_KM).toBeLessThan(8300);
    expect([0, 4600, 7500, 11_000].map(lunarType)).toEqual(["total", "parcial", "penumbral", "nenhum"]);
  });
  it("a Lua se afasta da eclíptica no máximo 5,145°", () => {
    expect(moonLatitude(0)).toBeCloseTo(0);
    expect(moonLatitude(90)).toBeCloseTo(5.145);
  });
});

describe("comparador", () => {
  it("calcula proporções conhecidas", () => {
    expect(body("jupiter").diameterKm / body("terra").diameterKm).toBeCloseTo(11.2, 1);
    expect(body("sol").diameterKm / body("terra").diameterKm).toBeCloseTo(109, 0);
  });
  it("todos cabem na escala logarítmica e têm fonte", () => {
    for (const item of BODIES) {
      expect(logPosition(item.diameterKm)).toBeGreaterThan(0);
      expect(logPosition(item.diameterKm)).toBeLessThan(1);
      expect(item.source).toMatch(/^https:/);
    }
  });
});

describe("progresso", () => {
  it("começa zerado", () => {
    expect(summarize([])).toEqual({ percent: 0, explored: [], lastTool: null, lastHref: null, recent: [], unlocked: 0 });
    expect(achievements([], []).every((a) => a.done === 0)).toBe(true);
  });
  it("usa a visita mais recente", () => {
    const result = summarize([
      { tool_slug: "eclipses", last_opened_at: "2026-01-02T00:00:00Z" },
      { tool_slug: "comparador", last_opened_at: "2026-01-01T00:00:00Z" },
    ]);
    expect(result.lastHref).toBe("/simuladores/eclipses");
    expect(result.percent).toBe(15);
    expect(result.unlocked).toBe(1);
  });
  it("a trilha cobre todas as ferramentas uma única vez", () => {
    expect(TRAIL.flatMap((l) => l.slugs).sort()).toEqual(TOOLS.map((t) => t.slug).sort());
  });
});

describe("progresso salvo no aparelho", () => {
  it("ignora conteúdo inválido", () => {
    for (const raw of [null, "x", "{}", "[null,1]"]) expect(parseVisits(raw)).toEqual([]);
  });
  it("não duplica a ferramenta", () => {
    expect(addVisit(addVisit([], "eclipses", "a"), "eclipses", "b")).toEqual([{ tool_slug: "eclipses", last_opened_at: "b" }]);
  });
});

describe("catálogo", () => {
  it("só anuncia como disponível o que tem página", () => {
    for (const t of TOOLS.filter((t) => t.available)) expect(existsSync(`src/app/(app)/${t.section}/${t.slug}/page.tsx`), t.slug).toBe(true);
  });
});

describe("gravidade e distâncias", () => {
  it("calcula peso e salto", () => {
    expect(weightN(70, 9.8)).toBeCloseTo(686);
    expect(WORLDS).toHaveLength(9);
    expect(jumpHeight(40, 1.6)).toBeCloseTo(245);
  });
  it("a luz do Sol leva cerca de 8 minutos", () => {
    const sun = TARGETS.find((t) => t.id === "sol")!;
    expect(sun.km / LIGHT_KMS).toBeCloseTo(499, 0);
    expect(duration(499)).toBe("8,32 minutos");
  });
});

describe("estações", () => {
  it("solstícios, equinócios e hemisférios", () => {
    expect(declination(172)).toBeCloseTo(23.44, 0);
    expect(declination(355)).toBeCloseTo(-23.44, 0);
    expect(daylightHours(-23.5, declination(80))).toBeCloseTo(12);
    expect(daylightHours(-23.5, declination(355))).toBeGreaterThan(13);
    expect(season(10, true)).toBe("Verão");
    expect(season(10, false)).toBe("Inverno");
    expect(sunDistance(3)).toBeLessThan(sunDistance(185));
  });
});

describe("órbitas", () => {
  const base = { mass: 1, r: 1, angle: 0 };
  it("velocidades conhecidas", () => {
    expect(circularKms(1, 1)).toBeCloseTo(29.8, 1);
    expect(escapeKms(1, 1)).toBeCloseTo(42.1, 1);
  });
  it("classifica e integra de forma estável", () => {
    expect(elements({ ...base, kms: circularKms(1, 1) }).kind).toBe("circular");
    expect(elements({ ...base, kms: 36 }).kind).toBe("eliptica");
    expect(elements({ ...base, kms: 45 }).kind).toBe("escape");
    expect(elements({ ...base, kms: 5 }).kind).toBe("colisao");
    const path = trajectory({ ...base, kms: circularKms(1, 1) });
    for (const p of path) expect(Math.hypot(p.x, p.y)).toBeCloseTo(1, 2);
    expect(path.at(-1)!.t).toBeCloseTo(1, 1);
  });
});

describe("estrelas e buracos negros", () => {
  it("o destino depende da massa", () => {
    expect([0.05, 0.2, 1, 15, 40].map((m) => fateFor(m).id)).toEqual(["marrom", "vermelha", "branca", "neutrons", "buraco"]);
  });
  it("calcula o raio de Schwarzschild e o ritmo do relógio", () => {
    expect(schwarzschildKm(10)).toBeCloseTo(29.5, 1);
    expect(clockRate(2)).toBeCloseTo(Math.SQRT1_2);
    expect(tidalAtHorizon(10) / 9.8).toBeGreaterThan(1e7);
    expect(tidalAtHorizon(4.3e6)).toBeLessThan(0.01);
  });
});

describe("céu", () => {
  it("tem dados das dez constelações e estrelas conhecidas", () => {
    for (const c of CONSTELLATIONS) expect(LINES[c.id].length).toBeGreaterThan(0);
    expect(center("Cru")[1]).toBeLessThan(-55);
    expect(STARS.find((s) => s.name === "Sirius")!.dec).toBeCloseTo(-16.7, 0);
    expect(project(100, -20, 100, -20, 5)).toEqual([-0, -0]);
    expect(project(110, 0, 100, 0, 5)![0]).toBeLessThan(0);
  });
});

describe("Lua de hoje", () => {
  it("coincide com Lua Cheia conhecida (13/01/2025) com folga de um dia", () => {
    expect(Math.abs(moonAge(Date.UTC(2025, 0, 13, 22, 27)) - 14.77)).toBeLessThan(1);
  });
});

describe("quizzes", () => {
  const rows = CATEGORIES.flatMap((c) => c.rows);
  it("tem ao menos 100 perguntas sem repetição, com 4 opções distintas", () => {
    expect(rows.length).toBeGreaterThanOrEqual(100);
    expect(new Set(rows.map((r) => r[1])).size).toBe(rows.length);
    for (const r of rows) expect(new Set(r.slice(2, 6)).size, r[1]).toBe(4);
    for (const c of CATEGORIES) for (const level of [1, 2, 3]) expect(c.rows.filter((r) => r[0] === level), c.id).toHaveLength(4);
  });
  it("embaralha sem perder a resposta certa", () => {
    for (const q of buildQuiz("lua", 0)) expect(q.options).toContain(q.answer);
    expect(buildQuiz("lua", 2)).toHaveLength(4);
  });
  it("conta cada acerto uma vez e ignora dados inválidos", () => {
    const a = { cat: "lua", level: 1 as const, score: 1, total: 4, correct: ["lua-0"], at: "x" };
    expect(mastered([a, a], "lua")).toBe(1);
    expect(parseAttempts('[1,{"cat":"lua"}]')).toEqual([]);
  });
  it("a trilha aponta para categorias existentes", () => {
    for (const id of TRAIL.flatMap((l) => l.quizzes)) expect(CATEGORIES.some((c) => c.id === id), id).toBe(true);
  });
});
