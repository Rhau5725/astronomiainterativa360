"use client";

import { RotateCcw } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { num, sig } from "@/lib/astro/format";
import { circularKms, CRASH_AU, elements, escapeKms, trajectory, type Kind, type Launch } from "@/lib/astro/orbit";
import { Chips, Facts, Panel, PlayButton, Slider, Sources, usePlayback, useTicker } from "./ui";

const NAMES: Record<Kind, string> = { circular: "Órbita (quase) circular", eliptica: "Órbita elíptica", escape: "Trajetória de escape", colisao: "Colisão com o corpo central" };
const PRESETS = [["circular", "Circular"], ["eliptica", "Elíptica"], ["escape", "Escape"], ["queda", "Queda"]] as const;
type Preset = (typeof PRESETS)[number][0];

function preset(id: Preset): Launch {
  const base = { mass: 1, r: 1, angle: 0 };
  const v = circularKms(1, 1);
  return { ...base, kms: id === "circular" ? v : id === "eliptica" ? v * 1.2 : id === "escape" ? escapeKms(1, 1) * 1.05 : v * 0.25 };
}

export function OrbitLab() {
  const [launch, setLaunch] = useState<Launch>(() => preset("circular"));
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = usePlayback(true);
  const path = useMemo(() => trajectory(launch), [launch]);
  const info = elements(launch);
  const end = path[path.length - 1].t;
  useTicker(playing, (s) => setStep((t) => (t + (s * end) / 7) % end));

  const set = (patch: Partial<Launch>) => { setStep(0); setLaunch((l) => ({ ...l, ...patch })); };
  const now = path.find((p) => p.t >= step) ?? path[path.length - 1];
  const distance = Math.hypot(now.x, now.y);

  const xs = [0, ...path.map((p) => p.x)], ys = [0, ...path.map((p) => p.y)];
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const span = Math.max(maxX - minX, maxY - minY, 0.2) * 1.15;
  const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
  const unit = span / 100;

  return (
    <div className="space-y-4">
      <Chips label="Exemplos prontos" value={null} onChange={(id: Preset) => { setStep(0); setLaunch(preset(id)); }} options={PRESETS} />

      <Card>
        <svg viewBox={`${cx - span / 2} ${-cy - span / 2} ${span} ${span}`} className="mx-auto aspect-square w-full max-w-lg rounded-xl bg-[#03050c]" role="img" aria-label={NAMES[info.kind]}>
          <circle r={launch.r} fill="none" stroke="#374062" strokeWidth={unit * 0.4} strokeDasharray={`${unit * 2} ${unit * 2}`} />
          <polyline points={path.map((p) => `${p.x},${-p.y}`).join(" ")} fill="none" stroke="#a78bfa" strokeWidth={unit * 0.7} />
          <circle r={Math.max(CRASH_AU, unit * (2 + Math.log2(launch.mass + 1)))} fill="#fbbf24" />
          <line x1="0" y1="0" x2={now.x} y2={-now.y} stroke="#38bdf8" strokeWidth={unit * 0.3} />
          <circle cx={now.x} cy={-now.y} r={unit * 1.8} fill="#38bdf8" />
        </svg>
        <p role="status" className="mt-3 text-center font-display text-lg font-semibold">{NAMES[info.kind]}</p>
        <p className="text-center text-xs text-muted">O círculo tracejado marca a distância inicial. Corpos desenhados fora de escala.</p>
      </Card>

      <Facts items={[
        ["Velocidade agora", `${num(now.kms, 1)} km/s`],
        ["Distância agora", `${sig(distance, 3)} UA`],
        ["Tempo simulado", `${sig(now.t, 3)} anos`],
        ["Excentricidade", num(info.e, 2)],
        ["Ponto mais distante", info.apoapsis ? `${sig(info.apoapsis, 3)} UA` : "Não retorna"],
        ["Período", info.period && info.kind !== "colisao" ? `${sig(info.period, 3)} ${info.period < 1.995 ? "ano" : "anos"}` : "—"],
      ]} />

      <Card className="space-y-2">
        <Slider label="Massa central" value={launch.mass} min={0.1} max={10} step={0.1} onChange={(mass) => set({ mass })} format={`${num(launch.mass, 1)} ${launch.mass < 2 ? "massa solar" : "massas solares"}`} />
        <Slider label="Distância inicial" value={launch.r} min={0.3} max={5} step={0.1} onChange={(r) => set({ r })} format={`${num(launch.r, 1)} UA`} />
        <Slider label="Velocidade inicial" value={launch.kms} min={1} max={150} step={0.1} onChange={(kms) => set({ kms })} format={`${num(launch.kms, 1)} km/s`} />
        <Slider label="Direção do lançamento" value={launch.angle} min={-90} max={90} step={1} onChange={(angle) => set({ angle })}
          format={launch.angle === 0 ? "0° (de lado)" : `${launch.angle}° (${launch.angle > 0 ? "para fora" : "para dentro"})`} />
        <p className="text-sm text-muted">Nesta distância: circular ≈ {num(circularKms(launch.mass, launch.r), 1)} km/s · escape ≈ {num(escapeKms(launch.mass, launch.r), 1)} km/s.</p>
        <div className="flex flex-wrap gap-2">
          <PlayButton playing={playing} onToggle={() => setPlaying(!playing)} />
          <Button type="button" variant="outline" onClick={() => { setStep(0); setLaunch(preset("circular")); }}><RotateCcw className="size-4" aria-hidden /> Reiniciar</Button>
        </div>
      </Card>

      <Panel title="Experimente">
        <ul className="list-disc space-y-1 pl-5 text-muted">
          <li>Aumente a velocidade até passar do valor de escape: a trajetória deixa de fechar.</li>
          <li>Aumente a massa mantendo a velocidade: a órbita encolhe.</li>
          <li>Numa elipse, o corpo é mais rápido perto do centro e mais lento longe dele (2ª lei de Kepler).</li>
        </ul>
      </Panel>

      <Sources
        notes={["Gravidade newtoniana com dois corpos; o central fica parado.", "Sem relatividade, atrito ou outros planetas. Integração numérica (Verlet), com pequenas aproximações.", "O raio de colisão é ampliado para 0,05 UA."]}
        links={[["NASA — Orbits and Kepler's Laws", "https://science.nasa.gov/solar-system/orbits-and-keplers-laws/"]]}
      />
    </div>
  );
}
