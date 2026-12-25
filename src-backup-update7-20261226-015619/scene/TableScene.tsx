import { useEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import Candle from "./Candle";
import Envelope from "./Envelope";

export const TABLE = new THREE.Vector3(0, -30, -10);

const ARMS = [-1, 1].map((s) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(
  [[0, 0.62], [0.28, 0.48], [0.56, 0.62], [0.65, 0.95]].map(([x, y]) => new THREE.Vector3(x * s, y, 0))),
  48, 0.038, 12));

/** بافت چوب تیره که با canvas ساخته می‌شود (بدون فایل تصویر) */
function woodTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 1024;
  const x = c.getContext("2d")!;
  x.fillStyle = "#3a2012";
  x.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 1400; i++) {
    const y = Math.random() * 1024;
    const wave = Math.random() * 14;
    x.strokeStyle = Math.random() > 0.5 ? "rgba(20,8,2,.28)" : "rgba(150,90,45,.14)";
    x.lineWidth = Math.random() * 3 + 0.5;
    x.beginPath();
    for (let px = 0; px <= 1024; px += 32) x.lineTo(px, y + Math.sin(px / 170 + y / 60) * wave);
    x.stroke();
  }
  x.fillStyle = "rgba(0,0,0,.55)"; // درز تخته‌ها
  for (let y = 0; y < 1024; y += 256) x.fillRect(0, y, 1024, 4);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** مقطع شمعدان: [شعاع، ارتفاع] */
const PROFILE = [
  [0, 0], [0.46, 0], [0.48, 0.04], [0.42, 0.08], [0.24, 0.12], [0.1, 0.2],
  [0.07, 0.34], [0.13, 0.42], [0.07, 0.5], [0.055, 0.72], [0.1, 0.8],
  [0.06, 0.86], [0.09, 0.92], [0.24, 0.97], [0.25, 1.01], [0.15, 1.02], [0.15, 1.08], [0, 1.08],
].map(([r, h]) => new THREE.Vector2(r, h));

export default function TableScene({ ready, onOpened }: { ready: boolean; onOpened: () => void }) {
  const gl = useThree((s) => s.gl);
  const wood = useMemo(woodTexture, []);
  // محیط بازتاب برای این‌که فلز برنج واقعی دیده شود
  const env = useMemo(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const texture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    return texture;
  }, [gl]);
  useEffect(() => () => env.dispose(), [env]);

  return (
    <group position={TABLE}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[9, 6]} />
        <meshStandardMaterial map={wood} roughness={0.6} />
      </mesh>
      <group position={[0, 0, -0.55]}>
        <mesh castShadow receiveShadow>
          <latheGeometry args={[PROFILE, 72]} />
          <meshStandardMaterial color="#c99a45" metalness={1} roughness={0.28}
            envMap={env} envMapIntensity={0.45} side={THREE.DoubleSide} />
        </mesh>
        {ARMS.map((g, i) => (
          <group key={i}>
            <mesh geometry={g} castShadow>
              <meshStandardMaterial color="#c99a45" metalness={1} roughness={0.28} envMap={env} envMapIntensity={0.45} />
            </mesh>
            <mesh position={[i ? 0.65 : -0.65, 0.98, 0]}>
              <cylinderGeometry args={[0.19, 0.08, 0.09, 40]} />
              <meshStandardMaterial color="#c99a45" metalness={1} roughness={0.25} envMap={env} envMapIntensity={0.45} />
            </mesh>
            <group position={[i ? 0.65 : -0.65, 1.02, 0]} scale={0.85}>
              <Candle seed={(i + 1) * 3.7} />
            </group>
          </group>
        ))}
        <group position={[0, 1.08, 0]}>
          <Candle shadow />
        </group>
      </group>
      <Envelope ready={ready} onOpened={onOpened} />
    </group>
  );
}
