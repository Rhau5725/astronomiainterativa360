import { describe, expect, it } from "vitest";
import { PLANETS } from "@/lib/astro/bodies";
import { body, BODIES, logPosition } from "@/lib/astro/compare";
import { lunarType, moonLatitude, moonRadiusDeg, obscuration, PENUMBRA_KM, solarType, UMBRA_KM } from "@/lib/astro/eclipse";
import { illumination, litPath, PHASES, phaseIndex, SYNODIC_DAYS } from "@/lib/astro/moon";
import { existsSync } from "node:fs";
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
    expect(summarize([], 0, [])).toEqual({ percent: 0, lastTool: null, lastHref: null, quizzes: 0, achievements: [] });
  });
  it("usa a visita mais recente", () => {
    const result = summarize([
      { tool_slug: "eclipses", last_opened_at: "2026-01-02T00:00:00Z" },
      { tool_slug: "comparador", last_opened_at: "2026-01-01T00:00:00Z" },
    ], 0, []);
    expect(result.lastHref).toBe("/simuladores/eclipses");
    expect(result.percent).toBe(15);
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
