"use client";

import { ArrowRight, Check, Lock, Trophy } from "lucide-react";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { MoonDisc } from "@/components/sim/moon-disc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { achievements, TRAIL } from "@/lib/achievements";
import { TOOLS, toolsBySection, type Section, type Tool } from "@/lib/catalog";
import { num } from "@/lib/astro/format";
import { illumination, phaseIndex, PHASES } from "@/lib/astro/moon";
import { daysUntil, moonAge } from "@/lib/astro/today";
import { parseVisits, summarize, VISITS } from "@/lib/progress";
import { CATEGORIES } from "@/lib/quiz/questions";
import { parseAttempts } from "@/lib/quiz/quiz";
import { FAVORITES, MARKS, parseList, QUIZZES, useRaw } from "@/lib/store";

export function useProgress() {
  const visits = parseVisits(useRaw(VISITS));
  const marks = parseList(useRaw(MARKS));
  const favorites = parseList(useRaw(FAVORITES));
  const progress = summarize(visits, marks);
  const attempts = parseAttempts(useRaw(QUIZZES));
  const answered = attempts.reduce((sum, a) => sum + a.total, 0);
  const accuracy = answered ? Math.round((attempts.reduce((sum, a) => sum + a.score, 0) / answered) * 100) : null;
  return { ...progress, favorites, attempts, accuracy, list: achievements(progress.explored, marks) };
}

const href = (t: Tool) => `/${t.section}/${t.slug}`;
const tool = (slug: string) => TOOLS.find((t) => t.slug === slug)!;

function Bar({ done, total, label }: { done: number; total: number; label: string }) {
  return (
    <div className="h-2 rounded-full bg-bg" role="progressbar" aria-label={label} aria-valuenow={done} aria-valuemin={0} aria-valuemax={total}>
      <div className="h-2 rounded-full bg-gradient-to-r from-primary to-accent" style={{ width: `${(done / total) * 100}%` }} />
    </div>
  );
}

function Ring({ percent }: { percent: number }) {
  const c = 2 * Math.PI * 42;
  return (
    <svg viewBox="0 0 100 100" className="size-28 shrink-0" role="img" aria-label={`${percent}% das ferramentas exploradas`}>
      <circle cx="50" cy="50" r="42" fill="none" stroke="#262d47" strokeWidth="9" />
      <circle cx="50" cy="50" r="42" fill="none" stroke="#a78bfa" strokeWidth="9" strokeLinecap="round" strokeDasharray={`${(c * percent) / 100} ${c}`} transform="rotate(-90 50 50)" opacity={percent ? 1 : 0} />
      <text x="50" y="56" textAnchor="middle" fontSize="20" fill="#f8fafc" fontWeight="700">{percent}%</text>
    </svg>
  );
}

export function Hero() {
  const { percent, explored, lastTool, lastHref, unlocked, favorites, list, attempts, accuracy } = useProgress();
  const next = TRAIL.flatMap((l) => l.slugs).find((s) => !explored.includes(s));
  const stats = [
    ["Ferramentas exploradas", `${explored.length} de ${TOOLS.length}`],
    ["Conquistas", `${unlocked} de ${list.length}`],
    ["Favoritos", String(favorites.length)],
    ["Quizzes concluídos", accuracy === null ? "0" : `${attempts.length} · ${accuracy}% de acerto`],
  ];
  return (
    <section aria-label="Seu resumo" className="space-y-3">
      <Card className="flex flex-col items-center gap-5 bg-gradient-to-br from-card to-[#221a45] sm:flex-row">
        <Ring percent={percent} />
        <div className="flex-1 text-center sm:text-left">
          <p className="text-sm text-muted">Última ferramenta</p>
          <p className="font-display text-xl font-semibold">{lastTool ?? "Nenhuma ainda"}</p>
          {next && <p className="mt-1 text-sm text-muted">Próxima na trilha: <Link className="underline underline-offset-4" href={href(tool(next))}>{tool(next).name}</Link></p>}
        </div>
        <Button asChild className="w-full sm:w-auto">
          <Link href={lastHref ?? "/simuladores/rotacao-translacao"}>{lastHref ? "Continuar explorando" : "Começar"} <ArrowRight className="size-4" aria-hidden /></Link>
        </Button>
      </Card>
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(([label, value]) => (
          <Card key={label} className="p-4">
            <dt className="text-xs text-muted">{label}</dt>
            <dd className="mt-1 font-display text-lg font-semibold">{value}</dd>
          </Card>
        ))}
      </dl>
    </section>
  );
}

// Hora arredondada: valor estável entre renderizações.
const hourNow = () => Math.floor(Date.now() / 3_600_000) * 3_600_000;
const noSubscribe = () => () => {};

export function MoonToday() {
  const now = useSyncExternalStore(noSubscribe, hourNow, () => 0);
  if (!now) return <Card className="min-h-40"><p className="text-sm text-muted">Calculando a fase da Lua…</p></Card>;
  const age = moonAge(now);
  const phase = PHASES[phaseIndex(age)];
  return (
    <Card className="flex items-center gap-4">
      <MoonDisc age={age} south size={240} className="size-28 shrink-0" label={`Lua de hoje: ${phase.name}`} />
      <div>
        <h2 className="text-sm text-muted">A Lua hoje (aproximado)</h2>
        <p className="font-display text-xl font-semibold">{phase.name}</p>
        <p className="text-sm text-muted">{num(illumination(age) * 100)}% iluminada · visão do Hemisfério Sul</p>
        <p className="mt-1 text-sm">Cheia em ≈ {num(daysUntil(age, 0.5))} dias · Nova em ≈ {num(daysUntil(age, 0))} dias</p>
        <Link href="/simuladores/fases-da-lua" className="inline-block py-1 text-sm underline underline-offset-4">Abrir simulador</Link>
      </div>
    </Card>
  );
}

export function Trail() {
  const { explored } = useProgress();
  return (
    <ol className="space-y-3">
      {TRAIL.map((level, i) => {
        const done = level.slugs.filter((s) => explored.includes(s)).length;
        return (
          <li key={level.title}>
            <Card className="space-y-3 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold">Nível {i + 1} · {level.title}</h3>
                  <p className="text-sm text-muted">{level.text}</p>
                </div>
                <span className="shrink-0 text-sm text-muted">{done}/{level.slugs.length}</span>
              </div>
              <Bar done={done} total={level.slugs.length} label={`Nível ${i + 1}`} />
              <ul className="flex flex-wrap gap-2">
                {level.slugs.map((slug) => (
                  <li key={slug}>
                    <Link href={href(tool(slug))} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line px-3 text-sm hover:bg-bg-2">
                      {explored.includes(slug) && <Check className="size-4 text-accent" aria-label="explorado" />}{tool(slug).name}
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="text-sm text-muted">Desafios:{" "}
                {level.quizzes.map((id) => (
                  <Link key={id} href={`/desafios#${id}`} className="mr-3 inline-block py-2 underline underline-offset-4">{CATEGORIES.find((c) => c.id === id)!.name}</Link>
                ))}
              </p>
            </Card>
          </li>
        );
      })}
    </ol>
  );
}

export function Achievements() {
  const { list } = useProgress();
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {list.map((a) => {
        const done = a.done >= a.total;
        const Icon = done ? Trophy : Lock;
        return (
          <li key={a.name}>
            <Card className={`h-full space-y-2 p-4 ${done ? "border-amber-300/60" : ""}`}>
              <div className="flex items-center gap-3">
                <Icon className={`size-5 shrink-0 ${done ? "text-amber-300" : "text-muted"}`} aria-hidden />
                <h3 className="font-semibold">{a.name}</h3>
              </div>
              <p className="text-sm text-muted">{a.goal}</p>
              <Bar done={a.done} total={a.total} label={a.name} />
              <p className="text-xs text-muted">{done ? "Conquistada" : `${a.done} de ${a.total}`}</p>
            </Card>
          </li>
        );
      })}
    </ul>
  );
}

const SECTIONS: [Section, string][] = [["simuladores", "Simuladores"], ["exploracao", "Exploração"], ["laboratorio", "Laboratório"]];

export function Categories() {
  const { explored } = useProgress();
  return (
    <Card className="space-y-4">
      {SECTIONS.map(([section, name]) => {
        const all = toolsBySection(section);
        const done = all.filter((t) => explored.includes(t.slug)).length;
        return (
          <div key={section}>
            <div className="mb-1 flex justify-between text-sm"><Link href={`/${section}`} className="underline-offset-4 hover:underline">{name}</Link><span className="text-muted">{done}/{all.length}</span></div>
            <Bar done={done} total={all.length} label={name} />
          </div>
        );
      })}
    </Card>
  );
}

export function Recent() {
  const { recent } = useProgress();
  if (!recent.length) return <Card><p className="text-sm text-muted">Sua atividade aparece aqui depois que você abrir uma ferramenta.</p></Card>;
  return (
    <Card className="p-2">
      <ul>
        {recent.slice(0, 5).map((v) => {
          const t = tool(v.tool_slug);
          return (
            <li key={v.tool_slug}>
              <Link href={href(t)} className="flex min-h-12 items-center gap-3 rounded-xl px-3 hover:bg-bg-2">
                <t.icon className="size-5 shrink-0 text-primary-2" aria-hidden />
                <span className="flex-1 text-sm">{t.name}</span>
                <time dateTime={v.last_opened_at} className="text-xs text-muted">{new Date(v.last_opened_at).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}</time>
              </Link>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
