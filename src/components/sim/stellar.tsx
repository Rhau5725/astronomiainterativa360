"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { duration } from "@/lib/astro/distances";
import { num, sig } from "@/lib/astro/format";
import { fateFor, lifetimeYears, luminosity, type Look } from "@/lib/astro/stellar";
import { mark } from "@/lib/store";
import { Chips, Facts, Panel, PlayButton, Slider, Sources, useTicker } from "./ui";

const PRESETS = [["0.05", "0,05"], ["0.2", "0,2"], ["1", "1 (Sol)"], ["15", "15"], ["40", "40"]] as const;
const noise = (n: number) => Math.abs(Math.sin(n * 12.9898) * 43758.5453) % 1;

function Visual({ look, label }: { look: Look; label: string }) {
  const { kind, color, size } = look;
  const r = size * 0.9;
  return (
    <svg viewBox="-130 -110 260 220" className="mx-auto w-full max-w-md rounded-xl bg-[#03050c]" role="img" aria-label={`Ilustração: ${label}`}>
      <defs>
        <radialGradient id="star"><stop offset="0" stopColor="#fff" /><stop offset="0.45" stopColor={color} /><stop offset="1" stopColor={color} stopOpacity="0.55" /></radialGradient>
        <radialGradient id="glow"><stop offset="0" stopColor={color} stopOpacity="0.7" /><stop offset="1" stopColor={color} stopOpacity="0" /></radialGradient>
        <filter id="soft" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="9" /></filter>
      </defs>
      {Array.from({ length: 70 }, (_, i) => <circle key={i} cx={noise(i) * 260 - 130} cy={noise(i + 99) * 220 - 110} r={noise(i + 7) * 0.9} fill="#fff" opacity="0.6" />)}
      {kind === "nuvem" && <g filter="url(#soft)">{Array.from({ length: 16 }, (_, i) => <circle key={i} cx={(noise(i) - 0.5) * 160} cy={(noise(i + 20) - 0.5) * 110} r={14 + noise(i + 40) * 34} fill={i % 3 ? color : "#1e3a5f"} opacity="0.45" />)}</g>}
      {kind === "estrela" && <><circle r={r * 1.5} fill="url(#glow)" /><circle r={r * 0.85} fill="url(#star)" /></>}
      {kind === "compacta" && <><circle r={size * 3} fill="url(#glow)" /><circle r={size * 0.7} fill="url(#star)" /></>}
      {kind === "nebulosa" && <><g filter="url(#soft)" fill="none"><ellipse rx="75" ry="58" stroke={color} strokeWidth="22" opacity="0.7" /><ellipse rx="48" ry="38" stroke="#f472b6" strokeWidth="14" opacity="0.6" /></g><circle r="5" fill="#fff" /></>}
      {kind === "explosao" && <><circle r="105" fill="url(#glow)" />{Array.from({ length: 60 }, (_, i) => { const a = (i / 60) * 6.283; const d = 45 + noise(i) * 60; return <line key={i} x2={Math.cos(a) * d} y2={Math.sin(a) * d} stroke={i % 2 ? color : "#fb923c"} strokeWidth={noise(i + 3) * 3} />; })}<circle r="22" fill="#fff" /></>}
      {kind === "buraco" && <><ellipse rx="88" ry="26" fill="none" stroke={color} strokeWidth="12" filter="url(#soft)" /><circle r="34" fill="#000" stroke="#fed7aa" strokeWidth="2" /><path d="M -88 0 A 88 26 0 0 0 88 0" fill="none" stroke={color} strokeWidth="7" /></>}
    </svg>
  );
}

export function Stellar() {
  // controle em escala logarítmica
  const [mass, setMass] = useState(1);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const fate = fateFor(mass);
  const stage = fate.stages[Math.min(index, fate.stages.length - 1)];
  const atEnd = index >= fate.stages.length - 1;

  const go = (i: number) => {
    setIndex(i);
    if (i === fate.stages.length - 1) mark(`estrela:${fate.id}`);
  };
  useTicker(playing && !atEnd, (s) => {
    if (elapsed + s < 2.5) return setElapsed(elapsed + s);
    setElapsed(0);
    go(index + 1);
  });
  const choose = (m: number) => { setMass(m); setIndex(0); setPlaying(false); setElapsed(0); };

  return (
    <div className="space-y-4">
      <Card className="space-y-3">
        <p className="text-sm">Massa inicial (em massas solares)</p>
        <Chips label="Exemplos de massa" value={String(mass)} onChange={(v) => choose(Number(v))} options={PRESETS} />
        <Slider label="Ajuste fino" value={Math.log10(mass)} min={Math.log10(0.03)} max={Math.log10(60)} step={0.01}
          onChange={(v) => choose(Number((10 ** v).toPrecision(2)))} format={`${sig(mass, 2)} M☉`} />
        <p role="status">Destino previsto: <strong className="text-primary-2">{fate.title}</strong> <span className="text-sm text-muted">({fate.range})</span></p>
      </Card>

      <Card>
        <Visual look={stage.look} label={stage.name} />
        <p className="mt-3 text-center text-sm text-muted">Etapa {Math.min(index, fate.stages.length - 1) + 1} de {fate.stages.length} · representação artística</p>
        <h2 className="text-center text-xl font-semibold">{stage.name}</h2>
        <p className="mx-auto mt-2 max-w-xl text-center text-muted">{stage.text}</p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <Button type="button" variant="outline" disabled={index === 0} onClick={() => { setPlaying(false); go(index - 1); }}>Anterior</Button>
          <PlayButton playing={playing && !atEnd} onToggle={() => { if (atEnd) { setIndex(0); setPlaying(true); } else setPlaying(!playing); }} />
          <Button type="button" variant="outline" disabled={atEnd} onClick={() => { setPlaying(false); go(index + 1); }}>Próxima</Button>
        </div>
      </Card>

      <Panel title="Linha da vida">
        <ol className="space-y-2">
          {fate.stages.map((s, i) => (
            <li key={s.name}>
              <button type="button" aria-current={i === index ? "step" : undefined} onClick={() => { setPlaying(false); go(i); }}
                className="flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-xl border border-line px-3 text-left text-sm aria-[current=step]:border-primary-2 aria-[current=step]:bg-bg-2">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-bg-2 text-xs">{i + 1}</span>
                <span className="size-3 shrink-0 rounded-full" style={{ background: s.look.color }} />
                {s.name}
              </button>
            </li>
          ))}
        </ol>
      </Panel>

      {mass >= 0.08 && <Facts items={[
        ["Brilho na sequência principal", `≈ ${sig(luminosity(mass), 2)} × o do Sol`],
        ["Duração da sequência principal", `≈ ${duration(lifetimeYears(mass) * 365.25 * 86400)}`],
        ["Idade do Universo", `≈ ${num(13.8, 1)} bilhões de anos`],
      ]} />}

      <Sources
        notes={[
          "Modelo muito simplificado: o destino também depende da composição, da rotação, da perda de massa e de estrelas companheiras.",
          "Os limites de massa são aproximados, principalmente entre estrela de nêutrons e buraco negro.",
          "Brilho e duração usam relações aproximadas, apenas como ordem de grandeza. Tamanhos e cores são ilustrativos.",
        ]}
        links={[["NASA Science — Stars", "https://science.nasa.gov/universe/stars/"], ["ESA/Hubble — Stellar evolution", "https://esahubble.org/wordbank/stellar-evolution/"]]}
      />
    </div>
  );
}
