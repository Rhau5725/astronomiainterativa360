"use client";

import { RotateCcw, TriangleAlert } from "lucide-react";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  ECLIPSE_LIMIT_DEG, lunarType, MOON_INCLINATION_DEG, MOON_MEAN_KM, MOON_RADIUS_KM, moonLatitude, moonRadiusDeg,
  obscuration, PENUMBRA_KM, solarType, SUN_RADIUS_DEG, UMBRA_KM,
} from "@/lib/astro/eclipse";
import { num } from "@/lib/astro/format";
import { discUrl, TEXTURE_CREDIT } from "@/lib/astro/textures";
import { mark } from "@/lib/store";
import { Chips, Panel, PlayButton, Slider, Sources, usePlayback, useTicker } from "./ui";

type Kind = "solar" | "lunar";
const PRESETS = {
  "solar-total": { label: "Solar total", kind: "solar", x: 0, y: 0, distance: 363_000 },
  "solar-parcial": { label: "Solar parcial", kind: "solar", x: 0, y: 0.3, distance: 384_400 },
  "solar-anular": { label: "Solar anular", kind: "solar", x: 0, y: 0, distance: 405_000 },
  "lunar-total": { label: "Lunar total", kind: "lunar", x: 0, y: 0, distance: MOON_MEAN_KM },
  "lunar-parcial": { label: "Lunar parcial", kind: "lunar", x: 0, y: 4600, distance: MOON_MEAN_KM },
  "lunar-penumbral": { label: "Lunar penumbral", kind: "lunar", x: 0, y: 7500, distance: MOON_MEAN_KM },
} as const;
type PresetId = keyof typeof PRESETS;

const EXPLAIN: Record<string, string> = {
  "solar-total": "A Lua Nova passa exatamente diante do Sol e, por estar relativamente próxima, parece grande o bastante para cobri-lo. Só quem está na estreita faixa da umbra vê a totalidade e a coroa solar.",
  "solar-parcial": "A Lua cobre apenas parte do Sol. É o que vê quem está na penumbra.",
  "solar-anular": "O alinhamento é central, mas a Lua está mais distante e parece menor que o Sol: sobra um anel brilhante. O anel é perigoso para os olhos como o Sol inteiro.",
  "solar-nenhum": "Os discos não se sobrepõem: deste ponto de observação não há eclipse.",
  "lunar-total": "Na Lua Cheia, a Lua entra inteira na umbra da Terra. Ela costuma ficar avermelhada porque a atmosfera terrestre desvia parte da luz solar, principalmente a avermelhada, para dentro da sombra.",
  "lunar-parcial": "Apenas parte da Lua entra na umbra, e vemos uma “mordida” escura no disco.",
  "lunar-penumbral": "A Lua atravessa a penumbra, mas não toca a umbra. O escurecimento é sutil e difícil de perceber.",
  "lunar-nenhum": "A Lua passa fora das sombras da Terra: é uma Lua Cheia comum.",
};
const NAMES: Record<string, string> = {
  total: "total", anular: "anular", parcial: "parcial", penumbral: "penumbral", nenhum: "sem eclipse",
};

/** Esquema lateral: Sol, corpo que projeta a sombra e alvo. Proporções exageradas. */
function Alignment({ kind, offset, umbraReaches }: { kind: Kind; offset: number; umbraReaches: boolean }) {
  const solar = kind === "solar";
  const sun = { x: 50, r: 44 };
  const caster = { x: solar ? 210 : 185, r: solar ? 12 : 24, y: 100 };
  const target = { x: solar ? 300 : 305, r: solar ? 24 : 12 };
  if (solar) caster.y = 100 - offset;
  const targetY = solar ? 100 : 100 - offset;
  const end = 350;
  // Raios tangentes: externos (mesmo lado) delimitam a umbra; cruzados, a penumbra.
  const ray = (sunSide: number, bodySide: number) => {
    const y1 = 100 + sunSide * sun.r;
    const y2 = caster.y + bodySide * caster.r;
    return y2 + ((y2 - y1) / (caster.x - sun.x)) * (end - caster.x);
  };
  const apex = caster.x + (caster.r * (caster.x - sun.x)) / (sun.r - caster.r);
  const umbraEnd = solar && !umbraReaches ? target.x - target.r - 18 : Math.min(apex, end);
  const half = (x: number) => Math.max(0, caster.r * (1 - (x - caster.x) / (umbraEnd - caster.x)));
  return (
    <svg viewBox="0 0 360 200" className="w-full" role="img"
      aria-label={solar ? "Alinhamento Sol, Lua e Terra com as sombras da Lua" : "Alinhamento Sol, Terra e Lua com as sombras da Terra"}>
      <polygon fill="#64748b" opacity="0.25" points={`${caster.x},${caster.y - caster.r} ${end},${ray(1, -1)} ${end},${ray(-1, 1)} ${caster.x},${caster.y + caster.r}`} />
      <polygon fill="#000" opacity="0.8" points={`${caster.x},${caster.y - caster.r} ${umbraEnd},${caster.y - half(umbraEnd)} ${umbraEnd},${caster.y + half(umbraEnd)} ${caster.x},${caster.y + caster.r}`} />
      <image href={discUrl("sol")} x={sun.x - sun.r} y={100 - sun.r} width={2 * sun.r} height={2 * sun.r} />
      <image href={discUrl(solar ? "lua" : "terra")} x={caster.x - caster.r} y={caster.y - caster.r} width={2 * caster.r} height={2 * caster.r} />
      <image href={discUrl(solar ? "terra" : "lua")} x={target.x - target.r} y={targetY - target.r} width={2 * target.r} height={2 * target.r} />
      <g fill="#94a3b8" fontSize="13" textAnchor="middle">
        <text x={sun.x} y="164">Sol</text>
        <text x={caster.x} y="164">{solar ? "Lua" : "Terra"}</text>
        <text x={target.x} y="164">{solar ? "Terra" : "Lua"}</text>
        <text x="130" y="192">Escuro: umbra · Cinza: penumbra</text>
      </g>
    </svg>
  );
}

// Raios da coroa: formato ilustrativo, gerado uma vez.
const STREAMERS = Array.from({ length: 90 }, (_, i) => {
  const noise = (n: number) => Math.abs(Math.sin(n * 12.9898) * 43758.5453) % 1;
  const angle = (i / 90) * Math.PI * 2;
  const length = 68 + noise(i + 1) * 28 + 30 * Math.abs(Math.cos(angle)) ** 3;
  return { x: Math.cos(angle) * length, y: Math.sin(angle) * length, width: 1 + noise(i + 7) * 4 };
});

function SolarView({ x, y, moon }: { x: number; y: number; moon: number }) {
  const id = useId();
  const scale = 55 / SUN_RADIUS_DEG;
  const type = solarType(Math.hypot(x, y), moon);
  const total = type === "total";
  return (
    <svg viewBox="-180 -110 360 220" className="w-full rounded-xl" role="img" aria-label={`Aparência do Sol: ${NAMES[type]}`}>
      <defs>
        <radialGradient id={`${id}s`}><stop offset="0" stopColor="#fffdf2" /><stop offset="0.7" stopColor="#ffe9a3" /><stop offset="1" stopColor="#f59e0b" /></radialGradient>
        <radialGradient id={`${id}g`}><stop offset="0.45" stopColor="#fff" stopOpacity="0.9" /><stop offset="0.62" stopColor="#dbe7ff" stopOpacity="0.3" /><stop offset="1" stopColor="#dbe7ff" stopOpacity="0" /></radialGradient>
        <filter id={`${id}b`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.5" /></filter>
      </defs>
      <rect x="-180" y="-110" width="360" height="220" fill={total ? "#03050c" : "#0d1b3d"} />
      {total ? (
        <>
          <g stroke="#e8efff" strokeOpacity="0.22" filter={`url(#${id}b)`}>
            {STREAMERS.map((s, i) => <line key={i} x2={s.x} y2={s.y} strokeWidth={s.width} />)}
          </g>
          <circle r="115" fill={`url(#${id}g)`} />
        </>
      ) : <circle r="90" fill={`url(#${id}g)`} opacity="0.45" />}
      <circle r="55" fill={`url(#${id}s)`} />
      <circle cx={x * scale} cy={-y * scale} r={moon * scale} fill="#030408" />
    </svg>
  );
}

function LunarView({ x, y }: { x: number; y: number }) {
  const id = useId();
  const s = 100 / PENUMBRA_KM;
  const r = MOON_RADIUS_KM * s;
  const type = lunarType(Math.hypot(x, y));
  const cx = x * s;
  const cy = -y * s;
  return (
    <svg viewBox="-180 -110 360 220" className="w-full rounded-xl bg-[#03050c]" role="img" aria-label={`Aparência da Lua: eclipse ${NAMES[type]}`}>
      <defs>
        <radialGradient id={`${id}p`}><stop offset={UMBRA_KM / PENUMBRA_KM} stopColor="#000" stopOpacity="0.7" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
        <radialGradient id={`${id}u`} gradientUnits="userSpaceOnUse" r={UMBRA_KM * s}><stop offset="0" stopColor="#4a1408" /><stop offset="0.75" stopColor="#8a2f12" /><stop offset="1" stopColor="#a8603c" /></radialGradient>
        <clipPath id={`${id}m`}><circle cx={cx} cy={cy} r={r} /></clipPath>
      </defs>
      <image href={discUrl("lua")} x={cx - r} y={cy - r} width={2 * r} height={2 * r} />
      <g clipPath={`url(#${id}m)`} style={{ mixBlendMode: "multiply" }}>
        <circle r={PENUMBRA_KM * s} fill={`url(#${id}p)`} />
        <circle r={UMBRA_KM * s} fill={`url(#${id}u)`} />
      </g>
      <circle r={UMBRA_KM * s} fill="none" stroke="#f87171" strokeDasharray="3 4" opacity="0.7" />
      <circle r={PENUMBRA_KM * s} fill="none" stroke="#64748b" strokeDasharray="3 4" />
    </svg>
  );
}

function Inclination() {
  const [angle, setAngle] = useState(60);
  const beta = moonLatitude(angle);
  const possible = Math.abs(beta) <= ECLIPSE_LIMIT_DEG;
  const px = (a: number) => 20 + (a / 360) * 320;
  const py = (b: number) => 70 - b * 10;
  const curve = Array.from({ length: 73 }, (_, i) => `${px(i * 5)},${py(moonLatitude(i * 5))}`).join(" ");
  return (
    <Panel title="Por que não há eclipse todo mês?">
      <p className="text-sm text-muted">A órbita da Lua é inclinada cerca de {num(MOON_INCLINATION_DEG, 1)}° em relação ao plano da órbita da Terra (a eclíptica). As duas se cruzam em dois pontos, os nodos. Só há eclipse se a Lua Nova ou Cheia acontecer perto de um deles.</p>
      <svg viewBox="0 0 360 140" className="w-full" role="img" aria-label={`Lua a ${num(beta, 1)} graus da eclíptica`}>
        <rect x="20" y={py(ECLIPSE_LIMIT_DEG)} width="320" height={py(-ECLIPSE_LIMIT_DEG) - py(ECLIPSE_LIMIT_DEG)} fill="#8b5cf6" opacity="0.2" />
        <line x1="20" y1="70" x2="340" y2="70" stroke="#fbbf24" />
        <polyline points={curve} fill="none" stroke="#94a3b8" strokeWidth="2" />
        <circle cx={px(angle)} cy={py(beta)} r="7" fill="#e5e7eb" />
        <g fill="#94a3b8" fontSize="12">
          <text x="20" y="132">nodo</text><text x="180" y="132" textAnchor="middle">nodo</text><text x="340" y="132" textAnchor="end">nodo</text>
          <text x="340" y="14" textAnchor="end">Faixa roxa: eclipse possível</text>
        </g>
      </svg>
      <Slider label="Posição da Lua em relação ao nodo" value={angle} min={0} max={360} step={1} onChange={setAngle} format={`${angle}°`} />
      <p role="status" className="text-sm">
        A Lua está a <strong>{num(Math.abs(beta), 1)}°</strong> da eclíptica (cerca de {num(Math.abs(Math.sin((beta * Math.PI) / 180)) * MOON_MEAN_KM / 1000)} mil km).{" "}
        {possible ? "Se for Lua Nova ou Cheia, pode haver eclipse." : "Mesmo na Lua Nova ou Cheia, as sombras passam acima ou abaixo: sem eclipse."}
      </p>
    </Panel>
  );
}

export function Eclipses() {
  const [preset, setPreset] = useState<PresetId>("solar-total");
  const [pos, setPos] = useState<{ x: number; y: number; distance: number }>(PRESETS["solar-total"]);
  const [playing, setPlaying] = usePlayback(false);
  const kind: Kind = PRESETS[preset].kind;
  const solar = kind === "solar";
  const limit = solar ? 0.8 : 12_000;

  const load = (id: PresetId) => { setPlaying(false); setPreset(id); setPos(PRESETS[id]); };
  useTicker(playing, (s) => setPos((p) => {
    const x = p.x + (s * limit) / 5;
    return { ...p, x: x > limit ? -limit : x };
  }));

  const moon = moonRadiusDeg(pos.distance);
  const separation = Math.hypot(pos.x, pos.y);
  const type = solar ? solarType(separation, moon) : lunarType(separation);
  const key = `${kind}-${type}`;

  return (
    <div className="space-y-4">
      <Chips label="Tipo de eclipse" value={preset} onChange={(id) => { load(id); mark(`eclipse:${PRESETS[id].kind}`); }}
        options={(Object.keys(PRESETS) as PresetId[]).map((id) => [id, PRESETS[id].label] as const)} />

      {solar && (
        <div role="note" className="flex gap-3 rounded-2xl border border-amber-400/60 bg-card p-4 text-sm">
          <TriangleAlert className="size-5 shrink-0 text-amber-300" aria-hidden />
          <p><strong>Nunca olhe diretamente para o Sol sem proteção apropriada.</strong> Use óculos ou filtros solares certificados (ISO 12312-2) ou observe por projeção. Óculos escuros, radiografias, filmes e vidro fumê não protegem. Não aponte binóculos ou telescópios para o Sol sem filtro próprio instalado na frente do instrumento. Só durante a fase de totalidade, com o Sol completamente coberto, é seguro olhar sem filtro.</p>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <h2 className="mb-2 text-sm text-muted">Visto da Terra</h2>
          {solar ? <SolarView x={pos.x} y={pos.y} moon={moon} /> : <LunarView x={pos.x} y={pos.y} />}
          <p role="status" className="mt-3 font-display text-lg font-semibold">
            {type === "nenhum" ? "Sem eclipse" : `Eclipse ${solar ? "solar" : "lunar"} ${NAMES[type]}`}
          </p>
          {solar && <p className="text-sm text-muted">{num(obscuration(separation, moon) * 100)}% da área do Sol encoberta</p>}
        </Card>
        <Card>
          <h2 className="mb-2 text-sm text-muted">Alinhamento (fora de escala)</h2>
          <Alignment kind={kind} offset={(pos.y / limit) * 55} umbraReaches={moon >= SUN_RADIUS_DEG} />
        </Card>
      </div>

      <Card className="space-y-2">
        <Slider label="Avanço da Lua" value={pos.x} min={-limit} max={limit} step={limit / 200}
          onChange={(x) => { setPlaying(false); setPos((p) => ({ ...p, x })); }}
          format={solar ? `${num(pos.x, 2)}°` : `${num(pos.x)} km`} />
        <Slider label="Desalinhamento vertical" value={pos.y} min={-limit} max={limit} step={limit / 200}
          onChange={(y) => setPos((p) => ({ ...p, y }))} format={solar ? `${num(pos.y, 2)}°` : `${num(pos.y)} km`} />
        {solar && <Slider label="Distância Terra–Lua" value={pos.distance} min={356_500} max={406_700} step={100}
          onChange={(distance) => setPos((p) => ({ ...p, distance }))} format={`${num(pos.distance)} km`} />}
        <div className="flex flex-wrap gap-2">
          <PlayButton playing={playing} onToggle={() => setPlaying(!playing)} />
          <Button type="button" variant="outline" onClick={() => load(preset)}><RotateCcw className="size-4" aria-hidden /> Reiniciar</Button>
        </div>
      </Card>

      <Panel title="Como acontece"><p>{EXPLAIN[key]}</p></Panel>
      <Inclination />

      <Sources
        notes={[
          "As vistas da Terra usam os tamanhos aparentes calculados para o Sol e a Lua; o esquema de alinhamento tem proporções exageradas.",
          "As cores e o formato da coroa solar são ilustrativos; na realidade variam a cada eclipse.",
          "Sombras lunares calculadas na distância média da Lua, sem o pequeno alargamento causado pela atmosfera.",
          "O limite de 1,5° é aproximado. Este simulador não prevê datas de eclipses reais.",
        ]}
        links={[
          ["NASA Science — Eclipses", "https://science.nasa.gov/eclipses/"],
          ["NASA — Eclipse Safety", "https://science.nasa.gov/eclipses/safety/"],
          TEXTURE_CREDIT,
        ]}
      />
    </div>
  );
}
