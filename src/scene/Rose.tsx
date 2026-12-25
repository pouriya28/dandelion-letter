import { useMemo } from "react";
import * as THREE from "three";

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** هر گلبرگ تکه‌ای از یک جام است که دور مرکز می‌پیچد؛ f: صفر=داخلی، یک=بیرونی */
function petalGeometry(f: number) {
  const g = new THREE.PlaneGeometry(1, 1, 18, 14);
  const p = g.attributes.position as THREE.BufferAttribute;
  const colors: number[] = [];
  const start = Math.random() * 0.3;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) * 2, t = p.getY(i) + 0.5;
    const arc = (2.3 - f * 1.2) * (0.3 + 0.7 * Math.sin(Math.min(t * 0.72 + 0.08, 1) * Math.PI * 0.68));
    const lip = Math.max(t - 0.68, 0) / 0.32; // لبه‌ی برگشته
    const radius = 0.015 + (0.04 + f * 0.25) * Math.sin(t * Math.PI * 0.55)
      + f * f * (0.1 * t * t + 0.09 * lip * lip) + u * 0.012 * (1 + f);
    const height = (0.2 + 0.1 * Math.sin(f * Math.PI)) * t * (1 - 0.2 * u * u * t)
      - f * f * (0.09 * t * t + 0.05 * lip * lip) - f * 0.05 + start * 0.02
      + Math.sin(u * 7 + start * 20) * 0.006 * t * f;
    const a = (u * arc) / 2;
    p.setXYZ(i, Math.sin(a) * radius, height, Math.cos(a) * radius);
    const shade = 0.25 + 0.75 * Math.pow(t, 0.8) + (t > 0.93 ? 0.18 : 0);
    colors.push(shade, shade, shade);
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  g.computeVertexNormals();
  return g;
}

/** برگ با لبه‌ی دندانه‌دار و رگبرگ میانی */
function leafGeometry() {
  const shape = new THREE.Shape();
  const n = 26;
  const edge = (i: number, side: number) => {
    const y = i / n;
    const w = Math.sin(Math.PI * Math.pow(y, 0.8)) * 0.24 * (i % 2 ? 1 : 0.86);
    shape.lineTo(side * w, y * 0.6);
  };
  shape.moveTo(0, 0);
  for (let i = 1; i <= n; i++) edge(i, 1);
  for (let i = n - 1; i > 0; i--) edge(i, -1);
  const g = new THREE.ShapeGeometry(shape);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) p.setZ(i, Math.abs(p.getX(i)) * 0.4 - p.getY(i) ** 2 * 0.2);
  g.computeVertexNormals();
  return g;
}

/** مبدأ = مرکز گل؛ شاخه به سمت -Y */
export default function Rose() {
  const petals = useMemo(() => Array.from({ length: 34 }, (_, i) => petalGeometry(i / 33)), []);
  const leaf = useMemo(leafGeometry, []);
  const curve = useMemo(() => new THREE.CatmullRomCurve3([
    v(0, -0.05, 0), v(0.14, -0.55, -0.18), v(0.08, -1.15, -0.25), v(-0.12, -1.75, -0.26),
  ]), []);
  const stem = useMemo(() => new THREE.TubeGeometry(curve, 60, 0.028, 10), [curve]);

  return (
    <group>
      <group rotation={[1, 0, 0]}>
        {petals.map((g, i) => (
          <mesh key={i} geometry={g} rotation={[0, i * 2.39996, 0]} castShadow>
            <meshPhysicalMaterial color={i < 14 ? "#5c0412" : "#800a1f"} emissive="#1c0004" vertexColors
              roughness={0.62} sheen={0.8} sheenColor="#d9304a" sheenRoughness={0.4} side={THREE.DoubleSide} />
          </mesh>
        ))}
        {[0, 1, 2, 3, 4].map((i) => (
          <group key={i} rotation={[0, i * 1.256, 0]}>
            <mesh geometry={leaf} position={[0, -0.07, 0.03]} rotation={[1.9, 0, 0]} scale={[0.25, 0.55, 0.4]}>
              <meshStandardMaterial color="#3d5a24" side={THREE.DoubleSide} />
            </mesh>
          </group>
        ))}
      </group>
      <mesh geometry={stem} castShadow>
        <meshStandardMaterial color="#35501f" roughness={0.7} />
      </mesh>
      {[0.2, 0.3, 0.43, 0.56, 0.68, 0.8, 0.9].map((t, i) => (
        <group key={t} position={curve.getPointAt(t)} rotation={[0, i * 2.4, 0]}>
          <mesh position={[0.05, 0, 0]} rotation={[0, 0, -1.9]}>
            <coneGeometry args={[0.014, 0.075, 8]} />
            <meshStandardMaterial color="#6b3a24" roughness={0.5} />
          </mesh>
        </group>
      ))}
      {[[0.35, 1], [0.66, -1]].map(([t, side]) => (
        <group key={t} position={curve.getPointAt(t)}>
          {[0, 0.8, -0.8].map((a, i) => (
            <group key={a} position={[side * 0.2, -0.02, 0]} rotation={[0, 0, -side * (1.6 + a)]}>
              <mesh geometry={leaf} scale={i ? 0.6 : 0.8} rotation={[0, 0.3 * side, 0]} castShadow>
                <meshStandardMaterial color="#2f4d1e" roughness={0.6} side={THREE.DoubleSide} />
              </mesh>
            </group>
          ))}
          <mesh position={[side * 0.1, -0.01, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.01, 0.012, 0.22, 6]} />
            <meshStandardMaterial color="#35501f" />
          </mesh>
        </group>
      ))}
    </group>
  );
}
