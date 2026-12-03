"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { num } from "@/lib/astro/format";
import { dateLabel, daylightHours, declination, noonAltitude, season, sunDistance, TILT } from "@/lib/astro/seasons";
import { discUrl, TEXTURE_CREDIT } from "@/lib/astro/textures";
import { Globe } from "./globe";
import { Chips, Facts, Panel, PlayButton, Slider, Sources, usePlayback, useTicker } from "./ui";

const PLACES = [["-3.1", "Manaus (3° S)"], ["-15.8", "Brasília (16° S)"], ["-23.5", "São Paulo (23° S)"], ["-30", "Porto Alegre (30° S)"]] as const;
const NORTH = [["38.7", "Lisboa (39° N)"], ["51.5", "Londres (51° N)"], ["64.1", "Reykjavik (64° N)"]] as const;
const MARKS = [["79", "Equinócio de março"], ["172", "Solstício de junho"], ["266", "Equinócio de setembro"], ["355", "Solstício de dezembro"]] as const;

function Orbit({ day }: { day: number }) {
  // Eixo sempre apontando para a mesma direção no espaço; o Sol é que muda de lado.
  const angle = (2 * Math.PI * (day - 355)) / 365.24;
  const pos = (a: number) => [170 + 125 * Math.cos(a), 105 - 70 * Math.sin(a)] as const;
  const [x, y] = pos(angle);
  return (
    <svg viewBox="0 0 340 215" className="w-full" role="img" aria-label="Terra em órbita ao redor do Sol com o eixo inclinado">
      <ellipse cx="170" cy="105" rx="125" ry="70" fill="none" stroke="#374062" strokeDasharray="4 5" />
      <image href={discUrl("sol")} x="148" y="83" width="44" height="44" />
      {MARKS.map(([d]) => {
        const [mx, my] = pos((2 * Math.PI * (Number(d) - 355)) / 365.24);
        return <circle key={d} cx={mx} cy={my} r="4" fill="#64748b" />;
      })}
      <image href={discUrl("terra")} x={x - 15} y={y - 15} width="30" height="30" />
      <line x1={x - 10} y1={y + 21} x2={x + 10} y2={y - 21} stroke="#a78bfa" strokeWidth="2" />
      <g fill="#94a3b8" fontSize="11" textAnchor="middle">
        <text x="298" y="135">Dez</text><text x="170" y="20">Mar</text><text x="40" y="135">Jun</text><text x="170" y="198">Set</text>
      </g>
    </svg>
  );
}

function YearChart({ day, latitude, tilt }: { day: number; latitude: number; tilt: number }) {
  const px = (d: number) => 30 + (d / 365) * 300;
  const py = (h: number) => 130 - (h / 24) * 115;
  const line = (lat: number) => Array.from({ length: 74 }, (_, i) => `${px(i * 5)},${py(daylightHours(lat, declination(i * 5, tilt)))}`).join(" ");
  return (
    <svg viewBox="0 0 340 150" className="w-full" role="img" aria-label="Horas de Sol ao longo do ano">
      {[0, 6, 12, 18, 24].map((h) => <g key={h}><line x1="30" x2="330" y1={py(h)} y2={py(h)} stroke="#262d47" /><text x="24" y={py(h) + 4} fontSize="10" fill="#94a3b8" textAnchor="end">{h}h</text></g>)}
      <polyline points={line(latitude)} fill="none" stroke="#38bdf8" strokeWidth="2.5" />
      <polyline points={line(-latitude)} fill="none" stroke="#94a3b8" strokeDasharray="4 4" />
      <line x1={px(day)} x2={px(day)} y1="15" y2="130" stroke="#fbbf24" />
      <g fontSize="10" fill="#94a3b8" textAnchor="middle">{["jan", "abr", "jul", "out"].map((m, i) => <text key={m} x={px(i * 91 + 15)} y="144">{m}</text>)}</g>
    </svg>
  );
}

export function Seasons() {
  const [day, setDay] = useState(355);
  const [tilt, setTilt] = useState(TILT);
  const [hemisphere, setHemisphere] = useState<"sul" | "norte">("sul");
  const [place, setPlace] = useState<string>("-23.5");
  const [playing, setPlaying] = usePlayback(false);
  useTicker(playing, (s) => setDay((d) => (d + s * 30) % 365));

  const south = hemisphere === "sul";
  const options = south ? PLACES : NORTH;
  const latitude = Number(place);
  const dec = declination(day, tilt);
  const hours = daylightHours(latitude, dec);

  return (
    <div className="space-y-4">
      <Chips label="Hemisfério" value={hemisphere} options={[["sul", "Hemisfério Sul"], ["norte", "Hemisfério Norte"]]}
        onChange={(h) => { setHemisphere(h); setPlace(h === "sul" ? "-23.5" : "38.7"); }} />
      <Chips label="Cidade" value={place} options={options} onChange={setPlace} />

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <h2 className="mb-2 text-sm text-muted">A órbita (fora de escala)</h2>
          <Orbit day={day} />
        </Card>
        <Card>
          <h2 className="mb-2 text-sm text-muted">Luz do Sol chegando pela esquerda</h2>
          <Globe roll={dec} spin={-47} sun={[-1, 0, 0.15]} marker={{ lat: latitude, lon: -47 }} label={`Terra com o polo ${dec > 0 ? "norte" : "sul"} inclinado para o Sol`} />
          <p className="text-center text-xs text-muted">O ponto azul marca só a latitude da cidade.</p>
        </Card>
      </div>

      <Card className="space-y-3">
        <p role="status" className="font-display text-xl font-semibold">{dateLabel(day)}: {season(day, south)}</p>
        <Slider label="Dia do ano" value={day} min={1} max={365} step={0.5} onChange={(v) => { setPlaying(false); setDay(v); }} format={dateLabel(day)} />
        <Chips label="Datas marcantes" value={String(Math.round(day))} options={MARKS} onChange={(d) => { setPlaying(false); setDay(Number(d)); }} />
        <Slider label="E se o eixo tivesse outra inclinação?" value={tilt} min={0} max={45} step={0.01} onChange={setTilt}
          format={`${num(tilt, 1)}°${Math.abs(tilt - TILT) < 0.05 ? " (real)" : " (experimento)"}`} />
        <PlayButton playing={playing} onToggle={() => setPlaying(!playing)} />
      </Card>

      <Facts items={[
        ["Horas de Sol", `${num(hours, 1)} h`],
        ["Sol ao meio-dia", `${num(Math.max(0, noonAltitude(latitude, dec)))}° acima do horizonte`],
        ["Declinação do Sol", `${num(dec, 1)}°`],
        ["Distância ao Sol", `${num(sunDistance(day), 1)} milhões de km`],
        ["No Sul é", season(day, true)],
        ["No Norte é", season(day, false)],
      ]} />

      <Panel title="Duração do dia ao longo do ano">
        <YearChart day={day} latitude={latitude} tilt={tilt} />
        <p className="text-sm text-muted">Linha azul: a cidade escolhida. Tracejada: a mesma latitude no outro hemisfério.</p>
      </Panel>

      <Panel title="Não é a distância, é a inclinação">
        <p className="text-muted">A Terra fica mais perto do Sol no começo de janeiro e mais longe no começo de julho. Se a distância causasse as estações, os dois hemisférios teriam verão juntos. O que muda é o ângulo da luz e a duração do dia, por causa do eixo inclinado cerca de {num(TILT, 1)}°. Coloque a inclinação em 0° e veja as estações quase desaparecerem.</p>
      </Panel>

      <Sources
        notes={["Datas e declinação aproximadas; equinócios e solstícios variam cerca de um dia entre os anos.", "Horas de Sol sem refração atmosférica nem relevo."]}
        links={[["NASA Space Place — Seasons", "https://spaceplace.nasa.gov/seasons/en/"], ["NASA — Earth Fact Sheet", "https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html"], TEXTURE_CREDIT]}
      />
    </div>
  );
}
