import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, MeshReflectorMaterial, OrbitControls, useGLTF } from "@react-three/drei";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { VEHICLE_MODELS, type ModelId } from "../data/liveries";
import { canUseWebGL } from "../lib/webgl";

VEHICLE_MODELS.forEach((m) => useGLTF.preload(m.url));

/** Loads a model, scales it to real-world length (metres), sits it on y=0 and faces +X. */
export function Vehicle({ id, castShadow = true }: { id: ModelId; castShadow?: boolean }) {
  const spec = VEHICLE_MODELS.find((m) => m.id === id)!;
  const { scene } = useGLTF(spec.url);
  const obj = useMemo(() => scene.clone(true), [scene]);
  const group = useRef<THREE.Group>(null);

  useLayoutEffect(() => {
    obj.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) { m.castShadow = castShadow; m.receiveShadow = true; }
    });
    obj.rotation.set(0, spec.yaw, 0);
    obj.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(obj);
    const size = box.getSize(new THREE.Vector3());
    const s = spec.lengthM / Math.max(size.x, size.z);
    obj.scale.setScalar(s);
    obj.updateMatrixWorld(true);
    const b2 = new THREE.Box3().setFromObject(obj);
    const c = b2.getCenter(new THREE.Vector3());
    obj.position.set(-c.x, -b2.min.y, -c.z);
  }, [obj, spec, castShadow]);

  return <group ref={group}><primitive object={obj} /></group>;
}

function StudioLights({ dark }: { dark: boolean }) {
  return (
    <>
      <ambientLight intensity={dark ? 0.25 : 0.6} />
      <directionalLight position={[6, 9, 5]} intensity={dark ? 1.8 : 2.4} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004}>
        <orthographicCamera attach="shadow-camera" args={[-8, 8, 8, -8, 0.5, 30]} />
      </directionalLight>
      <Environment resolution={512}>
        <Lightformer form="rect" intensity={4} color="#ffffff" position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[12, 6, 1]} />
        <Lightformer form="rect" intensity={2} color="#ffffff" position={[-8, 2, 0]} rotation-y={Math.PI / 2} scale={[12, 2, 1]} />
        <Lightformer form="rect" intensity={2} color="#ffffff" position={[8, 2, 0]} rotation-y={-Math.PI / 2} scale={[12, 2, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#c7d2fe" position={[0, 2, -9]} scale={[16, 3, 1]} />
        <Lightformer form="ring" intensity={1.5} color="#fed7aa" position={[0, 3, 9]} scale={4} />
      </Environment>
    </>
  );
}

function Turntable({ id, spin }: { id: ModelId; spin: boolean }) {
  const g = useRef<THREE.Group>(null);
  useFrame((_, dt) => { if (spin && g.current) g.current.rotation.y += dt * 0.35; });
  return (
    <group ref={g}>
      <mesh position={[0, -0.03, 0]} receiveShadow>
        <cylinderGeometry args={[3.4, 3.45, 0.06, 96]} />
        <meshStandardMaterial color="#e5e7eb" metalness={0.4} roughness={0.35} />
      </mesh>
      <Vehicle id={id} />
    </group>
  );
}

export function TurntableScene({ id, spin = true, dark = false }: { id: ModelId; spin?: boolean; dark?: boolean }) {
  const webgl = useWebGLSupport();
  if (webgl !== true) return <WebGLFallback kind="turntable" />;

  return (
    <Canvas shadows dpr={[1, 2]} camera={{ position: [6.5, 2.6, 6.5], fov: 32 }} gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping }}>
      <StudioLights dark={dark} />
      <Turntable id={id} spin={spin} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.06, 0]}>
        <planeGeometry args={[60, 60]} />
        <MeshReflectorMaterial resolution={1024} mirror={0.45} blur={[300, 80]} mixBlur={1} mixStrength={dark ? 1.2 : 0.6} roughness={0.9} depthScale={1} color={dark ? "#141226" : "#f1f5f9"} metalness={0.4} />
      </mesh>
      <ContactShadows position={[0, -0.02, 0]} opacity={0.5} scale={10} blur={2.2} far={2} />
      <OrbitControls enablePan={false} minDistance={4.5} maxDistance={14} maxPolarAngle={Math.PI / 2.08} target={[0, 0.8, 0]} />
    </Canvas>
  );
}

function useWebGLSupport() {
  const [supported, setSupported] = useState<boolean | null>(null);
  useEffect(() => setSupported(canUseWebGL()), []);
  return supported;
}

export function WebGLFallback({ kind = "turntable" }: { kind?: "turntable" | "traffic" }) {
  return (
    <div className="grid h-full w-full place-items-center bg-[radial-gradient(circle_at_30%_20%,rgba(167,139,250,.24),transparent_38%),linear-gradient(135deg,#eef2ff,#fff7ed)] p-8 text-center">
      <div className="max-w-md rounded-2xl border border-white/70 bg-white/75 p-7 shadow-xl backdrop-blur">
        <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-violet/10 text-3xl">{kind === "traffic" ? "▰" : "◇"}</div>
        <p className="font-display text-lg font-bold text-slate-900">3D preview unavailable</p>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">This browser or embedded preview has blocked WebGL. RideRadar’s search, maps, fare rules and app handoff continue to work normally.</p>
        <p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Try a browser with hardware acceleration enabled</p>
      </div>
    </div>
  );
}

/* ---------------- Highway traffic: real models driving in lanes ---------------- */

const ROAD_LEN = 80;
const LANES = [-4.8, -1.6, 1.6, 4.8];

function Mover({ id, lane, speed, offset }: { id: ModelId; lane: number; speed: number; offset: number }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const x = ((offset + clock.getElapsedTime() * speed) % ROAD_LEN) - ROAD_LEN / 2;
    ref.current.position.set(x, 0, lane);
  });
  return <group ref={ref}><Vehicle id={id} /></group>;
}

function Road({ dark }: { dark: boolean }) {
  const dashes = useMemo(() => {
    const out: { x: number; z: number }[] = [];
    for (const z of [-3.2, 0, 3.2]) for (let x = -ROAD_LEN / 2; x < ROAD_LEN / 2; x += 6) out.push({ x, z });
    return out;
  }, []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[ROAD_LEN + 40, 60]} />
        <meshStandardMaterial color={dark ? "#1b1a2e" : "#dfe3ea"} roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[ROAD_LEN + 40, 13.2]} />
        <meshStandardMaterial color="#2f3440" roughness={0.92} />
      </mesh>
      {dashes.map((d, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[d.x, 0.005, d.z]}>
          <planeGeometry args={[3, 0.15]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.6} />
        </mesh>
      ))}
      {[-6.45, 6.45].map((z) => (
        <mesh key={z} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, z]}>
          <planeGeometry args={[ROAD_LEN + 40, 0.18]} />
          <meshStandardMaterial color="#facc15" roughness={0.6} />
        </mesh>
      ))}
      {[-7.2, 7.2].map((z) => (
        <mesh key={z} position={[0, 0.4, z]} castShadow receiveShadow>
          <boxGeometry args={[ROAD_LEN + 40, 0.3, 0.12]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.3} />
        </mesh>
      ))}
    </group>
  );
}

export function TrafficScene({ dark = false }: { dark?: boolean }) {
  const webgl = useWebGLSupport();
  const movers = useMemo(() => [
    { id: "sedan" as ModelId, lane: LANES[0], speed: 9, offset: 0 },
    { id: "suv" as ModelId, lane: LANES[0], speed: 9, offset: 40 },
    { id: "auto" as ModelId, lane: LANES[1], speed: 6, offset: 12 },
    { id: "bike" as ModelId, lane: LANES[1], speed: 6, offset: 52 },
    { id: "suv" as ModelId, lane: LANES[2], speed: 11, offset: 25 },
    { id: "sedan" as ModelId, lane: LANES[2], speed: 11, offset: 65 },
    { id: "bike" as ModelId, lane: LANES[3], speed: 8, offset: 5 },
    { id: "auto" as ModelId, lane: LANES[3], speed: 8, offset: 45 },
  ], []);
  if (webgl !== true) return <WebGLFallback kind="traffic" />;

  return (
    <Canvas shadows dpr={[1, 1.75]} camera={{ position: [14, 9, 16], fov: 38 }} gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping }}>
      <fog attach="fog" args={[dark ? "#0f0a24" : "#eef2ff", 30, 70]} />
      <StudioLights dark={dark} />
      <Road dark={dark} />
      {movers.map((m, i) => <Mover key={i} {...m} />)}
      <OrbitControls enablePan={false} minDistance={10} maxDistance={40} maxPolarAngle={Math.PI / 2.2} autoRotate autoRotateSpeed={0.35} target={[0, 0, 0]} />
    </Canvas>
  );
}
