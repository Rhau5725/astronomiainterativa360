"use client";

import { useState } from "react";
import { displayOrbit, displayRadius, orbitAngle, PLANETS } from "@/lib/astro/bodies";
import { discUrl } from "@/lib/astro/textures";
import type { SceneProps } from "./solar-3d";
import { useTicker } from "./ui";

const Disc = ({ id, r, x = 0, y = 0 }: { id: string; r: number; x?: number; y?: number }) =>
  <image href={discUrl(id)} x={x - r} y={y - r} width={2 * r} height={2 * r} />;

export function Solar2D({ selected, single, playing, speed, daysRef, onSelect, zoom }: SceneProps & { zoom: number }) {
  const [time, setTime] = useState(0);
  useTicker(playing, (s) => { daysRef.current += s * speed; setTime(daysRef.current); });
  const index = PLANETS.findIndex((p) => p.id === selected);
  const size = 40 / zoom;
  return (
    <svg viewBox={`${-size / 2} ${-size / 2} ${size} ${size}`} className="h-full w-full" role="img"
      aria-label={single ? `Planeta ${PLANETS[index].name}` : "Sistema Solar visto de cima, em 2D"}>
      {single ? (
        <>
          {selected === "saturno" && <ellipse rx="14" ry="3.5" fill="none" stroke="#bfae85" strokeWidth="1.6" />}
          <Disc id={selected} r={Math.min(12, 6 * displayRadius(PLANETS[index].diameterKm) / 0.25)} />
        </>
      ) : (
        <>
          <Disc id="sol" r={1.5} />
          {PLANETS.map((p, i) => {
            const orbit = displayOrbit(p.distanceMkm);
            const angle = orbitAngle(i, p.periodDays, time);
            const x = orbit * Math.cos(angle);
            const y = -orbit * Math.sin(angle);
            return (
              <g key={p.id}>
                <circle r={orbit} fill="none" stroke={p.id === selected ? "#a78bfa" : "#2d3554"} strokeWidth="0.06" />
                <Disc id={p.id} x={x} y={y} r={displayRadius(p.diameterKm) + 0.15} />
                {p.id === selected && <circle cx={x} cy={y} r="0.9" fill="none" stroke="#38bdf8" strokeWidth="0.1" />}
                <circle cx={x} cy={y} r="1" fill="transparent" onClick={() => onSelect(p.id)} />
              </g>
            );
          })}
        </>
      )}
    </svg>
  );
}
