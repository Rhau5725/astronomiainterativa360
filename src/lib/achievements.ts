import { TOOLS } from "./catalog";

export type Achievement = { name: string; goal: string; done: number; total: number };

/** Só conta o que foi realmente feito: páginas abertas e ações (marcos). */
export function achievements(visited: string[], marks: string[]): Achievement[] {
  const opened = (slugs: string[]) => slugs.filter((s) => visited.includes(s)).length;
  const marked = (prefix: string) => new Set(marks.filter((m) => m.startsWith(prefix))).size;
  const all = TOOLS.map((t) => t.slug);
  const make = (name: string, goal: string, done: number, total: number) => ({ name, goal, done: Math.min(done, total), total });
  return [
    make("Primeiro Passo no Universo", "Abra a sua primeira ferramenta.", opened(all), 1),
    make("Explorador do Sistema Solar", "Abra Sistema Solar, Comparador, Gravidade e Distâncias.", opened(["sistema-solar", "comparador", "gravidade", "distancias"]), 4),
    make("Especialista Lunar", "Toque nas oito fases em Fases da Lua.", marked("fase:"), 8),
    make("Caçador de Constelações", "Selecione as dez constelações no mapa.", marked("const:"), 10),
    make("Explorador Estelar", "Veja os cinco destinos em Evolução estelar.", marked("estrela:"), 5),
    make("Mestre dos Eclipses", "Escolha um eclipse solar e um lunar nos exemplos.", marked("eclipse:"), 2),
    make("Explorador do Cosmos", "Abra todas as ferramentas.", opened(all), all.length),
  ];
}

export const TRAIL: { title: string; text: string; slugs: string[]; quizzes: string[] }[] = [
  { title: "Fundamentos", text: "Movimentos da Terra, distâncias e escalas.", slugs: ["rotacao-translacao", "distancias", "comparador"], quizzes: ["fenomenos"] },
  { title: "Sistema Solar", text: "Planetas, gravidade e órbitas.", slugs: ["sistema-solar", "gravidade", "orbitas"], quizzes: ["sistema-solar", "gravidade"] },
  { title: "Terra, Lua e fenômenos", text: "Estações, fases e eclipses.", slugs: ["estacoes", "fases-da-lua", "eclipses"], quizzes: ["lua", "eclipses"] },
  { title: "Estrelas e evolução", text: "Constelações e a vida das estrelas.", slugs: ["constelacoes", "evolucao-estelar"], quizzes: ["constelacoes", "estrelas"] },
  { title: "Galáxias e Universo profundo", text: "Galáxias e buracos negros.", slugs: ["galaxias", "buracos-negros"], quizzes: ["galaxias", "buracos-negros"] },
];
