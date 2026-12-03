"use client";

import { ArrowLeftRight } from "lucide-react";
import { useId, useState } from "react";
import { FavoriteButton } from "@/components/app/favorite-button";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { body, BODIES, logPosition, type SizedBody } from "@/lib/astro/compare";
import { num, sig } from "@/lib/astro/format";
import { discUrl, TEXTURE_CREDIT } from "@/lib/astro/textures";
import { Panel, Sources } from "./ui";

function Picker({ label, value, onChange }: { label: string; value: string; onChange: (id: string) => void }) {
  const id = useId();
  return (
    <div className="flex-1">
      <label htmlFor={id} className="mb-1 block text-sm text-muted">{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className="min-h-12 w-full rounded-xl border border-line bg-bg px-3 text-base">
        {BODIES.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
      </select>
    </div>
  );
}

const MAPPED = new Set(["lua", "sol", "mercurio", "venus", "terra", "marte", "jupiter", "saturno", "urano", "netuno"]);

/** Planetas, Lua e Sol usam mapas; as demais estrelas, um disco com bordas escurecidas (ilustrativo). */
function Sphere({ body: item, cx, cy, r }: { body: SizedBody; cx: number; cy: number; r: number }) {
  const id = useId();
  if (MAPPED.has(item.id)) return <image href={discUrl(item.id)} x={cx - r} y={cy - r} width={2 * r} height={2 * r} />;
  return (
    <>
      <radialGradient id={id}><stop offset="0" stopColor="#fff" /><stop offset="0.45" stopColor={item.color} /><stop offset="1" stopColor={item.color} stopOpacity="0.7" /></radialGradient>
      <circle cx={cx} cy={cy} r={r} fill={`url(#${id})`} />
    </>
  );
}

const diameter = (b: SizedBody) => `${b.approx ? "≈ " : ""}${b.diameterKm >= 1e6 ? `${sig(b.diameterKm / 1e6)} milhões de` : num(b.diameterKm)} km`;

export function Comparator() {
  const [a, setA] = useState("terra");
  const [b, setB] = useState("jupiter");
  const first = body(a);
  const second = body(b);
  const [small, large] = first.diameterKm <= second.diameterKm ? [first, second] : [second, first];
  const ratio = large.diameterKm / small.diameterKm;
  const approx = first.approx || second.approx;
  const R = 130; // raio em pixels do objeto maior
  const r = R / ratio;

  return (
    <div className="space-y-4">
      <Card className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <Picker label="Primeiro objeto" value={a} onChange={setA} />
        <Button type="button" variant="outline" aria-label="Inverter objetos" onClick={() => { setA(b); setB(a); }} className="self-center sm:self-end">
          <ArrowLeftRight className="size-4" aria-hidden />
        </Button>
        <Picker label="Segundo objeto" value={b} onChange={setB} />
      </Card>

      <Card>
        <p role="status" className="mb-3 text-center font-display text-lg">
          {first.id === second.id ? "Escolha dois objetos diferentes." : (
            <>Em diâmetro, <strong>{large.name}</strong> mede {approx ? "cerca de " : ""}<strong className="text-primary-2">{sig(ratio)} vezes</strong> o que mede <strong>{small.name}</strong>.</>
          )}
        </p>
        <svg viewBox="0 0 360 290" className="mx-auto w-full max-w-xl" role="img" aria-label={`${small.name} e ${large.name} na mesma escala`}>
          <Sphere body={large} cx={215} cy={140} r={R} />
          <Sphere body={small} cx={40} cy={140 + R - r} r={r} />
          {r < 3 && <><circle cx="40" cy={140 + R - r} r="12" fill="none" stroke="#38bdf8" /><text x="40" y={140 + R - 20} textAnchor="middle" fontSize="12" fill="#38bdf8">aqui</text></>}
          <g fill="#94a3b8" fontSize="13" textAnchor="middle"><text x="40" y="286">{small.name}</text><text x="215" y="286">{large.name}</text></g>
        </svg>
        <p className="text-center text-sm text-muted">
          Círculos na mesma escala de diâmetro.{r < 0.5 && ` ${small.name} é pequeno demais para ser desenhado: ficaria menor que um ponto da tela.`}
        </p>
        {first.id !== second.id && <p className="mt-1 text-center text-sm text-muted">Em volume (supondo esferas), caberiam cerca de {sig(ratio ** 3, 2)} vezes.</p>}
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {[first, second].map((item, i) => (
          <Panel key={`${item.id}-${i}`} title={item.name}>
            <FavoriteButton id={`obj:${item.id}`} name={item.name} />
            <p className="text-sm text-muted">{item.kind}</p>
            <p>Diâmetro: <strong>{diameter(item)}</strong></p>
            <p className="text-sm text-muted">{item.note}</p>
            <a href={item.source} target="_blank" rel="noreferrer" className="inline-block py-1 text-sm underline underline-offset-4">Fonte dos dados</a>
          </Panel>
        ))}
      </div>

      <Panel title="Todos os objetos em escala logarítmica">
        <p className="text-sm text-muted">Cada marca à direita representa um diâmetro 10 vezes maior. As barras não são proporcionais entre si de forma linear.</p>
        <ul className="space-y-1.5">
          {BODIES.map((item) => (
            <li key={item.id} className="grid grid-cols-[7.5rem_1fr] items-center gap-2 text-sm">
              <span className={item.id === a || item.id === b ? "font-semibold text-primary-2" : "text-muted"}>{item.name}</span>
              <span className="block h-3 rounded-full bg-bg-2" role="img" aria-label={diameter(item)}>
                <span className="block h-3 rounded-full" style={{ width: `${logPosition(item.diameterKm) * 100}%`, background: item.color }} />
              </span>
            </li>
          ))}
        </ul>
        <div aria-hidden className="relative ml-[8rem] h-5 text-xs text-muted">
          {[["10⁴", 1e4], ["10⁶ km", 1e6], ["10⁸", 1e8]].map(([text, km]) => (
            <span key={text} className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: `${logPosition(Number(km)) * 100}%` }}>{text}</span>
          ))}
        </div>
      </Panel>

      <Sources
        notes={[
          "Valores com “≈” são aproximados: diâmetros de estrelas dependem do método de medida e da distância adotada.",
          "Aparência ilustrativa. Saturno é mostrado sem os anéis; o Sol, em cores realçadas.",
          "Raio solar adotado: 695.700 km (valor nominal da IAU).",
        ]}
        links={[
          ["NASA — Planetary Fact Sheet", "https://nssdc.gsfc.nasa.gov/planetary/factsheet/"],
          ["IAU 2015 — constantes nominais", "https://arxiv.org/abs/1510.07674"],
          TEXTURE_CREDIT,
          ["Betelgeuse: medidas publicadas", "https://en.wikipedia.org/wiki/Betelgeuse"],
        ]}
      />
    </div>
  );
}
