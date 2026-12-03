import { Atom, Eclipse, Globe, Moon, Orbit, Rocket, RotateCw, Ruler, Scale, Sparkles, Star, Sun, SunSnow, type LucideIcon } from "lucide-react";

export type Section = "simuladores" | "exploracao" | "laboratorio";
export type Tool = { slug: string; name: string; description: string; section: Section; icon: LucideIcon; available: boolean };

// `available` só vira true quando a ferramenta existir e estiver testada.
export const TOOLS: Tool[] = [
  { slug: "sistema-solar", name: "Sistema Solar", description: "Planetas em órbita, em 3D.", section: "simuladores", icon: Orbit, available: true },
  { slug: "fases-da-lua", name: "Fases da Lua", description: "Como a iluminação muda no ciclo lunar.", section: "simuladores", icon: Moon, available: true },
  { slug: "eclipses", name: "Eclipses", description: "Alinhamentos, umbra e penumbra.", section: "simuladores", icon: Eclipse, available: true },
  { slug: "comparador", name: "Comparador de tamanhos", description: "Da Lua a Betelgeuse.", section: "simuladores", icon: Ruler, available: true },
  { slug: "evolucao-estelar", name: "Evolução estelar", description: "O destino de uma estrela depende da massa.", section: "simuladores", icon: Star, available: false },
  { slug: "gravidade", name: "Gravidade planetária", description: "Seu peso em outros mundos.", section: "simuladores", icon: Scale, available: false },
  { slug: "distancias", name: "Distâncias espaciais", description: "Escalas e tempos de viagem.", section: "simuladores", icon: Rocket, available: false },
  { slug: "estacoes", name: "Estações do ano", description: "O papel da inclinação do eixo.", section: "simuladores", icon: SunSnow, available: false },
  { slug: "rotacao-translacao", name: "Rotação e translação", description: "Dia, noite e o ano terrestre.", section: "simuladores", icon: RotateCw, available: false },
  { slug: "constelacoes", name: "Constelações", description: "Mapa do céu com foco no Hemisfério Sul.", section: "exploracao", icon: Sparkles, available: false },
  { slug: "buracos-negros", name: "Buracos negros", description: "Horizonte de eventos e acreção.", section: "exploracao", icon: Atom, available: false },
  { slug: "galaxias", name: "Galáxias", description: "Formas e características.", section: "exploracao", icon: Globe, available: false },
  { slug: "orbitas", name: "Laboratório de órbitas", description: "Massa, velocidade e trajetória.", section: "laboratorio", icon: Sun, available: false },
];

export const ACHIEVEMENTS = [
  "Primeiro Passo no Universo", "Explorador do Sistema Solar", "Especialista Lunar", "Caçador de Constelações",
  "Explorador Estelar", "Mestre dos Eclipses", "Explorador do Cosmos",
] as const;

export const toolsBySection = (section: Section) => TOOLS.filter((t) => t.section === section);
