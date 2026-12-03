"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { num, sig } from "@/lib/astro/format";
import { EARTH_G, fallSeconds, jumpHeight, weightN, WORLDS } from "@/lib/astro/gravity";
import { discUrl, TEXTURE_CREDIT } from "@/lib/astro/textures";
import { Chips, Facts, Panel, Sources, useTicker } from "./ui";

const DROP_M = 10;

function Drop({ g, name }: { g: number; name: string }) {
  const [time, setTime] = useState<number | null>(null);
  const earth = fallSeconds(DROP_M, EARTH_G);
  const here = fallSeconds(DROP_M, g);
  const end = Math.max(earth, here);
  const running = time !== null && time < end;
  useTicker(running, (s) => setTime((t) => Math.min(end, (t ?? 0) + s)));
  const height = (gravity: number) => Math.min(1, (gravity * (time ?? 0) ** 2) / 2 / DROP_M);
  return (
    <Panel title={`Queda de ${DROP_M} metros, sem resistência do ar`}>
      <div className="grid grid-cols-2 gap-3">
        {([["Terra", EARTH_G, earth], [name, g, here]] as const).map(([label, gravity, total], i) => (
          <div key={i} className="text-center text-sm">
            <div className="relative mx-auto h-48 w-full rounded-xl border-b-4 border-muted bg-bg-2">
              <span className="absolute left-1/2 size-4 -translate-x-1/2 rounded-full bg-accent" style={{ top: `calc(${height(gravity)} * (100% - 1rem))` }} />
            </div>
            <p className="mt-2">{label}: <strong>{num(total, 2)} s</strong></p>
          </div>
        ))}
      </div>
      <Button type="button" onClick={() => setTime(0)} disabled={running}>Soltar os objetos</Button>
    </Panel>
  );
}

export function Gravity() {
  const [text, setText] = useState("70");
  const [id, setId] = useState("lua");
  const mass = Math.max(0, Math.min(100_000, Number(text.replace(",", ".")) || 0));
  const world = WORLDS.find((w) => w.id === id)!;
  const ratio = world.gravity / EARTH_G;
  const sorted = [...WORLDS].sort((a, b) => b.gravity - a.gravity);

  return (
    <div className="space-y-4">
      <Card className="space-y-3">
        <label htmlFor="massa" className="block text-sm">Sua massa em quilogramas</label>
        <input id="massa" inputMode="decimal" value={text} onChange={(e) => setText(e.target.value)}
          className="min-h-12 w-full max-w-xs rounded-xl border border-line bg-bg px-3 text-lg" />
        <Chips label="Mundo" value={id} onChange={setId} options={WORLDS.map((w) => [w.id, w.name] as const)} />
      </Card>

      <Card className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={discUrl(world.id)} alt="" width={140} height={140} />
        <p role="status" className="font-display text-xl">
          {world.id === "lua" || world.id === "terra" ? "Na " : "Em "}<strong>{world.name}</strong>, uma balança calibrada para a Terra marcaria{" "}
          <strong className="text-3xl text-primary-2">{num(mass * ratio, 1)} kg</strong>
        </p>
      </Card>

      <Facts items={[
        ["Sua massa (não muda)", `${num(mass, 1)} kg`],
        ["Gravidade local", `${num(world.gravity, 1)} m/s²`],
        ["Peso (força)", `${num(weightN(mass, world.gravity))} N`],
        ["Comparado à Terra", `${num(ratio * 100)}%`],
        ["Salto de 40 cm na Terra", `${sig(jumpHeight(40, world.gravity), 2)} cm`],
        ["Superfície sólida?", world.solid ? "Sim" : "Não"],
      ]} />

      {!world.solid && <p role="note" className="rounded-2xl border border-amber-400/60 bg-card p-4 text-sm">{world.name} não tem superfície sólida. A gravidade indicada vale para a altura da atmosfera onde a pressão é de 1 bar: não seria possível ficar em pé ali.</p>}

      <Drop key={world.id} g={world.gravity} name={world.name} />

      <Panel title="Compare todos os mundos">
        <ul className="space-y-1.5">
          {sorted.map((w) => (
            <li key={w.id} className="grid grid-cols-[5.5rem_1fr_5rem] items-center gap-2 text-sm">
              <span className={w.id === id ? "font-semibold text-primary-2" : "text-muted"}>{w.name}</span>
              <span className="h-3 rounded-full bg-bg-2"><span className="block h-3 rounded-full bg-primary" style={{ width: `${(w.gravity / sorted[0].gravity) * 100}%` }} /></span>
              <span className="text-right tabular-nums">{num(mass * (w.gravity / EARTH_G))} kg</span>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel title="Massa não é peso">
        <p className="text-muted">A massa é a quantidade de matéria do seu corpo e é a mesma em qualquer lugar. O peso é a força com que um mundo puxa essa massa, medida em newtons, e muda conforme a gravidade. Balanças de banheiro medem a força e mostram o resultado em kg supondo a gravidade da Terra.</p>
      </Panel>

      <Sources
        notes={["Valores médios de gravidade; variam com latitude e altitude.", "A simulação de queda e o salto ignoram resistência do ar e trajes."]}
        links={[["NASA — Planetary Fact Sheet", "https://nssdc.gsfc.nasa.gov/planetary/factsheet/"], TEXTURE_CREDIT]}
      />
    </div>
  );
}
