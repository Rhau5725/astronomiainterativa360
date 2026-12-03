import { AU_KM, PLANETS } from "./bodies";

export const LIGHT_KMS = 299_792.458;
export const LY_KM = 9.4607304725808e12;

export type Target = { id: string; name: string; km: number; group: string; note?: string };

const NASA = "Sistema Solar";
export const TARGETS: Target[] = [
  { id: "lua", name: "Terra → Lua", km: 384_400, group: NASA, note: "Distância média." },
  { id: "sol", name: "Terra → Sol", km: AU_KM, group: NASA, note: "1 unidade astronômica (UA)." },
  ...PLANETS.filter((p) => p.id !== "terra").map((p) => ({
    id: p.id, name: `Sol → ${p.name}`, km: p.distanceMkm * 1e6, group: NASA, note: "Distância média ao Sol; a distância até a Terra varia ao longo do ano.",
  })),
  { id: "proxima", name: "Próxima Centauri", km: 4.24 * LY_KM, group: "Estrelas próximas", note: "Estrela conhecida mais próxima do Sol." },
  { id: "alfa", name: "Alfa Centauri A e B", km: 4.37 * LY_KM, group: "Estrelas próximas" },
  { id: "sirius", name: "Sírius", km: 8.6 * LY_KM, group: "Estrelas próximas", note: "A estrela mais brilhante do céu noturno." },
  { id: "centro", name: "Centro da Via Láctea", km: 26_000 * LY_KM, group: "Galáxias", note: "Valor aproximado." },
  { id: "diametro", name: "Diâmetro da Via Láctea", km: 100_000 * LY_KM, group: "Galáxias", note: "Aproximado: a galáxia não tem borda nítida." },
  { id: "andromeda", name: "Galáxia de Andrômeda", km: 2.5e6 * LY_KM, group: "Galáxias", note: "Aproximadamente 2,5 milhões de anos-luz." },
];

export type Speed = { id: string; name: string; kms: number; real: boolean };
export const SPEEDS: Speed[] = [
  { id: "carro", name: "Carro a 100 km/h", kms: 100 / 3600, real: true },
  { id: "aviao", name: "Avião a 900 km/h", kms: 900 / 3600, real: true },
  { id: "voyager", name: "Voyager 1 (≈ 17 km/s)", kms: 17, real: true },
  { id: "parker", name: "Parker Solar Probe no pico (≈ 192 km/s)", kms: 192, real: true },
  { id: "dezc", name: "10% da luz (hipotética)", kms: LIGHT_KMS * 0.1, real: false },
  { id: "luz", name: "Velocidade da luz (só a luz)", kms: LIGHT_KMS, real: false },
];

export function duration(seconds: number) {
  const f = (v: number) => v.toLocaleString("pt-BR", { maximumSignificantDigits: 3 });
  if (seconds < 120) return `${f(seconds)} segundos`;
  if (seconds < 7200) return `${f(seconds / 60)} minutos`;
  if (seconds < 172_800) return `${f(seconds / 3600)} horas`;
  const days = seconds / 86_400;
  if (days < 730) return `${f(days)} dias`;
  const years = days / 365.25;
  if (years < 1e4) return `${f(years)} anos`;
  if (years < 1e6) return `${f(years / 1e3)} mil anos`;
  if (years < 1e9) return `${f(years / 1e6)} milhões de anos`;
  return `${f(years / 1e9)} bilhões de anos`;
}
