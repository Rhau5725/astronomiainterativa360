"use client";

import { useEffect, useRef, useState } from "react";
import { Chips, PlayButton, Slider, usePlayback, useTicker } from "./ui";

const VERT = "attribute vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }";

// Unidades: raio de Schwarzschild = 1. Trajetória da luz: a = -1,5 h² x / r⁵ (métrica de Schwarzschild).
const FRAG = `
precision highp float;
uniform vec2 res; uniform float tilt, yaw, dist, time, disk, lens;
float hash(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719)))*43758.5453); }
vec3 sky(vec3 d){
  vec3 c = floor(d*190.);
  float s = step(0.9965, hash(c));
  float band = exp(-14.*d.y*d.y) * 0.07;
  return vec3(s*(0.35+0.65*hash(c+7.))) + band*vec3(0.55,0.6,0.9);
}
void main(){
  vec2 uv = (gl_FragCoord.xy - 0.5*res) / res.y;
  vec3 cam = dist*vec3(cos(tilt)*sin(yaw), sin(tilt), cos(tilt)*cos(yaw));
  vec3 f = normalize(-cam);
  vec3 r = normalize(cross(f, vec3(0.,1.,0.)));
  vec3 u = cross(r, f);
  vec3 v = normalize(f + 0.95*(uv.x*r + uv.y*u));
  vec3 x = cam;
  vec3 h = cross(x, v);
  float h2 = dot(h,h);
  vec3 col = vec3(0.);
  float alpha = 0.;
  bool fell = false;
  for(int i=0;i<300;i++){
    float d = length(x);
    if(d < 1.0){ fell = true; break; }
    if(d > dist*1.6 && dot(x,v) > 0.) break;
    float dt = clamp(0.055*d, 0.02, 1.2);
    v += lens * (-1.5*h2*x/pow(d,5.)) * dt;
    vec3 nx = x + v*dt;
    if(disk > 0.5 && x.y*nx.y < 0.){
      vec3 hit = mix(x, nx, x.y/(x.y-nx.y));
      float rr = length(hit.xz);
      if(rr > 3.0 && rr < 11.0){
        float beta = sqrt(0.5/(rr-1.0));
        vec3 orbit = normalize(vec3(-hit.z, 0., hit.x)) * beta;
        float g = sqrt(1.-beta*beta) / (1. + dot(orbit, normalize(v))) * sqrt(1.-1./rr);
        float a = atan(hit.z, hit.x);
        float w = a + time*6./pow(rr,1.5);
        float swirl = 0.72 + 0.16*sin(rr*5.3 + 2.*sin(w*3.)) + 0.12*sin(rr*13. + w*5.);
        float fade = smoothstep(3.0,3.5,rr) * (1.-smoothstep(7.5,11.0,rr));
        float glow = pow(3.2/rr, 2.1) * swirl * pow(g,3.) * 2.1;
        vec3 hot = mix(vec3(1.0,0.38,0.08), vec3(1.0,0.9,0.72), clamp(glow*0.8,0.,1.));
        float op = fade*0.9;
        col += (1.-alpha) * op * hot * glow;
        alpha += (1.-alpha) * op;
      }
    }
    x = nx;
  }
  if(!fell) col += (1.-alpha) * sky(normalize(v));
  col = col/(1.+0.35*col);
  gl_FragColor = vec4(pow(col*1.18, vec3(0.95)), 1.);
}`;

/** Visão calculada do caminho da luz ao redor de um buraco negro sem rotação. */
export function Lens() {
  const ref = useRef<HTMLCanvasElement>(null);
  const draw = useRef<((u: Record<string, number>) => void) | null>(null);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [view, setView] = useState({ tilt: 8, yaw: 0, dist: 16 });
  const [disk, setDisk] = useState<"sim" | "nao">("sim");
  const [lens, setLens] = useState<"sim" | "nao">("sim");
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = usePlayback(true);
  const drag = useRef<{ x: number; y: number } | null>(null);
  useTicker(playing && ready && disk === "sim", (s) => setTime((t) => t + s));

  useEffect(() => {
    const canvas = ref.current!;
    const gl = canvas.getContext("webgl", { preserveDrawingBuffer: true });
    const build = () => {
      if (!gl) return false;
      const program = gl.createProgram()!;
      for (const [type, source] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
        const shader = gl.createShader(type)!;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
      }
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const p = gl.getAttribLocation(program, "p");
      gl.enableVertexAttribArray(p);
      gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
      draw.current = (uniforms) => {
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(gl.getUniformLocation(program, "res"), canvas.width, canvas.height);
        for (const [name, value] of Object.entries(uniforms)) gl.uniform1f(gl.getUniformLocation(program, name), value);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
      return true;
    };
    const frame = requestAnimationFrame(() => (build() ? setReady(true) : setFailed(true)));
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!ready) return;
    draw.current?.({ tilt: (view.tilt * Math.PI) / 180, yaw: view.yaw, dist: view.dist, time, disk: disk === "sim" ? 1 : 0, lens: lens === "sim" ? 1 : 0 });
  }, [ready, view, time, disk, lens]);

  const tiltTo = (tilt: number) => Math.max(-80, Math.min(80, tilt));

  return (
    <div className="space-y-3">
      {failed && <p role="status" className="text-sm text-muted">Este aparelho não conseguiu abrir a visão em tempo real. Use o diagrama abaixo.</p>}
      <canvas ref={ref} width={520} height={390} hidden={failed} className="w-full cursor-grab touch-none rounded-xl bg-black"
        role="img" aria-label="Buraco negro com a luz do disco curvada pela gravidade; arraste para girar"
        onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}
        onPointerMove={(e) => {
          const from = drag.current;
          if (!from) return;
          const dx = e.clientX - from.x, dy = e.clientY - from.y;
          drag.current = { x: e.clientX, y: e.clientY };
          setView((v) => ({ ...v, yaw: v.yaw - dx * 0.01, tilt: tiltTo(v.tilt + dy * 0.4) }));
        }} />
      {!failed && (
        <>
          <p className="text-xs text-muted">O caminho da luz é calculado. Cores, brilho e textura do disco são ilustrativos. Arraste para girar.</p>
          <Slider label="Ângulo de visão" value={view.tilt} min={-80} max={80} step={1} onChange={(tilt) => setView((v) => ({ ...v, tilt }))} format={`${Math.round(view.tilt)}° acima do disco`} />
          <Slider label="Distância da câmera" value={view.dist} min={9} max={30} step={0.5} onChange={(dist) => setView((v) => ({ ...v, dist }))} format={`${view.dist} rₛ`} />
          <div className="flex flex-wrap gap-2">
            <Chips label="Curvatura da luz" value={lens} onChange={setLens} options={[["sim", "Com gravidade na luz"], ["nao", "Sem (luz reta)"]]} />
            <Chips label="Disco" value={disk} onChange={setDisk} options={[["sim", "Com disco"], ["nao", "Sem disco"]]} />
            <PlayButton playing={playing} onToggle={() => setPlaying(!playing)} />
          </div>
        </>
      )}
    </div>
  );
}
