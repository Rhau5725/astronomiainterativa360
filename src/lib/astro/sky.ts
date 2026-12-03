import data from "./sky-data.json";

export type Star = { ra: number; dec: number; mag: number; bv: number; name?: string };
export const STARS: Star[] = (data.stars as (number | string)[][]).map((s) => ({
  ra: s[0] as number, dec: s[1] as number, mag: s[2] as number, bv: s[3] as number, name: s[4] as string | undefined,
}));
export const LINES = data.lines as unknown as Record<string, [number, number][][]>;

export type Constellation = { id: string; name: string; latin: string; brightest: string; months: string; text: string };
export const CONSTELLATIONS: Constellation[] = [
  { id: "Cru", name: "Cruzeiro do Sul", latin: "Crux", brightest: "Acrux", months: "abril a junho", text: "A menor das 88 constelações. O braço maior da cruz ajuda a encontrar o sul geográfico. Aparece na bandeira do Brasil." },
  { id: "Ori", name: "Órion", latin: "Orion", brightest: "Rigel", months: "dezembro a março", text: "O caçador. As três estrelas do cinturão são as “Três Marias”. Abriga a Nebulosa de Órion, onde estrelas estão se formando." },
  { id: "Sco", name: "Escorpião", latin: "Scorpius", brightest: "Antares", months: "junho a agosto", text: "Tem forma fácil de reconhecer. Antares é uma supergigante vermelha." },
  { id: "Cen", name: "Centauro", latin: "Centaurus", brightest: "Alfa Centauri", months: "abril a junho", text: "Contém o sistema estelar mais próximo do Sol, que inclui Próxima Centauri (fraca demais para ser vista a olho nu)." },
  { id: "CMa", name: "Cão Maior", latin: "Canis Major", brightest: "Sírius", months: "janeiro a março", text: "Abriga Sírius, a estrela mais brilhante do céu noturno." },
  { id: "Car", name: "Carina", latin: "Carina", brightest: "Canopus", months: "fevereiro a abril", text: "A quilha do antigo navio Argo. Tem Canopus, a segunda estrela mais brilhante da noite, e a Nebulosa Carina." },
  { id: "Sgr", name: "Sagitário", latin: "Sagittarius", brightest: "Kaus Australis", months: "julho a setembro", text: "Na sua direção fica o centro da Via Láctea. Parte das estrelas lembra um bule." },
  { id: "Tau", name: "Touro", latin: "Taurus", brightest: "Aldebaran", months: "dezembro a fevereiro", text: "Reúne os aglomerados das Plêiades e das Híades." },
  { id: "Leo", name: "Leão", latin: "Leo", brightest: "Regulus", months: "março a maio", text: "Uma das constelações do zodíaco; a cabeça lembra um ponto de interrogação invertido." },
  { id: "Peg", name: "Pégaso", latin: "Pegasus", brightest: "Enif", months: "setembro a novembro", text: "Conhecida pelo Grande Quadrado, que usa uma estrela vizinha de Andrômeda." },
];

const rad = Math.PI / 180;

/** Projeção estereográfica vista de dentro da esfera celeste (leste à esquerda). Retorna null para o lado oposto. */
export function project(ra: number, dec: number, ra0: number, dec0: number, scale: number): [number, number] | null {
  const d = (ra - ra0) * rad, p = dec * rad, p0 = dec0 * rad;
  const c = Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(d);
  if (c < -0.4) return null;
  const k = (2 / (1 + c)) * scale / rad;
  return [-k * Math.cos(p) * Math.sin(d), -k * (Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(d))];
}

/** Centro aproximado da constelação (média dos vetores dos vértices). */
export function center(id: string): [number, number] {
  let x = 0, y = 0, z = 0;
  for (const [ra, dec] of LINES[id].flat()) {
    x += Math.cos(dec * rad) * Math.cos(ra * rad);
    y += Math.cos(dec * rad) * Math.sin(ra * rad);
    z += Math.sin(dec * rad);
  }
  return [(Math.atan2(y, x) / rad + 360) % 360, Math.atan2(z, Math.hypot(x, y)) / rad];
}

export const starColor = (bv: number) => (bv < 0 ? "#a9c4ff" : bv < 0.4 ? "#dbe6ff" : bv < 0.8 ? "#fff6df" : bv < 1.4 ? "#ffd9a0" : "#ffb37a");
