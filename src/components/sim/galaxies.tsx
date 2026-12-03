"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { FavoriteButton } from "@/components/app/favorite-button";
import { Card } from "@/components/ui/card";
import { GALAXIES, particles, SHAPES, type Shape } from "@/lib/astro/galaxies";
import { useHash } from "@/lib/hash";
import { Chips, Panel, PlayButton, Slider, Sources, usePlayback, useTicker } from "./ui";

function Model({ shape }: { shape: Shape }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const points = useMemo(() => particles(shape), [shape]);
  const [view, setView] = useState({ yaw: 0.4, pitch: 0.9 });
  const [playing, setPlaying] = usePlayback(true);
  const drag = useRef<{ x: number; y: number } | null>(null);
  useTicker(playing, (s) => setView((v) => ({ ...v, yaw: v.yaw + s * 0.15 })));

  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#03050c";
    ctx.fillRect(0, 0, 600, 450);
    ctx.globalCompositeOperation = "lighter";
    const cy = Math.cos(view.yaw), sy = Math.sin(view.yaw), cp = Math.cos(view.pitch), sp = Math.sin(view.pitch);
    for (const [x, y, z, tone] of points) {
      const rx = x * cy - z * sy, rz = x * sy + z * cy;
      const ry = y * cp - rz * sp;
      ctx.fillStyle = tone < 0.2 ? "rgba(255,220,160,.55)" : tone < 0.6 ? "rgba(215,225,255,.45)" : "rgba(130,170,255,.5)";
      ctx.beginPath();
      ctx.arc(300 + rx * 240, 225 - ry * 240, tone < 0.2 ? 2.1 : 1.5, 0, 7);
      ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
  }, [points, view]);

  return (
    <div className="space-y-2">
      <canvas ref={ref} width={600} height={450} className="w-full cursor-grab touch-none rounded-xl" role="img" aria-label="Modelo 3D ilustrativo; arraste para girar"
        onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId); setPlaying(false); }}
        onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}
        onPointerMove={(e) => {
          const from = drag.current;
          if (!from) return;
          const dx = e.clientX - from.x, dy = e.clientY - from.y;
          drag.current = { x: e.clientX, y: e.clientY };
          setView((v) => ({ yaw: v.yaw + dx * 0.01, pitch: Math.max(0, Math.min(1.57, v.pitch + dy * 0.01)) }));
        }} />
      <p className="text-xs text-muted">Representação artística feita com pontos. Arraste para girar.</p>
      <Slider label="Inclinação (de lado → de frente)" value={view.pitch} min={0} max={1.57} step={0.01} onChange={(pitch) => setView((v) => ({ ...v, pitch }))} format={`${Math.round((view.pitch * 180) / Math.PI)}°`} />
      <PlayButton playing={playing} onToggle={() => setPlaying(!playing)} />
    </div>
  );
}

export function Galaxies() {
  const [hash, setHash] = useHash();
  const galaxy = GALAXIES.find((g) => g.id === hash) ?? GALAXIES[0];

  return (
    <div className="space-y-4">
      <Chips label="Galáxia" value={galaxy.id} onChange={setHash} options={GALAXIES.map((g) => [g.id, g.name] as const)} />

      <Card className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-semibold">{galaxy.name}</h2>
            <p className="text-sm text-muted">{galaxy.type} · {galaxy.distance}</p>
          </div>
          <FavoriteButton id={`gal:${galaxy.id}`} name={galaxy.name} />
        </div>
        <p>{galaxy.text}</p>
        <ul className="list-disc space-y-1 pl-5 text-muted">{galaxy.facts.map((f) => <li key={f}>{f}</li>)}</ul>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <h2 className="mb-2 font-semibold">{galaxy.artistic ? "Concepção artística" : "Imagem real (telescópio)"}</h2>
          <Image src={`/galaxias/${galaxy.image}.webp`} alt={`${galaxy.artistic ? "Concepção artística" : "Imagem"} de ${galaxy.name}`} width={900} height={900} unoptimized className="h-auto w-full rounded-xl" />
          {galaxy.imageNote && <p className="mt-2 text-sm text-amber-300">{galaxy.imageNote}</p>}
          <p className="mt-2 text-xs text-muted">Crédito: {galaxy.credit}</p>
        </Card>
        <Card>
          <h2 className="mb-2 font-semibold">Modelo 3D do formato</h2>
          <Model key={galaxy.shape} shape={galaxy.shape} />
        </Card>
      </div>

      <Panel title="Os quatro formatos">
        <dl className="grid gap-2 sm:grid-cols-2">
          {(Object.keys(SHAPES) as Shape[]).map((shape) => (
            <div key={shape} className={`rounded-xl border p-3 ${shape === galaxy.shape ? "border-primary-2" : "border-line"}`}>
              <dt className="font-semibold">{{ espiral: "Espiral", barrada: "Espiral barrada", eliptica: "Elíptica", irregular: "Irregular" }[shape]}</dt>
              <dd className="text-sm text-muted">{SHAPES[shape]}</dd>
            </div>
          ))}
        </dl>
      </Panel>

      <Sources
        notes={["Distâncias aproximadas.", "Cores de imagens astronômicas podem ser processadas ou atribuídas.", "O modelo 3D mostra só o formato geral; não reproduz a galáxia estrela por estrela."]}
        links={[["NASA Science — Galaxies", "https://science.nasa.gov/universe/galaxies/"], ["ESA/Hubble — Galaxies", "https://esahubble.org/science/galaxies/"], ["Créditos das imagens", "/galaxias/CREDITOS.md"]]}
      />
    </div>
  );
}
