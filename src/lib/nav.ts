import { ChartNoAxesColumn, CircleUser, FlaskConical, Heart, House, Orbit, Telescope, Trophy, type LucideIcon } from "lucide-react";

export type NavItem = { href: string; label: string; short: string; icon: LucideIcon; mobilePrimary: boolean };

export const NAV: NavItem[] = [
  { href: "/inicio", label: "Início", short: "Início", icon: House, mobilePrimary: true },
  { href: "/simuladores", label: "Simuladores", short: "Simular", icon: Orbit, mobilePrimary: true },
  { href: "/exploracao", label: "Exploração do Universo", short: "Explorar", icon: Telescope, mobilePrimary: true },
  { href: "/laboratorio", label: "Laboratório Astronômico", short: "Laboratório", icon: FlaskConical, mobilePrimary: false },
  { href: "/desafios", label: "Desafios e Quizzes", short: "Quizzes", icon: Trophy, mobilePrimary: true },
  { href: "/progresso", label: "Meu Progresso", short: "Progresso", icon: ChartNoAxesColumn, mobilePrimary: false },
  { href: "/favoritos", label: "Favoritos", short: "Favoritos", icon: Heart, mobilePrimary: false },
  { href: "/conta", label: "Minha Conta", short: "Conta", icon: CircleUser, mobilePrimary: false },
];

export const isActive = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);
