"use client";

import { useEffect, useRef, useState } from "react";
import { phaseAngle } from "@/lib/astro/moon";
import { mapUrl } from "@/lib/astro/textures";

let cache: Promise<ImageData> | null = null;
function loadMap() {
  cache ??= new Promise<ImageData>((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = image.width;
      canvas.height = image.height;
      const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
      ctx.drawImage(image, 0, 0);
      resolve(ctx.getImageData(0, 0, image.width, image.height));
    };
    image.onerror = () => { cache = null; reject(new Error("textura da Lua")); };
    image.src = mapUrl("lua");
  });
  return cache;
}

/** Esfera lunar iluminada pelo Sol conforme o ângulo de fase. No Sul a imagem aparece girada em 180°. */
export function MoonDisc({ age, south, size, className, label }: { age: number; south: boolean; size: number; className?: string; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [map, setMap] = useState<ImageData | null>(null);
  useEffect(() => { loadMap().then(setMap).catch(() => { /* mantém o disco vazio */ }); }, []);

  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx || !map) return;
    const out = ctx.createImageData(size, size);
    const angle = phaseAngle(age);
    const sunX = Math.sin(angle);
    const sunZ = -Math.cos(angle);
    const half = size / 2;
    const turn = south ? -1 : 1;
    for (let j = 0; j < size; j++) {
      for (let i = 0; i < size; i++) {
        const dx = (i + 0.5 - half) / (half - 1);
        const dy = (half - j - 0.5) / (half - 1);
        const r = Math.hypot(dx, dy);
        if (r > 1.02) continue;
        const x = dx * turn;
        const y = Math.max(-1, Math.min(1, dy * turn));
        const z = Math.sqrt(Math.max(0, 1 - x * x - y * y));
        const u = Math.floor((Math.atan2(x, z) / (2 * Math.PI) + 0.5) * (map.width - 1));
        const v = Math.floor((0.5 - Math.asin(y) / Math.PI) * (map.height - 1));
        const from = (v * map.width + u) * 4;
        const to = (j * size + i) * 4;
        const sun = Math.max(0, x * sunX + z * sunZ);
        const light = 0.055 + Math.min(1.1, sun ** 0.55 * 1.15); // 0,055: brilho da Terra na parte escura
        for (let c = 0; c < 3; c++) out.data[to + c] = map.data[from + c] * light;
        out.data[to + 3] = 255 * Math.max(0, Math.min(1, (1 - r) * (half - 1) + 0.5));
      }
    }
    ctx.putImageData(out, 0, 0);
  }, [age, south, size, map]);

  return <canvas ref={ref} width={size} height={size} className={className}
    role={label ? "img" : undefined} aria-label={label || undefined} aria-hidden={label ? undefined : true} />;
}
