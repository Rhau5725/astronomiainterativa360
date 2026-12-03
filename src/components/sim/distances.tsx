"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { AU_KM } from "@/lib/astro/bodies";
import { duration, LIGHT_KMS, LY_KM, SPEEDS, TARGETS } from "@/lib/astro/distances";
import { num, scientific, sig } from "@/lib/astro/format";
import { Facts, Panel, PlayButton, Select, Sources, useTicker } from "./ui";

const big = (v: number) => (v >= 1e9 ? scientific(v) : v >= 100 ? num(v) : sig(v, 3));
const MIN = Math.log10(1e5), MAX = Math.log10(3e19);
const place = (km: number) => ((Math.log10(km) - MIN) / (MAX - MIN)) * 100;

/** Pulso de luz saindo da origem em tempo real ou acelerado. */
function LightRace({ km, name }: { km: number; name: string }) {
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const total = km / LIGHT_KMS;
  const speedUp = total <= 12 ? 1 : total / 8;
  useTicker(playing && t < total, (s) => setT((v) => Math.min(total, v + s * speedUp)));
  return (
    <Panel title="Quanto a luz demora">
      <p className="text-sm text-muted">{name}: a luz leva <strong className="text-text">{duration(total)}</strong>. Animação {speedUp === 1 ? "em tempo real" : "muito acelerada"}.</p>
      <div className="relative h-8 rounded-full bg-bg-2">
        <span className="absolute top-1/2 size-4 -translate-y-1/2 rounded-full bg-amber-300 shadow-[0_0_16px_6px_rgba(252,211,77,.5)]"
          style={{ left: `calc(${(t / total) * 100}% - ${(t / total) * 16}px)` }} />
      </div>
      <PlayButton playing={playing && t < total} onToggle={() => { if (t >= total) { setT(0); setPlaying(true); } else setPlaying(!playing); }} />
    </Panel>
  );
}

export function Distances() {
  const [targetId, setTarget] = useState("lua");
  const [speedId, setSpeed] = useState("aviao");
  const target = TARGETS.find((t) => t.id === targetId)!;
  const speed = SPEEDS.find((s) => s.id === speedId)!;
  const groups = [...new Set(TARGETS.map((t) => t.group))];

  return (
    <div className="space-y-4">
      <Card className="flex flex-col gap-3 sm:flex-row">
        <Select label="Destino" value={targetId} onChange={setTarget} options={TARGETS.map((t) => [t.id, t.name] as const)} />
        <Select label="Velocidade" value={speedId} onChange={setSpeed} options={SPEEDS.map((s) => [s.id, s.name] as const)} />
      </Card>

      <Card className="text-center">
        <p className="text-sm text-muted">Tempo de viagem em linha reta, com velocidade constante</p>
        <p role="status" className="mt-1 font-display text-3xl font-semibold text-primary-2">{duration(target.km / speed.kms)}</p>
        {!speed.real && <p className="mt-2 text-sm text-amber-300">{speed.id === "luz" ? "Nada com massa alcança a velocidade da luz." : "Velocidade hipotética: nenhuma nave atual chega perto disso."}</p>}
      </Card>

      <Facts items={[
        ["Quilômetros", `${big(target.km)} km`],
        ["Unidades astronômicas", `${big(target.km / AU_KM)} UA`],
        ["Anos-luz", `${big(target.km / LY_KM)} a.l.`],
      ]} />
      {target.note && <p className="text-sm text-muted">{target.note}</p>}

      <LightRace key={target.id} km={target.km} name={target.name} />

      <Panel title="Mapa de escalas (logarítmico)">
        <p className="text-sm text-muted">Toque em um destino. A barra não é linear: em escala real, os primeiros itens seriam invisíveis ao lado dos últimos.</p>
        {groups.map((group) => (
          <div key={group}>
            <h3 className="mt-3 mb-1 text-sm font-semibold">{group}</h3>
            <ul>
              {TARGETS.filter((t) => t.group === group).map((t) => (
                <li key={t.id}>
                  <button type="button" aria-pressed={t.id === targetId} onClick={() => setTarget(t.id)}
                    className="grid min-h-11 w-full cursor-pointer grid-cols-[9rem_1fr] items-center gap-2 rounded-lg px-1 text-left text-sm text-muted aria-pressed:bg-bg-2 aria-pressed:text-text">
                    <span>{t.name}</span>
                    <span className="relative h-1 rounded bg-line"><span className="absolute -top-1 size-3 -translate-x-1/2 rounded-full bg-primary-2" style={{ left: `${place(t.km)}%` }} /></span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Panel>

      <Panel title="Tempo de viagem e tempo-luz">
        <p className="text-muted">O ano-luz é uma distância: o que a luz percorre em um ano. O tempo-luz diz há quanto tempo saiu a luz que vemos. Já o tempo de viagem depende da velocidade da nave e, na prática, de trajetórias curvas, gravidade e manobras, que este cálculo não considera.</p>
      </Panel>

      <Sources
        notes={["Distâncias médias ou aproximadas.", "A calculadora é uma comparação didática, não um planejamento de missão."]}
        links={[["NASA — Planetary Fact Sheet", "https://nssdc.gsfc.nasa.gov/planetary/factsheet/"], ["NASA Science — Voyager", "https://science.nasa.gov/mission/voyager/"], ["NASA Science — Parker Solar Probe", "https://science.nasa.gov/mission/parker-solar-probe/"], ["NASA Science — Galaxies", "https://science.nasa.gov/universe/galaxies/"]]}
      />
    </div>
  );
}
