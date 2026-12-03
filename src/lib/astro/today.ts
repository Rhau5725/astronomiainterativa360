import { SYNODIC_DAYS, normalizeAge } from "./moon";

// Lua Nova de referência: 6 de janeiro de 2000, 18:14 UTC. Com o mês sinódico médio o erro pode chegar a cerca de um dia.
const NEW_MOON = Date.UTC(2000, 0, 6, 18, 14);
const MEAN_SYNODIC = 29.530589;

export function moonAge(time: number) {
  const days = (time - NEW_MOON) / 86_400_000;
  return normalizeAge((((days % MEAN_SYNODIC) + MEAN_SYNODIC) % MEAN_SYNODIC) * (SYNODIC_DAYS / MEAN_SYNODIC));
}

/** Dias até a próxima vez em que o ciclo chega à fração dada (0 = nova, 0,5 = cheia). */
export const daysUntil = (age: number, fraction: number) => normalizeAge(fraction * SYNODIC_DAYS - age);
