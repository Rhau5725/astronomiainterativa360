"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function Slider({ label, value, min, max, step, onChange, format }: {
  label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; format: string;
}) {
  const id = useId();
  return (
    <div>
      <div className="flex justify-between gap-3 text-sm">
        <label htmlFor={id}>{label}</label><span className="text-muted tabular-nums">{format}</span>
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} aria-valuetext={format}
        onChange={(e) => onChange(Number(e.target.value))} className="h-11 w-full cursor-pointer accent-primary-2" />
    </div>
  );
}

export function Chips<T extends string>({ label, options, value, onChange }: {
  label: string; options: readonly (readonly [T, string])[]; value: T | null; onChange: (v: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map(([id, text]) => (
        <button key={id} type="button" aria-pressed={value === id} onClick={() => onChange(id)}
          className={cn("min-h-11 cursor-pointer rounded-xl border border-line px-3.5 text-sm text-muted hover:text-text",
            value === id && "border-primary-2 bg-card text-text")}>
          {text}
        </button>
      ))}
    </div>
  );
}

export function PlayButton({ playing, onToggle }: { playing: boolean; onToggle: () => void }) {
  return (
    <Button type="button" onClick={onToggle} className="min-w-32">
      {playing ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
      {playing ? "Pausar" : "Reproduzir"}
    </Button>
  );
}

/** Chama `step` a cada quadro enquanto `running`; os segundos são limitados para não saltar ao voltar à aba. */
export function useTicker(running: boolean, step: (seconds: number) => void) {
  const ref = useRef(step);
  useEffect(() => { ref.current = step; });
  useEffect(() => {
    if (!running) return;
    let last: number | null = null;
    let frame = requestAnimationFrame(function loop(now) {
      if (last !== null) ref.current(Math.min((now - last) / 1000, 0.1));
      last = now;
      frame = requestAnimationFrame(loop);
    });
    return () => cancelAnimationFrame(frame);
  }, [running]);
}

const QUERY = "(prefers-reduced-motion: reduce)";
export const useReducedMotion = () => useSyncExternalStore(
  (notify) => { const m = matchMedia(QUERY); m.addEventListener("change", notify); return () => m.removeEventListener("change", notify); },
  () => matchMedia(QUERY).matches,
  () => false,
);

/** Começa tocando, exceto para quem pede movimento reduzido. A escolha explícita sempre vence. */
export function usePlayback(autoStart: boolean) {
  const reduced = useReducedMotion();
  const [choice, setChoice] = useState<boolean | null>(null);
  const playing = choice ?? (autoStart && !reduced);
  return [playing, setChoice] as const;
}

export function Panel({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <Card className={cn("space-y-3", className)}>
      <h2 className="text-lg font-semibold">{title}</h2>
      {children}
    </Card>
  );
}

export function Sources({ links, notes }: { links: [string, string][]; notes: string[] }) {
  return (
    <footer className="mt-8 border-t border-line pt-4 text-sm text-muted">
      <h2 className="mb-2 font-semibold text-text">Sobre este modelo</h2>
      <ul className="list-disc space-y-1 pl-5">{notes.map((n) => <li key={n}>{n}</li>)}</ul>
      <h3 className="mt-3 mb-1 font-semibold text-text">Referências</h3>
      <ul className="space-y-1">
        {links.map(([name, url]) => (
          <li key={url}><a href={url} target="_blank" rel="noreferrer" className="inline-block py-1 underline underline-offset-4 hover:text-text">{name}</a></li>
        ))}
      </ul>
    </footer>
  );
}

export function Facts({ items }: { items: [string, React.ReactNode][] }) {
  return (
    <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {items.map(([label, value]) => (
        <div key={label} className="rounded-xl border border-line bg-bg-2 p-3">
          <dt className="text-xs text-muted">{label}</dt>
          <dd className="mt-1 font-display font-semibold">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Select({ label, value, onChange, options }: {
  label: string; value: string; onChange: (v: string) => void; options: readonly (readonly [string, string])[];
}) {
  const id = useId();
  return (
    <div className="flex-1">
      <label htmlFor={id} className="mb-1 block text-sm text-muted">{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className="min-h-12 w-full rounded-xl border border-line bg-bg px-3 text-base">
        {options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
      </select>
    </div>
  );
}
