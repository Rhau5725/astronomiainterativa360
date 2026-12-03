export type Shape = "espiral" | "barrada" | "eliptica" | "irregular";
export type Galaxy = {
  id: string; name: string; shape: Shape; type: string; distance: string; text: string; facts: string[];
  image: string; credit: string; artistic?: boolean; imageNote?: string;
};

export const GALAXIES: Galaxy[] = [
  { id: "via-lactea", name: "Via Láctea", shape: "barrada", type: "Espiral barrada", distance: "Estamos dentro dela", artistic: true,
    image: "via-lactea", credit: "NASA/JPL-Caltech/ESO/R. Hurt (domínio público)",
    text: "A nossa galáxia. Como estamos dentro dela, não existe foto dela vista de fora.",
    facts: ["Cerca de 100 mil anos-luz de diâmetro (aproximado).", "O Sol fica a cerca de 26 mil anos-luz do centro.", "No centro há um buraco negro supermassivo, Sagittarius A*."] },
  { id: "andromeda", name: "Andrômeda (M31)", shape: "espiral", type: "Espiral", distance: "≈ 2,5 milhões de anos-luz",
    image: "andromeda", credit: "Adam Evans (CC BY 2.0), redimensionada",
    text: "A grande galáxia mais próxima de nós, visível a olho nu em céu muito escuro.",
    facts: ["Maior que a Via Láctea em extensão.", "Está se aproximando da Via Láctea.", "Tem galáxias satélites menores."] },
  { id: "m81", name: "M81", shape: "espiral", type: "Espiral", distance: "≈ 12 milhões de anos-luz",
    image: "m81", credit: "NASA/ESA/Hubble Heritage Team (domínio público)",
    text: "Espiral com braços bem definidos e um bojo central grande.",
    facts: ["Fica na direção da Ursa Maior.", "Os braços azulados concentram estrelas jovens.", "O bojo amarelado tem estrelas mais velhas."] },
  { id: "m83", name: "M83", shape: "barrada", type: "Espiral barrada", distance: "≈ 15 milhões de anos-luz",
    image: "m83", credit: "ESO (CC BY 4.0), redimensionada",
    text: "Chamada de Cata-vento do Sul, mostra uma barra central de onde partem os braços.",
    facts: ["Fica na direção da constelação de Hidra.", "As manchas rosadas são regiões onde nascem estrelas."] },
  { id: "m87", name: "M87", shape: "eliptica", type: "Elíptica gigante", distance: "≈ 55 milhões de anos-luz",
    image: "m87", credit: "ESA/Hubble, NASA (CC BY 4.0), redimensionada",
    text: "Enorme galáxia elíptica no aglomerado de Virgem, sem braços espirais.",
    facts: ["O risco azul é um jato lançado a partir do núcleo.", "Seu buraco negro central foi o primeiro a ter a sombra fotografada (2019).", "Elípticas têm em geral pouco gás para formar estrelas."] },
  { id: "lmc", name: "Grande Nuvem de Magalhães", shape: "irregular", type: "Irregular (satélite)", distance: "≈ 160 mil anos-luz",
    image: "nuvem-de-magalhaes", credit: "ESA/NASA/JPL-Caltech/STScI (domínio público)",
    imageNote: "Imagem em infravermelho: mostra a poeira, com cores atribuídas. Não é a aparência a olho nu.",
    text: "Galáxia vizinha visível a olho nu no Hemisfério Sul, como uma mancha clara.",
    facts: ["É satélite da Via Láctea.", "Abriga a Nebulosa da Tarântula, grande região de formação estelar.", "Alguns astrônomos a classificam como espiral magelânica."] },
];

export const SHAPES: Record<Shape, string> = {
  espiral: "Disco com braços enrolados ao redor de um bojo central.",
  barrada: "Como a espiral, mas os braços partem das pontas de uma barra de estrelas.",
  eliptica: "Forma arredondada ou oval, com estrelas em órbitas variadas e pouco gás.",
  irregular: "Sem forma definida, muitas vezes por interações gravitacionais.",
};

export type Particle = [number, number, number, number]; // x, y, z, tom (0 = centro)

/** Nuvem de pontos ilustrativa, sempre igual para a mesma forma. */
export function particles(shape: Shape, count = 2600): Particle[] {
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const gauss = () => (random() + random() + random() - 1.5) / 1.5;
  return Array.from({ length: count }, (_, i): Particle => {
    if (shape === "eliptica") {
      const x = gauss(), y = gauss() * 0.7, z = gauss() * 0.8;
      return [x, y, z, Math.min(1, Math.hypot(x, y, z)) * 0.4];
    }
    if (shape === "irregular") {
      const clump = Math.floor(random() * 4);
      const [cx, cz] = [[-0.3, 0.1], [0.25, -0.2], [0.4, 0.35], [-0.1, -0.4]][clump];
      return [cx + gauss() * 0.5, gauss() * 0.18, cz + gauss() * 0.4, random()];
    }
    if (i % 4 === 0) return [gauss() * 0.3, gauss() * 0.18, gauss() * 0.3, 0.05];
    const bar = shape === "barrada";
    if (bar && i % 4 === 1) return [gauss() * 0.65, gauss() * 0.06, gauss() * 0.12, 0.15];
    const t = random();
    const r = (bar ? 0.42 : 0.15) + t * (bar ? 0.58 : 0.85);
    const angle = (i % 2) * Math.PI + t * 3.6 + gauss() * 0.35;
    return [r * Math.cos(angle), gauss() * 0.05, r * Math.sin(angle), t];
  });
}
