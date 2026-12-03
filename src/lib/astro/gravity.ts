import { PLANETS } from "./bodies";

export type World = { id: string; name: string; gravity: number; solid: boolean };

// NASA Planetary Fact Sheet. Nos gigantes, g é referido ao nível de pressão de 1 bar.
export const WORLDS: World[] = [
  ...PLANETS.map((p) => ({ id: p.id, name: p.name, gravity: p.gravity, solid: p.type === "Rochoso" })),
  { id: "lua", name: "Lua", gravity: 1.6, solid: true },
];

export const EARTH_G = 9.8;
export const weightN = (massKg: number, g: number) => massKg * g;
export const fallSeconds = (heightM: number, g: number) => Math.sqrt((2 * heightM) / g);
/** Mesma velocidade de impulso: a altura do salto é inversamente proporcional à gravidade. */
export const jumpHeight = (earthHeightM: number, g: number) => (earthHeightM * EARTH_G) / g;
