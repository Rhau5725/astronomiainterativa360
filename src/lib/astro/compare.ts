import { PLANETS, SOLAR_RADIUS_KM, SUN } from "./bodies";

export type SizedBody = { id: string; name: string; kind: string; diameterKm: number; approx: boolean; color: string; note: string; source: string };

const NASA = "https://nssdc.gsfc.nasa.gov/planetary/factsheet/";
const wiki = (page: string) => `https://en.wikipedia.org/wiki/${page}`;
const star = (id: string, name: string, radii: number, color: string, note: string, page: string, kind = "Estrela"): SizedBody =>
  ({ id, name, kind, diameterKm: 2 * radii * SOLAR_RADIUS_KM, approx: true, color, note, source: wiki(page) });
const colors: Record<string, string> = { mercurio: "#a8a29e", venus: "#e7c58b", terra: "#3b82c4", marte: "#c1572f", jupiter: "#c9a27a", saturno: "#dcc589", urano: "#8fd3d8", netuno: "#4f6fd6" };

export const BODIES: SizedBody[] = ([
  { id: "lua", name: "Lua", kind: "Satélite natural", diameterKm: 3475, approx: false, color: "#b8bcc6", note: "Único satélite natural da Terra.", source: NASA },
  ...PLANETS.map((p) => ({ id: p.id, name: p.name, kind: p.type, diameterKm: p.diameterKm, approx: false, color: colors[p.id], note: p.features, source: NASA })),
  { id: "sol", name: "Sol", kind: "Estrela (anã amarela)", diameterKm: SUN.diameterKm, approx: false, color: "#fbbf24", note: "Estrela da sequência principal no centro do Sistema Solar.", source: "https://arxiv.org/abs/1510.07674" },
  star("sirius-b", "Sirius B", 0.0081, "#dbeafe", "Anã branca, companheira de Sirius A. Menor que a Terra.", "Sirius", "Anã branca"),
  star("proxima", "Proxima Centauri", 0.154, "#f87171", "Anã vermelha, a estrela conhecida mais próxima do Sol.", "Proxima_Centauri", "Anã vermelha"),
  star("sirius-a", "Sirius A", 1.71, "#bfdbfe", "Estrela mais brilhante do céu noturno.", "Sirius"),
  star("vega", "Vega", 2.73, "#e0e7ff", "Gira rápido e é achatada: o valor é o raio equatorial; o polar é cerca de 2,42 raios solares.", "Vega"),
  star("arcturus", "Arcturus", 25.4, "#fdba74", "Gigante alaranjada na constelação do Boieiro.", "Arcturus", "Gigante"),
  star("aldebaran", "Aldebaran", 45.1, "#fb923c", "Gigante alaranjada na direção da constelação de Touro.", "Aldebaran", "Gigante"),
  star("rigel", "Rigel A", 74.1, "#93c5fd", "Supergigante azul de Órion. Estimativa de cerca de 67 a 80 raios solares, dependente da distância.", "Rigel", "Supergigante"),
  star("antares", "Antares A", 680, "#ef4444", "Supergigante vermelha do Escorpião. É pulsante: o raio varia em torno de ±19%.", "Antares", "Supergigante"),
  star("betelgeuse", "Betelgeuse", 764, "#f97316", "Supergigante vermelha de Órion. Estudos publicam valores que vão de cerca de 640 a mais de 1.000 raios solares.", "Betelgeuse", "Supergigante"),
] satisfies SizedBody[]).sort((a, b) => a.diameterKm - b.diameterKm);

export const body = (id: string) => BODIES.find((b) => b.id === id) ?? BODIES[0];
/** Posição 0–1 numa escala logarítmica de diâmetros. */
export const logPosition = (km: number) => {
  const min = Math.log10(1000);
  const max = Math.log10(2e9);
  return (Math.log10(km) - min) / (max - min);
};
