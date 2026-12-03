"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import {
  AdditiveBlending, BackSide, CanvasTexture, DoubleSide, RingGeometry, SRGBColorSpace, TextureLoader, Vector3,
  type Group, type Mesh,
} from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { displayOrbit, displayRadius, orbitAngle, PLANETS, type Planet } from "@/lib/astro/bodies";
import { mapUrl } from "@/lib/astro/textures";

export type CameraApi = { zoom: (factor: number) => void; rotate: (radians: number) => void };
export type SceneProps = {
  selected: string; single: boolean; playing: boolean; speed: number;
  daysRef: RefObject<number>; apiRef: RefObject<CameraApi | null>;
  onSelect: (id: string) => void; onLost: () => void;
};

function useMap(url: string) {
  const texture = useMemo(() => {
    const t = new TextureLoader().load(url);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }, [url]);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

/** Anel com a textura aplicada do raio interno para o externo. */
function SaturnRing({ radius }: { radius: number }) {
  const map = useMap("/textures/saturno-anel.png");
  const geometry = useMemo(() => {
    const inner = radius * 1.2;
    const outer = radius * 2.3;
    const g = new RingGeometry(inner, outer, 96);
    const position = g.attributes.position;
    const v = new Vector3();
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i);
      g.attributes.uv.setXY(i, (v.length() - inner) / (outer - inner), 0.5);
    }
    return g;
  }, [radius]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh geometry={geometry} rotation={[-Math.PI / 2, 0, 0]}>
      <meshBasicMaterial map={map} side={DoubleSide} transparent depthWrite={false} />
    </mesh>
  );
}

function SunGlow() {
  const map = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext("2d")!;
    const g = ctx.createRadialGradient(128, 128, 50, 128, 128, 128);
    g.addColorStop(0, "rgba(255,190,80,0.85)");
    g.addColorStop(0.35, "rgba(255,130,30,0.28)");
    g.addColorStop(1, "rgba(255,100,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    return new CanvasTexture(canvas);
  }, []);
  useEffect(() => () => map.dispose(), [map]);
  return (
    <sprite scale={[6.5, 6.5, 1]} raycast={() => null}>
      <spriteMaterial map={map} blending={AdditiveBlending} depthWrite={false} />
    </sprite>
  );
}

/** Estrelas de fundo apenas decorativas: não representam o céu real. */
function Backdrop() {
  const positions = useMemo(() => {
    let seed = 42;
    const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const data = new Float32Array(500 * 3);
    for (let i = 0; i < 500; i++) {
      const y = rand() * 2 - 1;
      const a = rand() * Math.PI * 2;
      const r = Math.sqrt(1 - y * y);
      data.set([200 * r * Math.cos(a), 200 * y, 200 * r * Math.sin(a)], i * 3);
    }
    return data;
  }, []);
  return (
    <points raycast={() => null}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]} /></bufferGeometry>
      <pointsMaterial size={1.3} sizeAttenuation={false} color="#9aa6c4" />
    </points>
  );
}

function Controls({ single, selected, apiRef }: Pick<SceneProps, "single" | "selected" | "apiRef">) {
  const camera = useThree((s) => s.camera);
  const element = useThree((s) => s.gl.domElement);
  const aspect = useThree((s) => s.size.width / s.size.height);
  const controls = useRef<OrbitControls | null>(null);

  useEffect(() => {
    const c = new OrbitControls(camera, element);
    c.enablePan = false;
    controls.current = c;
    apiRef.current = {
      zoom: (factor) => {
        const d = camera.position.length();
        camera.position.setLength(Math.min(c.maxDistance, Math.max(c.minDistance, d * factor)));
        c.update();
      },
      rotate: (radians) => {
        const { x, z } = camera.position;
        camera.position.x = x * Math.cos(radians) - z * Math.sin(radians);
        camera.position.z = x * Math.sin(radians) + z * Math.cos(radians);
        c.update();
      },
    };
    return () => { c.dispose(); controls.current = null; apiRef.current = null; };
  }, [camera, element, apiRef]);

  // enquadra de novo ao trocar de modo ou quando a tela muda de proporção
  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    const fit = Math.max(1, 1.5 / aspect);
    const size = displayRadius(PLANETS.find((p) => p.id === selected)!.diameterKm);
    const extent = size * (selected === "saturno" ? 2.3 : 1);
    c.minDistance = single ? extent * 1.6 : 4;
    c.maxDistance = single ? extent * 14 : 130;
    if (single) camera.position.set(0, extent * 1.1, extent * 4.4 * fit);
    else camera.position.set(0, 20 * fit, 28 * fit);
    c.update();
  }, [camera, single, selected, aspect]);
  return null;
}

function PlanetMesh({ planet, index, props }: { planet: Planet; index: number; props: SceneProps }) {
  const texture = useMap(mapUrl(planet.id));
  const group = useRef<Group>(null);
  const mesh = useRef<Mesh>(null);
  const radius = displayRadius(planet.diameterKm);
  const orbit = displayOrbit(planet.distanceMkm);
  const { single, selected, playing, speed, daysRef } = props;

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    const angle = orbitAngle(index, planet.periodDays, daysRef.current);
    // y para cima: ângulo crescente = anti-horário visto do norte
    group.current?.position.set(single ? 0 : orbit * Math.cos(angle), 0, single ? 0 : -orbit * Math.sin(angle));
    if (!playing || !mesh.current) return;
    const period = Math.abs(planet.rotationHours);
    // vista individual: 1 rotação da Terra = 8 s; vista orbital: limitada para não virar um borrão
    const rate = single ? ((2 * Math.PI) / 8) * (23.9 / period) : Math.min((2 * Math.PI * speed) / (period / 24), 3);
    mesh.current.rotation.y += rate * dt;
  });

  if (single && selected !== planet.id) return null;
  return (
    <group ref={group}>
      <group rotation={[0, 0, (-planet.tiltDeg * Math.PI) / 180]}>
        <mesh ref={mesh}>
          <sphereGeometry args={[radius, single ? 96 : 40, single ? 64 : 28]} />
          <meshStandardMaterial map={texture} roughness={1} />
        </mesh>
        {planet.id === "saturno" && <SaturnRing radius={radius} />}
        {(planet.id === "terra" || planet.id === "venus") && (
          <mesh scale={1.035} raycast={() => null}>
            <sphereGeometry args={[radius, 48, 32]} />
            <meshBasicMaterial color={planet.id === "terra" ? "#4aa8ff" : "#e8c98f"} side={BackSide} transparent opacity={0.28} blending={AdditiveBlending} depthWrite={false} />
          </mesh>
        )}
      </group>
      {!single && (
        // área de toque maior que o planeta
        <mesh onClick={(e) => { e.stopPropagation(); props.onSelect(planet.id); }}>
          <sphereGeometry args={[Math.max(radius * 1.4, 0.55), 12, 8]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}
      {!single && selected === planet.id && (
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[Math.max(radius * 2.5, 0.5), Math.max(radius * 2.5, 0.5) + 0.07, 48]} />
          <meshBasicMaterial color="#38bdf8" side={DoubleSide} />
        </mesh>
      )}
    </group>
  );
}

function Scene(props: SceneProps) {
  const sun = useMap(mapUrl("sol"));
  const { playing, speed, daysRef, single, selected } = props;
  useFrame((_, delta) => { if (playing) daysRef.current += Math.min(delta, 0.1) * speed; }, -1);
  return (
    <>
      <Controls single={single} selected={selected} apiRef={props.apiRef} />
      <Backdrop />
      <ambientLight intensity={single ? 0.35 : 0.5} />
      {single
        ? <directionalLight position={[-5, 2, 4]} intensity={2.4} />
        : <pointLight position={[0, 0, 0]} intensity={2.6} decay={0} />}
      {!single && (
        <>
          <SunGlow />
          <mesh>
            <sphereGeometry args={[1.5, 64, 48]} />
            <meshBasicMaterial map={sun} />
          </mesh>
          {PLANETS.map((p) => (
            <mesh key={p.id} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[displayOrbit(p.distanceMkm) - 0.015, displayOrbit(p.distanceMkm) + 0.015, 160]} />
              <meshBasicMaterial color={p.id === selected ? "#a78bfa" : "#48537d"} side={DoubleSide} />
            </mesh>
          ))}
        </>
      )}
      {PLANETS.map((p, i) => <PlanetMesh key={p.id} planet={p} index={i} props={props} />)}
    </>
  );
}

export default function Solar3D(props: SceneProps) {
  return (
    <Canvas dpr={[1, 2]} camera={{ fov: 45, near: 0.05, far: 500, position: [0, 20, 28] }}
      gl={{ antialias: true, powerPreference: "low-power" }}
      // ao desmontar, o próprio R3F descarta o contexto: só é falha se o canvas ainda estiver na tela
      onCreated={({ gl }) => gl.domElement.addEventListener("webglcontextlost", () => { if (gl.domElement.isConnected) props.onLost(); })}>
      <color attach="background" args={["#080b16"]} />
      <Scene {...props} />
    </Canvas>
  );
}
