"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { num } from "@/lib/astro/format";
import { dateLabel, declination } from "@/lib/astro/seasons";
import { discUrl, TEXTURE_CREDIT } from "@/lib/astro/textures";
import { Globe } from "./globe";
import { Chips, Facts, Panel, PlayButton, Slider, Sources, usePlayback, useTicker } from "./ui";

const CITIES = {
  sp: { name: "São Paulo", lat: -23.5, lon: -46.6 },
  manaus: { name: "Manaus", lat: -3.1, lon: -60 },
  lisboa: { name: "Lisboa", lat: 38.7, lon: -9.1 },
  toquio: { name: "Tóquio", lat: 35.7, lon: 139.7 },
};
type City = keyof typeof CITIES;
const SUN: [number, number, number] = [-1, 0, 0.35];
const SUB = (Math.atan2(SUN[0], SUN[2]) * 180) / Math.PI;
const mod = (v: number, m: number) => ((v % m) + m) % m;

export function Rotation() {
  const [spin, setSpin] = useState(0);
  const [day, setDay] = useState(80);
  const [city, setCity] = useState<City>("sp");
  const [speed, setSpeed] = useState<"1" | "4" | "12">("4");
  const [spinning, setSpinning] = usePlayback(true);
  const [orbiting, setOrbiting] = usePlayback(false);
  useTicker(spinning, (s) => setSpin((v) => mod(v - s * 15 * Number(speed), 360)));
  useTicker(orbiting, (s) => setDay((d) => (d + s * 20 * Number(speed) / 4) % 365));

  const place = CITIES[city];
  // O meridiano voltado para o Sol é o meio-dia; cada 15° de longitude valem 1 hora.
  const hour = mod(12 + (place.lon - (spin + SUB)) / 15, 24);
  const clock = `${String(Math.floor(hour)).padStart(2, "0")}h${String(Math.floor((hour % 1) * 60)).padStart(2, "0")}`;
  const isDay = hour > 6 && hour < 18;
  const angle = (2 * Math.PI * (day - 355)) / 365.24;

  return (
    <div className="space-y-4">
      <Chips label="Cidade observada" value={city} onChange={setCity} options={(Object.keys(CITIES) as City[]).map((c) => [c, CITIES[c].name] as const)} />

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <h2 className="mb-2 text-sm text-muted">Rotação: dia e noite</h2>
          <Globe roll={declination(day)} spin={spin} sun={SUN} marker={place} label={`Terra girando; em ${place.name} ${isDay ? "é dia" : "é noite"}`} />
          <p role="status" className="mt-2 text-center font-display text-lg">{place.name}: {isDay ? "dia" : "noite"}, cerca de {clock}</p>
        </Card>
        <Card>
          <h2 className="mb-2 text-sm text-muted">Translação: um ano (visto de cima, fora de escala)</h2>
          <svg viewBox="0 0 300 260" className="w-full" role="img" aria-label={`Posição da Terra em ${dateLabel(day)}`}>
            <circle cx="150" cy="130" r="95" fill="none" stroke="#374062" strokeDasharray="4 5" />
            <image href={discUrl("sol")} x="122" y="102" width="56" height="56" />
            <image href={discUrl("terra")} x={150 + 95 * Math.cos(angle) - 14} y={130 - 95 * Math.sin(angle) - 14} width="28" height="28" />
            <text x="150" y="250" fontSize="13" fill="#94a3b8" textAnchor="middle">{dateLabel(day)}</text>
          </svg>
        </Card>
      </div>

      <Card className="space-y-3">
        <Slider label="Girar a Terra" value={spin} min={0} max={359} step={1} onChange={(v) => { setSpinning(false); setSpin(v); }} format={clock} />
        <Slider label="Mover na órbita" value={day} min={1} max={365} step={1} onChange={(v) => { setOrbiting(false); setDay(v); }} format={dateLabel(day)} />
        <Chips label="Velocidade" value={speed} onChange={setSpeed} options={[["1", "Lenta"], ["4", "Média"], ["12", "Rápida"]]} />
        <div className="flex flex-wrap gap-4">
          <div><p className="mb-1 text-xs text-muted">Rotação</p><PlayButton playing={spinning} onToggle={() => setSpinning(!spinning)} /></div>
          <div><p className="mb-1 text-xs text-muted">Translação</p><PlayButton playing={orbiting} onToggle={() => setOrbiting(!orbiting)} /></div>
        </div>
      </Card>

      <Facts items={[
        ["Rotação (dia sideral)", "23 h 56 min 4 s"],
        ["Dia solar médio", "24 h"],
        ["Translação", "≈ 365,25 dias"],
        ["Sentido da rotação", "Oeste → leste"],
        ["Velocidade no equador", `≈ ${num(1670)} km/h`],
        ["Velocidade orbital média", "≈ 29,8 km/s"],
      ]} />

      <Panel title="Por que 24 horas e não 23h56?">
        <p className="text-muted">Enquanto gira, a Terra também avança na órbita. Para o Sol voltar ao mesmo lugar do céu, ela precisa girar um pouco mais que uma volta completa, o que leva cerca de 4 minutos extras.</p>
      </Panel>
      <Panel title="Por que existe o ano bissexto?">
        <p className="text-muted">A volta ao redor do Sol leva cerca de um quarto de dia a mais que 365 dias. O dia extra a cada 4 anos (com algumas exceções em anos de virada de século) mantém o calendário alinhado às estações.</p>
      </Panel>

      <Sources
        notes={["Horário solar aproximado: não é o horário oficial do relógio (fusos).", "Nascer e pôr do Sol foram simplificados para 6h e 18h no rótulo dia/noite.", "As velocidades dos dois movimentos não estão na mesma proporção."]}
        links={[["NASA — Earth Fact Sheet", "https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html"], ["NASA Science — Earth", "https://science.nasa.gov/earth/facts/"], TEXTURE_CREDIT]}
      />
    </div>
  );
}
