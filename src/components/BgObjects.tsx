import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import { useEffect, useRef, useState } from "react";
import type { Mesh } from "three";
import { canUseWebGL } from "../lib/webgl";

function Shape({ position, color, kind, size = 1 }: { position: [number, number, number]; color: string; kind: "ico" | "torus" | "sphere" | "box" | "cone"; size?: number }) {
  const ref = useRef<Mesh>(null);
  useFrame((_, dt) => {
    if (ref.current) {
      ref.current.rotation.x += dt * 0.12;
      ref.current.rotation.y += dt * 0.18;
    }
  });
  return (
    <Float speed={1.2} rotationIntensity={0.4} floatIntensity={1.4}>
      <mesh ref={ref} position={position} scale={size}>
        {kind === "ico" && <icosahedronGeometry args={[1, 0]} />}
        {kind === "torus" && <torusGeometry args={[0.9, 0.32, 24, 64]} />}
        {kind === "sphere" && <sphereGeometry args={[0.9, 48, 48]} />}
        {kind === "box" && <boxGeometry args={[1.4, 1.4, 1.4]} />}
        {kind === "cone" && <coneGeometry args={[0.9, 1.6, 5]} />}
        <meshPhysicalMaterial color={color} roughness={0.25} metalness={0.1} clearcoat={0.8} transparent opacity={0.55} />
      </mesh>
    </Float>
  );
}

/** Soft translucent 3D shapes drifting behind the whole site. */
export default function BgObjects() {
  const [webgl, setWebgl] = useState<boolean | null>(null);

  useEffect(() => {
    setWebgl(canUseWebGL());
  }, []);

  // These shapes are decorative only; skip them in restricted previews.
  if (webgl !== true) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden>
      <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 9], fov: 45 }} gl={{ alpha: true }}>
        <ambientLight intensity={1.1} />
        <directionalLight position={[4, 6, 5]} intensity={2} />
        <Shape position={[-6, 3, -2]} color="#a78bfa" kind="ico" size={1.3} />
        <Shape position={[6.2, 2.2, -3]} color="#fdba74" kind="torus" size={1.2} />
        <Shape position={[-5, -3, -1]} color="#f9a8d4" kind="sphere" size={1} />
        <Shape position={[5, -3.2, -2]} color="#93c5fd" kind="box" size={0.9} />
        <Shape position={[0.5, 4.5, -6]} color="#c4b5fd" kind="cone" size={1} />
        <Shape position={[1, -5, -5]} color="#fcd34d" kind="ico" size={0.9} />
      </Canvas>
    </div>
  );
}
