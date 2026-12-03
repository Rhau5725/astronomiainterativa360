"use client";

import { Minus, Plus, Search } from "lucide-react";
import { useRef, useState } from "react";
import { FavoriteButton } from "@/components/app/favorite-button";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { num } from "@/lib/astro/format";
import { center, CONSTELLATIONS, LINES, project, starColor, STARS, type Star } from "@/lib/astro/sky";
import { useHash } from "@/lib/hash";
import { mark } from "@/lib/store";
import { Chips, Panel, Sources } from "./ui";

const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

type View = { ra: number; dec: number; zoom: number };
const viewOf = (id: string): View => {
  const [ra, dec] = center(id);
  return { ra, dec, zoom: id === "Cru" ? 14 : 7 };
};

export function SkyMap() {
  const [hash, setHash] = useHash();
  const selected = CONSTELLATIONS.find((c) => c.id === hash) ?? null;
  const [moved, setMoved] = useState<View | null>(null);
  const view = moved ?? viewOf(selected?.id ?? "Cru");
  const [lines, setLines] = useState<"sim" | "nao">("sim");
  const [names, setNames] = useState<"sim" | "nao">("sim");
  const [star, setStar] = useState<Star | null>(null);
  const [query, setQuery] = useState("");
  const pointers = useRef(new Map<number, { x: number; y: number }>());

  const select = (id: string) => { setHash(id); setMoved(viewOf(id)); setStar(null); mark(`const:${id}`); };
  const zoom = (factor: number) => setMoved({ ...view, zoom: clamp(view.zoom * factor, 3, 30) });
  const at = (ra: number, dec: number) => project(ra, dec, view.ra, view.dec, view.zoom);
  const inside = (p: [number, number] | null): p is [number, number] => !!p && Math.abs(p[0]) < 260 && Math.abs(p[1]) < 260;

  const q = plain(query.trim());
  const found = q.length < 2 ? [] : [
    ...CONSTELLATIONS.filter((c) => plain(`${c.name} ${c.latin}`).includes(q)).map((c) => ({ key: c.id, text: c.name, go: () => select(c.id) })),
    ...STARS.filter((s) => s.name && plain(s.name).includes(q)).map((s) => ({
      key: `${s.ra},${s.dec}`, text: `Estrela ${s.name}`, go: () => { setStar(s); setMoved({ ra: s.ra, dec: s.dec, zoom: 9 }); },
    })),
  ].slice(0, 6);

  return (
    <div className="space-y-4">
      <Card className="space-y-3">
        <label htmlFor="busca" className="flex items-center gap-2 text-sm"><Search className="size-4" aria-hidden /> Buscar constelação ou estrela</label>
        <input id="busca" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Ex.: Órion, Sirius" autoComplete="off"
          className="min-h-12 w-full rounded-xl border border-line bg-bg px-3 text-base" />
        {found.length > 0 && <div className="flex flex-wrap gap-2">{found.map((f) => <Button key={f.key} type="button" variant="outline" onClick={() => { f.go(); setQuery(""); }}>{f.text}</Button>)}</div>}
        {q.length >= 2 && found.length === 0 && <p className="text-sm text-muted">Nada encontrado neste mapa.</p>}
        <Chips label="Constelações" value={selected?.id ?? null} onChange={select} options={CONSTELLATIONS.map((c) => [c.id, c.name] as const)} />
      </Card>

      <Card className="space-y-3 p-3">
        <svg viewBox="-180 -180 360 360" className="aspect-square w-full cursor-grab touch-none rounded-xl bg-[#03050c] select-none" role="application"
          aria-label="Mapa do céu. Arraste para mover; use os botões ou as setas." tabIndex={0}
          onKeyDown={(e) => {
            const step = 40 / view.zoom;
            const move: Record<string, [number, number]> = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
            if (move[e.key]) { e.preventDefault(); setMoved({ ...view, ra: (view.ra + move[e.key][0] + 360) % 360, dec: clamp(view.dec + move[e.key][1], -89, 89) }); }
            if (e.key === "+" || e.key === "=") zoom(1.25);
            if (e.key === "-") zoom(0.8);
          }}
          onPointerDown={(e) => { pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); }}
          onPointerUp={(e) => { pointers.current.delete(e.pointerId); }}
          onPointerCancel={(e) => { pointers.current.delete(e.pointerId); }}
          onPointerLeave={(e) => { pointers.current.delete(e.pointerId); }}
          onPointerMove={(e) => {
            const before = pointers.current.get(e.pointerId);
            if (!before) return;
            const next = { x: e.clientX, y: e.clientY };
            const other = [...pointers.current].find(([id]) => id !== e.pointerId)?.[1];
            pointers.current.set(e.pointerId, next);
            if (other) {
              const ratio = Math.hypot(next.x - other.x, next.y - other.y) / Math.max(1, Math.hypot(before.x - other.x, before.y - other.y));
              return zoom(ratio);
            }
            const units = 360 / e.currentTarget.getBoundingClientRect().width / view.zoom;
            const dec = clamp(view.dec + (next.y - before.y) * units, -89, 89);
            setMoved({ ...view, dec, ra: (view.ra + ((next.x - before.x) * units) / Math.max(0.25, Math.cos((view.dec * Math.PI) / 180)) + 360) % 360 });
          }}>
          {lines === "sim" && CONSTELLATIONS.map((c) => (
            <g key={c.id} stroke={c.id === selected?.id ? "#a78bfa" : "#33406b"} strokeWidth={c.id === selected?.id ? 1.6 : 1} fill="none">
              {LINES[c.id].map((segment, i) => {
                const pts = segment.map(([ra, dec]) => at(ra, dec));
                return pts.every(inside) ? <polyline key={i} points={pts.join(" ")} /> : null;
              })}
            </g>
          ))}
          {STARS.map((s) => {
            const p = at(s.ra, s.dec);
            if (!inside(p)) return null;
            const r = Math.max(0.7, (5.2 - s.mag) * 0.75);
            const label = names === "sim" && s.name && (s.mag < 1.6 || view.zoom > 8);
            return (
              <g key={`${s.ra},${s.dec}`} onClick={() => setStar(s)} className="cursor-pointer">
                <circle cx={p[0]} cy={p[1]} r={Math.max(7, r)} fill="transparent" />
                <circle cx={p[0]} cy={p[1]} r={r} fill={starColor(s.bv)} />
                {star === s && <circle cx={p[0]} cy={p[1]} r={r + 5} fill="none" stroke="#38bdf8" strokeWidth="1.5" />}
                {label && <text x={p[0] + r + 3} y={p[1] + 3} fontSize="9" fill="#94a3b8">{s.name}</text>}
              </g>
            );
          })}
          {CONSTELLATIONS.map((c) => {
            const p = at(...center(c.id));
            return inside(p) && <text key={c.id} x={p[0]} y={p[1] - 6} fontSize="11" textAnchor="middle" fill={c.id === selected?.id ? "#c4b5fd" : "#64748b"} className="pointer-events-none">{c.name.toUpperCase()}</text>;
          })}
        </svg>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" aria-label="Aproximar" onClick={() => zoom(1.35)}><Plus className="size-4" aria-hidden /></Button>
          <Button type="button" variant="outline" aria-label="Afastar" onClick={() => zoom(0.74)}><Minus className="size-4" aria-hidden /></Button>
          <Chips label="Linhas" value={lines} onChange={setLines} options={[["sim", "Linhas"], ["nao", "Sem linhas"]]} />
          <Chips label="Nomes das estrelas" value={names} onChange={setNames} options={[["sim", "Nomes"], ["nao", "Sem nomes"]]} />
        </div>
        {star && (
          <p role="status" className="text-sm">
            <strong>{star.name ?? "Estrela sem nome próprio"}</strong> · magnitude {num(star.mag, 2)} (quanto menor, mais brilhante) · ascensão reta {num(star.ra / 15, 2)} h · declinação {num(star.dec, 1)}°
          </p>
        )}
      </Card>

      {selected ? (
        <Panel title={selected.name}>
          <FavoriteButton id={`const:${selected.id}`} name={selected.name} />
          <p>{selected.text}</p>
          <ul className="space-y-1 text-sm text-muted">
            <li>Nome oficial (IAU): {selected.latin}</li>
            <li>Estrela mais brilhante: {selected.brightest}</li>
            <li>Melhor época no começo da noite, no Brasil (aproximado): {selected.months}</li>
          </ul>
        </Panel>
      ) : <p className="text-muted">Escolha uma constelação para ver os detalhes.</p>}

      <Sources
        notes={[
          "Mapa fixo de coordenadas (norte para cima, leste à esquerda). Ele NÃO mostra o céu do seu horário e local.",
          "No céu real as figuras aparecem giradas conforme a hora, a data e a latitude.",
          "As linhas são convenções para ajudar a reconhecer; não são ligações físicas entre estrelas.",
          "Aparecem estrelas até magnitude 4,6, além das usadas nos desenhos.",
        ]}
        links={[["IAU — The Constellations", "https://www.iau.org/public/themes/constellations/"], ["Dados: d3-celestial, © Olaf Frohn (BSD-3-Clause)", "https://github.com/ofrohn/d3-celestial"]]}
      />
    </div>
  );
}
