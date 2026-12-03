// Texturas geradas por código (sem imagens de terceiros). Os continentes vêm do Natural Earth (domínio público).
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import { CanvasTexture, SRGBColorSpace } from "three";
import land from "world-atlas/land-110m.json";

const W = 512;
const H = 256;
function random(seed: number) {
  return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
}

const BANDS: Record<string, string[]> = {
  venus: ["#d9b475", "#e8c98f", "#e1bd7e", "#edd29c", "#d6ae6c"],
  jupiter: ["#8c6a4f", "#d8c3a0", "#b58a63", "#e8dcc2", "#a9744f", "#d9bd94", "#c49a74", "#e5d5b5", "#8f7058"],
  saturno: ["#b9a06b", "#dcc891", "#cdb57d", "#e8d8a8", "#c3aa73", "#e2cf9b"],
  urano: ["#93d2d8", "#9ad7dc", "#96d4da"],
  netuno: ["#3f5fc4", "#4b6dd4", "#4464c9", "#557ada"],
};
const ROCK: Record<string, [string, string, string]> = {
  mercurio: ["#8f8984", "#6f6a66", "#b3ada6"],
  marte: ["#b5532d", "#8a3b20", "#d1784a"],
  sol: ["#f7a41d", "#e8800c", "#ffd25a"],
};

function drawEarth(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#1d5f9e";
  ctx.fillRect(0, 0, W, H);
  const topology = land as unknown as Topology<{ land: GeometryCollection }>;
  const collection = feature(topology, topology.objects.land);
  ctx.fillStyle = "#4d8a4f";
  for (const item of collection.features) {
    const geometry = item.geometry;
    const polygons = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.type === "MultiPolygon" ? geometry.coordinates : [];
    for (const [ring] of polygons) {
      // desfaz o salto no antimeridiano para o contorno não atravessar o mapa
      let previous = ring[0][0];
      const points = ring.map(([lon, lat]) => {
        while (lon - previous > 180) lon -= 360;
        while (previous - lon > 180) lon += 360;
        previous = lon;
        return [lon, lat];
      });
      const first = points[0][0];
      if (Math.abs(previous - first) > 180) points.push([previous, -90], [first, -90]);
      for (const shift of [-360, 0, 360]) {
        ctx.beginPath();
        points.forEach(([lon, lat], i) => {
          const x = ((lon + shift + 180) / 360) * W;
          const y = ((90 - lat) / 180) * H;
          if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
        });
        ctx.fill();
      }
    }
  }
  ctx.fillStyle = "#e8eef5";
  ctx.fillRect(0, 0, W, 6);
}

export function makeTexture(id: string): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  const rand = random(id.split("").reduce((n, c) => n + c.charCodeAt(0), 7));

  if (id === "terra") drawEarth(ctx);
  else if (BANDS[id]) {
    const palette = BANDS[id];
    for (let y = 0, i = 0; y < H; i++) {
      const height = 8 + rand() * 22;
      ctx.fillStyle = palette[i % palette.length];
      ctx.fillRect(0, y, W, height + 1);
      y += height;
    }
    ctx.globalAlpha = 0.18;
    for (let i = 0; i < 140; i++) {
      ctx.fillStyle = palette[Math.floor(rand() * palette.length)];
      ctx.beginPath();
      ctx.ellipse(rand() * W, rand() * H, 10 + rand() * 40, 1 + rand() * 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (id === "jupiter") {
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = "#b45a3c";
      ctx.beginPath();
      ctx.ellipse(330, 165, 34, 16, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    const [base, dark, light] = ROCK[id];
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 0.3;
    for (let i = 0; i < 700; i++) {
      ctx.fillStyle = rand() > 0.5 ? dark : light;
      ctx.beginPath();
      ctx.arc(rand() * W, rand() * H, 1 + rand() ** 3 * 22, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (id === "marte") { ctx.fillStyle = "#f1e9e4"; ctx.fillRect(0, 0, W, 8); ctx.fillRect(0, H - 8, W, 8); }
  }

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}
