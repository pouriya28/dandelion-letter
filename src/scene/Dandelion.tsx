import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { buildSeeds, HEAD } from "./seeds";
import { vertexShader, fragmentShader } from "./shaders";

export default function Dandelion({ blown }: { blown: boolean }) {
  const seeds = useMemo(() => buildSeeds(), []);
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uBlow: { value: -1 } }), []);
  const start = useRef<number | null>(null);

  const stem = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.35, -5, 0),
      new THREE.Vector3(0.18, -2.4, 0.1),
      new THREE.Vector3(-0.06, -0.8, 0),
      HEAD,
    ]);
    return new THREE.TubeGeometry(curve, 80, 0.04, 12);
  }, []);

  useFrame(({ clock }) => {
    const now = clock.elapsedTime;
    uniforms.uTime.value = now;
    if (blown) {
      start.current ??= now;
      uniforms.uBlow.value = now - start.current;
    }
  });

  return (
    <group>
      <mesh geometry={stem}>
        <meshStandardMaterial color="#7d8a4a" roughness={0.75} />
      </mesh>
      <mesh position={HEAD} scale={[1, 0.8, 1]}>
        <icosahedronGeometry args={[0.15, 2]} />
        <meshStandardMaterial color="#8c8a55" roughness={1} flatShading />
      </mesh>
      <lineSegments geometry={seeds} frustumCulled={false}>
        <shaderMaterial
          uniforms={uniforms}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          transparent
          depthWrite={false}
        />
      </lineSegments>
    </group>
  );
}
