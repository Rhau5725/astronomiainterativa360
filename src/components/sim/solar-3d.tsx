"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import { DoubleSide, type Group, type Mesh } from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { displayOrbit, displayRadius, orbitAngle, PLANETS, type Planet } from "@/lib/astro/bodies";
import { makeTexture } from "./solar-textures";

export type CameraApi = { zoom: (factor: number) => void; rotate: (radians: number) => void };
export type SceneProps = {
  selected: string; single: boolean; playing: boolean; speed: number;
  daysRef: RefObject<number>; apiRef: RefObject<CameraApi | null>;
  onSelect: (id: string) => void; onLost: () => void;
};

function useTexture(id: string) {
  const texture = useMemo(() => makeTexture(id), [id]);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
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
  const texture = useTexture(planet.id);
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
          <sphereGeometry args={[radius, single ? 64 : 32, single ? 64 : 24]} />
          <meshStandardMaterial map={texture} roughness={1} />
        </mesh>
        {planet.id === "saturno" && (
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[radius * 1.25, radius * 2.25, 64]} />
            <meshBasicMaterial color="#bfae85" side={DoubleSide} transparent opacity={0.7} />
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
  const sun = useTexture("sol");
  const { playing, speed, daysRef, single, selected } = props;
  useFrame((_, delta) => { if (playing) daysRef.current += Math.min(delta, 0.1) * speed; }, -1);
  return (
    <>
      <Controls single={single} selected={selected} apiRef={props.apiRef} />
      <ambientLight intensity={single ? 0.35 : 0.5} />
      {single
        ? <directionalLight position={[-5, 2, 4]} intensity={2.4} />
        : <pointLight position={[0, 0, 0]} intensity={2.6} decay={0} />}
      {!single && (
        <>
          <mesh>
            <sphereGeometry args={[1.5, 48, 32]} />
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
    <Canvas dpr={[1, 1.5]} camera={{ fov: 45, near: 0.05, far: 500, position: [0, 20, 28] }}
      gl={{ antialias: true, powerPreference: "low-power" }}
      // ao desmontar, o próprio R3F descarta o contexto: só é falha se o canvas ainda estiver na tela
      onCreated={({ gl }) => gl.domElement.addEventListener("webglcontextlost", () => { if (gl.domElement.isConnected) props.onLost(); })}>
      <color attach="background" args={["#080b16"]} />
      <Scene {...props} />
    </Canvas>
  );
}
