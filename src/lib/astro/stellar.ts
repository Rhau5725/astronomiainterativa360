export type Look = { color: string; size: number; kind: "nuvem" | "estrela" | "nebulosa" | "explosao" | "compacta" | "buraco" };
export type Stage = { name: string; text: string; look: Look };
export type Fate = { id: "marrom" | "vermelha" | "branca" | "neutrons" | "buraco"; title: string; range: string; stages: Stage[] };

const s = (name: string, kind: Look["kind"], color: string, size: number, text: string): Stage => ({ name, text, look: { kind, color, size } });

const cloud = s("Nuvem molecular", "nuvem", "#7c6cf0", 90, "Uma região fria de gás (principalmente hidrogênio) e poeira. A gravidade faz as partes mais densas desabarem.");
const proto = s("Protoestrela", "estrela", "#fb923c", 46, "O gás que cai esquenta o centro. Ainda não há fusão estável de hidrogênio.");
const main = (color: string, size: number) => s("Sequência principal", "estrela", color, size, "O núcleo funde hidrogênio em hélio. A pressão equilibra a gravidade e a estrela passa aqui a maior parte da vida.");
const supernova = s("Supernova", "explosao", "#fde68a", 95, "O núcleo de ferro não sustenta mais o próprio peso e colapsa. As camadas externas são lançadas ao espaço numa explosão que espalha elementos químicos.");
const superGiant = s("Supergigante", "estrela", "#f87171", 100, "Depois do hidrogênio do núcleo, a estrela passa a fundir elementos cada vez mais pesados, em camadas, até formar ferro.");

export const FATES: Record<Fate["id"], Fate> = {
  marrom: { id: "marrom", title: "Anã marrom", range: "menos de 0,08 massa solar", stages: [cloud, proto,
    s("Anã marrom", "estrela", "#92400e", 30, "A massa não basta para manter a fusão de hidrogênio. O objeto esfria lentamente; não chega a ser uma estrela de verdade.")] },
  vermelha: { id: "vermelha", title: "Anã vermelha", range: "0,08 a 0,5 massa solar", stages: [cloud, proto, main("#ef4444", 32),
    s("Anã branca de hélio (prevista)", "compacta", "#dbeafe", 16, "Anãs vermelhas gastam o combustível tão devagar que nenhuma terminou a vida ainda: o Universo é jovem demais. Este final é uma previsão teórica.")] },
  branca: { id: "branca", title: "Anã branca", range: "0,5 a 8 massas solares", stages: [cloud, proto, main("#fde047", 48),
    s("Gigante vermelha", "estrela", "#f97316", 88, "O hidrogênio do núcleo acaba. O núcleo se contrai e as camadas externas incham e esfriam. O Sol passará por isso em cerca de 5 bilhões de anos."),
    s("Nebulosa planetária", "nebulosa", "#2dd4bf", 90, "As camadas externas são expulsas e brilham ao redor do núcleo. O nome é histórico: não tem relação com planetas."),
    s("Anã branca", "compacta", "#e0f2fe", 16, "Resta o núcleo, do tamanho aproximado da Terra e muito denso. Sem fusão, ele esfria por bilhões de anos.")] },
  neutrons: { id: "neutrons", title: "Estrela de nêutrons", range: "cerca de 8 a 25 massas solares", stages: [cloud, proto, main("#93c5fd", 64), superGiant, supernova,
    s("Estrela de nêutrons", "compacta", "#a5f3fc", 12, "Um objeto com cerca de 20 km de diâmetro e mais massa que o Sol. Algumas giram rápido e são vistas como pulsares.")] },
  buraco: { id: "buraco", title: "Buraco negro", range: "acima de cerca de 25 massas solares", stages: [cloud, proto, main("#60a5fa", 76), superGiant, supernova,
    s("Buraco negro", "buraco", "#fb923c", 40, "A gravidade vence todas as pressões conhecidas. Em alguns casos o colapso pode ocorrer sem uma supernova brilhante.")] },
};

export const fateFor = (mass: number): Fate =>
  FATES[mass < 0.08 ? "marrom" : mass < 0.5 ? "vermelha" : mass < 8 ? "branca" : mass < 25 ? "neutrons" : "buraco"];

/** Estimativas de ordem de grandeza para a sequência principal. */
export const lifetimeYears = (mass: number) => 1e10 * mass ** -2.5;
export const luminosity = (mass: number) => mass ** 3.5;
