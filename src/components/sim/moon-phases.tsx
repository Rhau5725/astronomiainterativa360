"use client";

import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { num } from "@/lib/astro/format";
import { illumination, litPath, normalizeAge, phaseAngle, phaseIndex, PHASES, SYNODIC_DAYS } from "@/lib/astro/moon";
import { Chips, Panel, PlayButton, Slider, Sources, usePlayback, useTicker } from "./ui";

function MoonDisc({ age, south, className, label }: { age: number; south: boolean; className?: string; label: string }) {
  const { d, litOnRight } = litPath(age, 90, south);
  return (
    <svg viewBox="-100 -100 200 200" className={className} role="img" aria-label={label}>
      <circle r="90" fill="#1d2338" />
      <path d={d} fill="#e5e7eb" transform={litOnRight ? undefined : "scale(-1 1)"} />
      <circle r="90" fill="none" stroke="#475069" />
    </svg>
  );
}

function OrbitDiagram({ age }: { age: number }) {
  const a = phaseAngle(age);
  // Visto de cima do polo norte: Sol à esquerda, Lua em sentido anti-horário.
  const x = 200 - 100 * Math.cos(a);
  const y = 130 + 100 * Math.sin(a);
  const halfLit = (cx: number, cy: number, r: number, lit: string) => (
    <>
      <circle cx={cx} cy={cy} r={r} fill="#232a42" />
      <path d={`M ${cx} ${cy - r} A ${r} ${r} 0 0 0 ${cx} ${cy + r} Z`} fill={lit} />
    </>
  );
  return (
    <svg viewBox="0 0 330 260" className="w-full" role="img" aria-label="Posições da Terra e da Lua com a luz do Sol vindo da esquerda">
      {[60, 95, 130, 165, 200].map((ly) => (
        <path key={ly} d={`M 8 ${ly} h 38 m -8 -5 l 8 5 l -8 5`} stroke="#fbbf24" strokeWidth="2" fill="none" />
      ))}
      <text x="8" y="40" fill="#fbbf24" fontSize="13">Luz do Sol</text>
      <circle cx="200" cy="130" r="100" fill="none" stroke="#374062" strokeDasharray="4 5" />
      {halfLit(200, 130, 24, "#38bdf8")}
      <text x="200" y="172" fill="#94a3b8" fontSize="13" textAnchor="middle">Terra</text>
      <line x1="200" y1="130" x2={x} y2={y} stroke="#a78bfa" strokeDasharray="3 4" />
      {halfLit(x, y, 13, "#e5e7eb")}
    </svg>
  );
}

export function MoonPhases() {
  const [age, setAge] = useState(0);
  const [playing, setPlaying] = usePlayback(false);
  const [hemisphere, setHemisphere] = useState<"sul" | "norte">("sul");
  const south = hemisphere === "sul";
  useTicker(playing, (s) => setAge((v) => normalizeAge(v + s * 3)));

  const index = phaseIndex(age);
  const phase = PHASES[index];
  const lit = Math.round(illumination(age) * 100);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="text-center">
          <h2 className="mb-2 text-sm text-muted">Como vemos da Terra</h2>
          <MoonDisc age={age} south={south} className="mx-auto w-44 sm:w-56" label={`${phase.name}, ${lit}% iluminada`} />
          <p className="mt-3 font-display text-xl font-semibold">{phase.name}</p>
          <p className="text-sm text-muted">{lit}% do disco iluminado · dia {num(age, 1)} do ciclo</p>
        </Card>
        <Card>
          <h2 className="mb-2 text-sm text-muted">Visão do espaço (fora de escala)</h2>
          <OrbitDiagram age={age} />
          <p className="text-sm text-muted">Metade da Lua está sempre iluminada pelo Sol. O que muda é quanto dessa metade conseguimos ver.</p>
        </Card>
      </div>

      <Card className="space-y-3">
        <Slider label="Dia do ciclo lunar" value={age} min={0} max={SYNODIC_DAYS - 0.01} step={0.01}
          onChange={(v) => { setPlaying(false); setAge(v); }} format={`${num(age, 1)} de ${num(SYNODIC_DAYS, 2)}`} />
        <div className="flex flex-wrap gap-2">
          <PlayButton playing={playing} onToggle={() => setPlaying(!playing)} />
          <Button type="button" variant="outline" onClick={() => { setPlaying(false); setAge(0); }}>
            <RotateCcw className="size-4" aria-hidden /> Reiniciar
          </Button>
        </div>
        <Chips label="Hemisfério do observador" value={hemisphere} onChange={setHemisphere}
          options={[["sul", "Hemisfério Sul"], ["norte", "Hemisfério Norte"]]} />
      </Card>

      <Panel title={phase.name}>
        <p>{phase.text}</p>
        <p className="text-sm text-muted">{phase.sky}</p>
      </Panel>

      <h2 className="pt-2 text-lg font-semibold">As oito fases</h2>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {PHASES.map((p, i) => {
          const day = (i * SYNODIC_DAYS) / 8;
          return (
            <li key={p.name}>
              <button type="button" aria-pressed={i === index} onClick={() => { setPlaying(false); setAge(day); }}
                className="flex w-full cursor-pointer flex-col items-center gap-2 rounded-xl border border-line bg-card p-3 text-sm aria-pressed:border-primary-2">
                <MoonDisc age={day} south={south} className="w-14" label="" />
                {p.name}
              </button>
            </li>
          );
        })}
      </ul>

      <Panel title="As fases não são a sombra da Terra">
        <p className="text-muted">As fases acontecem porque, ao orbitar a Terra, a Lua nos mostra porções diferentes do seu lado iluminado. A sombra da Terra só atinge a Lua durante um eclipse lunar, que pode ocorrer apenas na Lua Cheia.</p>
      </Panel>

      <Sources
        notes={[
          "Modelo simplificado: órbita circular e ciclo médio de 29,53 dias. As datas reais das fases variam algumas horas.",
          "Este simulador não mostra a fase de uma data específica.",
          "A inclinação com que a Lua aparece no céu muda com o horário e a latitude; a orientação mostrada é a típica de latitudes médias.",
          "Representação ilustrativa, fora de escala.",
        ]}
        links={[["NASA Science — Moon Phases", "https://science.nasa.gov/moon/moon-phases/"]]}
      />
    </div>
  );
}
