export const SYNODIC_DAYS = 29.53;
const QUARTER = SYNODIC_DAYS / 4;

export type Phase = { name: string; text: string; sky: string };

export const PHASES: Phase[] = [
  { name: "Lua Nova", text: "A Lua está aproximadamente na direção do Sol. O lado iluminado fica voltado para longe de nós.", sky: "Nasce e se põe junto com o Sol; em geral não é visível." },
  { name: "Lua Crescente", text: "Uma pequena parte do lado iluminado começa a aparecer e aumenta a cada dia.", sky: "Visível no fim da tarde e começo da noite, no lado oeste." },
  { name: "Quarto Crescente", text: "A Lua fez um quarto da volta. Vemos metade do disco iluminada.", sky: "Nasce por volta do meio-dia e se põe por volta da meia-noite." },
  { name: "Gibosa Crescente", text: "Mais da metade do disco está iluminada e a porção visível continua aumentando.", sky: "Visível desde a tarde até a madrugada." },
  { name: "Lua Cheia", text: "A Terra está aproximadamente entre o Sol e a Lua, e vemos o lado iluminado de frente. Em geral a Lua passa acima ou abaixo da sombra da Terra.", sky: "Nasce perto do pôr do sol e fica visível a noite toda." },
  { name: "Gibosa Minguante", text: "Ainda vemos mais da metade iluminada, mas a porção diminui a cada dia.", sky: "Nasce à noite e continua visível pela manhã." },
  { name: "Quarto Minguante", text: "A Lua completou três quartos da volta. Vemos a outra metade iluminada.", sky: "Nasce por volta da meia-noite e se põe por volta do meio-dia." },
  { name: "Lua Minguante", text: "Resta um fino arco iluminado, que encolhe até a próxima Lua Nova.", sky: "Visível de madrugada e no começo da manhã, no lado leste." },
];

export const normalizeAge = (age: number) => ((age % SYNODIC_DAYS) + SYNODIC_DAYS) % SYNODIC_DAYS;
export const phaseAngle = (age: number) => (2 * Math.PI * normalizeAge(age)) / SYNODIC_DAYS;
/** Fração iluminada do disco (aproximação com órbita circular). */
export const illumination = (age: number) => (1 - Math.cos(phaseAngle(age))) / 2;
export const isWaxing = (age: number) => normalizeAge(age) < SYNODIC_DAYS / 2;

/** Os instantes principais (nova, quartos, cheia) recebem uma janela de ±0,9 dia. */
export function phaseIndex(age: number): number {
  const a = normalizeAge(age);
  for (let i = 0; i <= 4; i++) {
    if (Math.abs(a - i * QUARTER) <= 0.9) return (i % 4) * 2;
  }
  return Math.floor(a / QUARTER) * 2 + 1;
}

/** Geometria da parte iluminada (usada nos testes de orientação). No Hemisfério Sul a imagem aparece espelhada em relação ao Norte. */
export function litPath(age: number, r: number, south: boolean) {
  const c = Math.cos(phaseAngle(age));
  const rx = Math.abs(c) * r;
  const d = `M 0 ${-r} A ${r} ${r} 0 0 1 0 ${r} A ${rx} ${r} 0 0 ${c > 0 ? 0 : 1} 0 ${-r} Z`;
  const litOnRight = isWaxing(age) !== south;
  return { d, litOnRight };
}
