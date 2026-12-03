"use client";

import { useEffect, useRef, useState } from "react";
import { mapUrl } from "@/lib/astro/textures";

const SIZE = 360;
const rad = Math.PI / 180;

/**
 * Terra iluminada. `roll` inclina o polo norte para a esquerda (graus), `spin` é a longitude voltada para a tela
 * e `sun` é a direção do Sol nas coordenadas da tela (x direita, y cima, z para quem olha).
 */
export function Globe({ roll, spin, sun, marker, label }: {
  roll: number; spin: number; sun: [number, number, number]; marker?: { lat: number; lon: number }; label: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [map, setMap] = useState<ImageData | null>(null);

  useEffect(() => {
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = image.width; canvas.height = image.height;
      const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
      ctx.drawImage(image, 0, 0);
      setMap(ctx.getImageData(0, 0, image.width, image.height));
    };
    image.src = mapUrl("terra");
  }, []);

  const [sx, sy, sz] = sun;
  const lat = marker?.lat, lon = marker?.lon;
  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx || !map) return;
    const out = ctx.createImageData(SIZE, SIZE);
    const half = SIZE / 2, R = half - 30;
    const c = Math.cos(roll * rad), s = Math.sin(roll * rad);
    const norm = Math.hypot(sx, sy, sz);
    for (let j = 0; j < SIZE; j++) {
      for (let i = 0; i < SIZE; i++) {
        const x = (i + 0.5 - half) / R, y = (half - j - 0.5) / R;
        const r2 = x * x + y * y;
        if (r2 > 1) continue;
        const z = Math.sqrt(1 - r2);
        const bx = x * c + y * s, by = -x * s + y * c;
        const turn = Math.atan2(bx, z) / (2 * Math.PI) + 0.5 + spin / 360;
        const u = Math.floor((turn - Math.floor(turn)) * (map.width - 1));
        const v = Math.floor((0.5 - Math.asin(Math.max(-1, Math.min(1, by))) / Math.PI) * (map.height - 1));
        const from = (v * map.width + u) * 4, to = (j * SIZE + i) * 4;
        const lit = (x * sx + y * sy + z * sz) / norm;
        const light = 0.12 + 1.05 * Math.max(0, Math.min(1, lit * 3 + 0.1)) * (0.55 + 0.45 * Math.max(0, lit));
        for (let k = 0; k < 3; k++) out.data[to + k] = map.data[from + k] * light;
        out.data[to + 3] = 255 * Math.min(1, (1 - Math.sqrt(r2)) * R + 0.4);
      }
    }
    ctx.putImageData(out, 0, 0);

    // eixo de rotação e equador
    const point = (bx: number, by: number): [number, number] => [half + (bx * c - by * s) * R, half - (bx * s + by * c) * R];
    ctx.strokeStyle = "#a78bfa"; ctx.lineWidth = 2;
    for (const [a, b] of [[1, 1.14], [-1, -1.14]]) {
      ctx.beginPath(); ctx.moveTo(...point(0, a)); ctx.lineTo(...point(0, b)); ctx.stroke();
    }
    ctx.setLineDash([5, 5]); ctx.strokeStyle = "rgba(255,255,255,.45)";
    ctx.beginPath(); ctx.moveTo(...point(-1, 0)); ctx.lineTo(...point(1, 0)); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = "#f8fafc"; ctx.font = "14px sans-serif"; ctx.textAlign = "center";
    ctx.fillText("N", ...point(0, 1.23)); ctx.fillText("S", ...point(0, -1.25));

    if (lat !== undefined && lon !== undefined) {
      const d = (lon - spin) * rad, p = lat * rad;
      if (Math.cos(p) * Math.cos(d) > 0) {
        const [px, py] = point(Math.cos(p) * Math.sin(d), Math.sin(p));
        ctx.beginPath(); ctx.arc(px, py, 6, 0, 7); ctx.fillStyle = "#38bdf8"; ctx.fill();
        ctx.strokeStyle = "#fff"; ctx.stroke();
      }
    }
  }, [map, roll, spin, sx, sy, sz, lat, lon]);

  return <canvas ref={ref} width={SIZE} height={SIZE} className="mx-auto w-full max-w-80" role="img" aria-label={label} />;
}
