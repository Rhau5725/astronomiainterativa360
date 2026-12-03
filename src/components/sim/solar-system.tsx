"use client";

import { RotateCcw, RotateCw, ZoomIn, ZoomOut } from "lucide-react";
import dynamic from "next/dynamic";
import { Component, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PLANETS } from "@/lib/astro/bodies";
import { num, scientific, sig } from "@/lib/astro/format";
import { TEXTURE_CREDIT } from "@/lib/astro/textures";
import { Solar2D } from "./solar-2d";
import type { CameraApi, SceneProps } from "./solar-3d";
import { Chips, Panel, PlayButton, Slider, Sources, usePlayback } from "./ui";

const Loading = () => <p role="status" className="grid h-full place-items-center text-sm text-muted">Carregando a simulação 3D…</p>;
const Solar3D = dynamic(() => import("./solar-3d"), { ssr: false, loading: Loading });
const SPEEDS = [0.1, 1, 5, 20, 100, 500];

let support: boolean | undefined;
function hasWebGL() {
  if (support === undefined) {
    const gl = document.createElement("canvas").getContext("webgl2");
    support = Boolean(gl);
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return support;
}

class Fallback extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onError(); }
  render() { return this.state.failed ? null : this.props.children; }
}

const days = (value: number) => value >= 700 ? `${sig(value / 365.25)} anos` : `${num(value, 1)} dias`;
const rotation = (hours: number) => {
  const h = Math.abs(hours);
  return `${h > 100 ? `${num(h / 24, 1)} dias` : `${num(h, 1)} horas`}${hours < 0 ? " (retrógrada)" : ""}`;
};

export function SolarSystem() {
  const webgl = useSyncExternalStore<boolean | null>(() => () => {}, hasWebGL, () => null);
  const [failed, setFailed] = useState(false);
  const [wants2d, setWants2d] = useState(false);
  const [selected, setSelected] = useState("terra");
  const [view, setView] = useState<"orbital" | "individual">("orbital");
  const [speedIndex, setSpeedIndex] = useState(2);
  const [zoom, setZoom] = useState(1);
  const [playing, setPlaying] = usePlayback(true);
  const elapsed = useRef(0);
  const api = useRef<CameraApi | null>(null);

  const can3d = webgl === true && !failed;
  const flat = !can3d || wants2d;
  const single = view === "individual";
  const planet = PLANETS.find((p) => p.id === selected)!;
  const speed = SPEEDS[speedIndex];
  const scene: SceneProps = { selected, single, playing, speed, daysRef: elapsed, apiRef: api, onSelect: setSelected, onLost: () => setFailed(true) };
  const changeZoom = (closer: boolean) => {
    if (flat) setZoom((z) => Math.min(4, Math.max(0.8, z * (closer ? 1.3 : 1 / 1.3))));
    else api.current?.zoom(closer ? 0.78 : 1.28);
  };

  const facts: [string, string][] = [
    ["Diâmetro", `${num(planet.diameterKm)} km`],
    ["Massa", `${scientific(planet.massKg)} kg`],
    [planet.type === "Rochoso" ? "Temperatura média" : "Temperatura (nível de 1 bar)", `${num(planet.tempC)} °C`],
    ["Gravidade", `${num(planet.gravity, 1)} m/s²`],
    ["Distância média do Sol", `${num(planet.distanceMkm, 1)} milhões de km`],
    ["Período orbital", days(planet.periodDays)],
    ["Período de rotação", rotation(planet.rotationHours)],
    ["Inclinação do eixo", `${num(planet.tiltDeg, 1)}°`],
  ];

  return (
    <div className="space-y-4">
      <Chips label="Planeta" value={selected} onChange={setSelected} options={PLANETS.map((p) => [p.id, p.name] as const)} />
      <Chips label="Tipo de visualização" value={view} onChange={setView} options={[["orbital", "Órbitas"], ["individual", "Planeta de perto"]]} />

      <Card className="overflow-hidden p-0">
        <div className="h-[55dvh] max-h-[36rem] min-h-72 bg-bg">
          {webgl === null ? <Loading /> : flat ? <Solar2D {...scene} zoom={zoom} /> : (
            <Fallback onError={() => setFailed(true)}><Solar3D {...scene} /></Fallback>
          )}
        </div>
        <p className="border-t border-line px-4 py-2 text-xs text-muted">
          Fora de escala: tamanhos e distâncias foram comprimidos. As posições nas órbitas não representam o céu de hoje.
          {!flat && " Arraste para girar e use dois dedos ou a roda do mouse para aproximar."}
          {webgl !== null && !can3d && " Este aparelho não conseguiu exibir o 3D; mostrando a versão 2D."}
        </p>
      </Card>

      <Card className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <PlayButton playing={playing} onToggle={() => setPlaying(!playing)} />
          <Button type="button" variant="outline" aria-label="Aproximar" onClick={() => changeZoom(true)}><ZoomIn className="size-5" aria-hidden /></Button>
          <Button type="button" variant="outline" aria-label="Afastar" onClick={() => changeZoom(false)}><ZoomOut className="size-5" aria-hidden /></Button>
          {!flat && <>
            <Button type="button" variant="outline" aria-label="Girar para a esquerda" onClick={() => api.current?.rotate(-0.4)}><RotateCcw className="size-5" aria-hidden /></Button>
            <Button type="button" variant="outline" aria-label="Girar para a direita" onClick={() => api.current?.rotate(0.4)}><RotateCw className="size-5" aria-hidden /></Button>
          </>}
          {can3d && <Button type="button" variant="outline" onClick={() => setWants2d(!wants2d)}>{wants2d ? "Ver em 3D" : "Ver em 2D"}</Button>}
        </div>
        {!single && <Slider label="Velocidade do tempo" value={speedIndex} min={0} max={SPEEDS.length - 1} step={1}
          onChange={setSpeedIndex} format={`${num(speed, 1)} ${speed === 1 ? "dia" : "dias"} por segundo`} />}
        <p className="text-xs text-muted">
          {single ? "Rotação proporcional: um dia da Terra leva 8 segundos. A de Vênus é tão lenta que quase não se percebe."
            : "A rotação dos planetas é limitada em velocidades altas para continuar visível."}
        </p>
      </Card>

      <Panel title={planet.name}>
        <p className="text-sm text-muted">{planet.type}</p>
        <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {facts.map(([label, value]) => (
            <div key={label} className="rounded-xl bg-bg-2 p-3">
              <dt className="text-xs text-muted">{label}</dt><dd className="mt-1 text-sm font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
        <h3 className="font-semibold">Composição</h3><p className="text-muted">{planet.composition}</p>
        <h3 className="font-semibold">Principais características</h3><p className="text-muted">{planet.features}</p>
      </Panel>

      <Sources
        notes={[
          "Valores numéricos arredondados, conforme a ficha da NASA.",
          "Órbitas simplificadas: circulares, no mesmo plano e com velocidade constante.",
          "Mapas baseados em dados da NASA com cores ajustadas; não são fotografias do momento, e áreas não mapeadas podem ter relevo fictício. Vênus aparece com suas nuvens.",
          "Brilho do Sol, halo atmosférico e estrelas de fundo são efeitos ilustrativos.",
        ]}
        links={[
          ["NASA — Planetary Fact Sheet", "https://nssdc.gsfc.nasa.gov/planetary/factsheet/"],
          ["NASA Science — Solar System", "https://science.nasa.gov/solar-system/"],
          TEXTURE_CREDIT,
        ]}
      />
    </div>
  );
}
