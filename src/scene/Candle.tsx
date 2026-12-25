import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const vertex = /* glsl */ `
  uniform float uTime;
  varying float vH;
  varying vec3 vNormal2;
  varying vec3 vView;
  void main() {
    vec3 p = position;
    vH = p.y + 0.5;                      // 0 پایین، 1 نوک شعله
    p.xz *= 1.0 - smoothstep(0.35, 1.0, vH) * 0.92;
    p.x += sin(uTime * 7.0 + vH * 3.0) * 0.07 * vH * vH;
    p.z += cos(uTime * 5.3 + vH * 2.0) * 0.05 * vH * vH;
    vNormal2 = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const fragment = /* glsl */ `
  varying float vH;
  varying vec3 vNormal2;
  varying vec3 vView;
  void main() {
    float soft = pow(abs(dot(vNormal2, vView)), 1.5);
    vec3 c = mix(vec3(0.15, 0.25, 0.9), vec3(3.2, 1.9, 0.6), smoothstep(0.05, 0.3, vH));
    c = mix(c, vec3(2.2, 0.6, 0.08), smoothstep(0.55, 1.0, vH));
    gl_FragColor = vec4(c, soft * (1.0 - smoothstep(0.85, 1.0, vH)));
  }
`;

/** شمع، فتیله، شعله و نور لرزان؛ مبدأ = کف شمع */
export default function Candle({ shadow = false, seed = 0 }: { shadow?: boolean; seed?: number }) {
  const light = useRef<THREE.PointLight>(null);
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime + seed;
    uniforms.uTime.value = t;
    const flicker = Math.sin(t * 11) * 0.5 + Math.sin(t * 23.7) * 0.3 + Math.sin(t * 5.1);
    light.current!.intensity = 4.2 + flicker * 0.3;
  });

  return (
    <group>
      <mesh position={[0, 0.5, 0]} castShadow={false}>
        <cylinderGeometry args={[0.13, 0.14, 1, 40]} />
        <meshStandardMaterial color="#e9dcc0" roughness={0.55} emissive="#5a3410" emissiveIntensity={0.25} />
      </mesh>
      <mesh position={[0, 1.04, 0]}>
        <cylinderGeometry args={[0.008, 0.01, 0.09, 6]} />
        <meshStandardMaterial color="#1a120c" />
      </mesh>
      <mesh position={[0, 1.2, 0]} scale={[0.13, 0.34, 0.13]}>
        <sphereGeometry args={[0.5, 32, 32]} />
        <shaderMaterial uniforms={uniforms} vertexShader={vertex} fragmentShader={fragment}
          transparent depthWrite={false} />
      </mesh>
      <pointLight ref={light} position={[0, 1.27, 0]} color="#ffae54" distance={14} decay={1.6}
        castShadow={shadow} shadow-mapSize={[1024, 1024]} shadow-bias={-0.002} shadow-radius={4} />
    </group>
  );
}
