// Unidades: unidade astronômica, ano e massa solar, em que G·M☉ = 4π².
export const KMS_PER_AUYR = 4.7405;
export const gm = (mass: number) => 4 * Math.PI ** 2 * mass;
export const circularKms = (mass: number, r: number) => Math.sqrt(gm(mass) / r) * KMS_PER_AUYR;
export const escapeKms = (mass: number, r: number) => circularKms(mass, r) * Math.SQRT2;
export const CRASH_AU = 0.05; // raio de colisão do modelo (ampliado)

export type Launch = { mass: number; r: number; kms: number; angle: number };
export type Point = { x: number; y: number; t: number; kms: number };
export type Kind = "circular" | "eliptica" | "escape" | "colisao";

export function elements({ mass, r, kms, angle }: Launch) {
  const mu = gm(mass);
  const v = kms / KMS_PER_AUYR;
  const energy = v ** 2 / 2 - mu / r;
  const h = r * v * Math.cos((angle * Math.PI) / 180);
  const e = Math.sqrt(Math.max(0, 1 + (2 * energy * h ** 2) / mu ** 2));
  const a = -mu / (2 * energy);
  const periapsis = (h ** 2 / mu) / (1 + e);
  const bound = energy < 0;
  const kind: Kind = periapsis <= CRASH_AU ? "colisao" : !bound ? "escape" : e < 0.02 ? "circular" : "eliptica";
  return { e, kind, periapsis, apoapsis: bound ? a * (1 + e) : null, period: bound ? Math.sqrt(a ** 3 / mass) : null };
}

/** Velocity Verlet com passo adaptativo. Começa em (r, 0); ângulo 0° = lançamento tangencial, 90° = para fora. */
export function trajectory(launch: Launch, maxSteps = 6000): Point[] {
  const mu = gm(launch.mass);
  const v = launch.kms / KMS_PER_AUYR;
  const dir = (launch.angle * Math.PI) / 180;
  let x = launch.r, y = 0, vx = v * Math.sin(dir), vy = v * Math.cos(dir), t = 0, turned = 0, last = 0;
  const points: Point[] = [{ x, y, t, kms: launch.kms }];
  for (let i = 0; i < maxSteps; i++) {
    let d = Math.hypot(x, y);
    const dt = 0.006 * Math.sqrt(d ** 3 / mu);
    vx -= (mu * x * dt) / (2 * d ** 3); vy -= (mu * y * dt) / (2 * d ** 3);
    x += vx * dt; y += vy * dt;
    d = Math.hypot(x, y);
    vx -= (mu * x * dt) / (2 * d ** 3); vy -= (mu * y * dt) / (2 * d ** 3);
    t += dt;
    points.push({ x, y, t, kms: Math.hypot(vx, vy) * KMS_PER_AUYR });
    const angle = Math.atan2(y, x);
    turned += Math.abs(Math.atan2(Math.sin(angle - last), Math.cos(angle - last)));
    last = angle;
    if (d <= CRASH_AU || d > launch.r * 12 || turned >= 2 * Math.PI) break;
  }
  return points;
}
