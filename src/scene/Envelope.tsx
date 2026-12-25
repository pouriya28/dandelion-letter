import { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { playOpening } from "../sounds";

const shape = (pts: number[][]) => new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));

/** بافت کاغذ کهنه با الیاف ریز */
function paperTexture(base: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const x = c.getContext("2d")!;
  x.fillStyle = base;
  x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) {
    x.strokeStyle = Math.random() > 0.5 ? "rgba(110,75,35,.13)" : "rgba(255,250,230,.2)";
    const px = Math.random() * 512, py = Math.random() * 512;
    x.beginPath();
    x.moveTo(px, py);
    x.lineTo(px + Math.random() * 8 - 4, py + Math.random() * 8 - 4);
    x.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.offset.set(0.5, 0.5);
  return t;
}

/** نیمه‌ی مهر مومی با لبه‌ی نامنظم */
function sealHalf(side: 1 | -1) {
  const pts: number[][] = [];
  for (let i = 0; i <= 24; i++) {
    const a = -Math.PI / 2 + (i / 24) * Math.PI;
    const r = 0.13 + Math.sin(a * 5 + side) * 0.008 + Math.sin(a * 11) * 0.004;
    pts.push([side * Math.cos(a) * r, Math.sin(a) * r]);
  }
  pts.push([side * 0.012, 0.05], [-side * 0.008, 0], [side * 0.01, -0.06]);
  return new THREE.ExtrudeGeometry(shape(pts), {
    depth: 0.018, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 4,
  });
}

function Wax({ side, geometry }: { side: 1 | -1; geometry: THREE.BufferGeometry }) {
  const wax = <meshPhysicalMaterial color="#7a0b12" roughness={0.28} clearcoat={0.6} />;
  return (
    <group rotation={[-Math.PI / 2, 0, 0]}>
      <mesh geometry={geometry} castShadow>{wax}</mesh>
      {[0.085, 0.045].map((r) => (
        <mesh key={r} position={[0, 0, 0.03]} rotation={[0, 0, (-side * Math.PI) / 2]}>
          <torusGeometry args={[r, 0.007, 8, 32, Math.PI]} />
          {wax}
        </mesh>
      ))}
    </group>
  );
}

export default function Envelope({ ready, onOpened }: { ready: boolean; onOpened: () => void }) {
  const root = useRef<THREE.Group>(null);
  const flap = useRef<THREE.Group>(null);
  const paper = useRef<THREE.Mesh>(null);
  const seal = useRef<THREE.Group>(null);
  const time = useRef(0);
  const sent = useRef(false);
  const [open, setOpen] = useState(false);

  const home = useMemo(() => new THREE.Vector3(0, 0, 0.8), []);
  const goal = useMemo(() => new THREE.Vector3(), []);
  const face = useMemo(() => new THREE.Quaternion(), []);
  const tilt = useMemo(() => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2), []);
  const tex = useMemo(() => ({
    out: paperTexture("#cfb385"), flap: paperTexture("#d9bf92"),
    lining: paperTexture("#8a6a48"), letter: paperTexture("#f2e7cb"),
  }), []);
  const geo = useMemo(() => ({
    // جیب جلو: دهانه‌ی V شکل بالا، تا نامه از داخل پاکت بیرون بیاید
    pocket: new THREE.ShapeGeometry(shape([[-0.75, -0.5], [0.75, -0.5], [0.75, 0.5], [0, -0.08], [-0.75, 0.5]])),
    flap: new THREE.ShapeGeometry(shape([[-0.75, 0], [0.75, 0], [0.06, 0.6], [0, 0.62], [-0.06, 0.6]])),
    folds: new THREE.BufferGeometry().setFromPoints(
      [[-0.75, -0.5], [0, -0.04], [0, -0.04], [0.75, -0.5]].map(([x, y]) => new THREE.Vector3(x, y, 0.002))),
    left: sealHalf(-1), right: sealHalf(1),
  }), []);

  useFrame(({ camera, size }, dt) => {
    if (!open) return;
    time.current += Math.min(dt, 0.05);
    const s = THREE.MathUtils.smoothstep;
    const fly = s(time.current, 0, 1.4);
    const dist = Math.max(3.8, 1.9 / (0.63 * (size.width / size.height)));
    camera.getWorldDirection(goal).multiplyScalar(dist).add(camera.position);
    root.current!.parent!.worldToLocal(goal);
    root.current!.position.lerpVectors(home, goal, fly);
    // کمی پایین‌تر برود تا برای بیرون آمدن نامه جا باشد
    root.current!.position.y -= 0.25 * s(time.current, 4.4, 5.6);
    root.current!.quaternion.identity().slerp(face.copy(camera.quaternion).multiply(tilt), fly);

    const t = time.current - 1.4;
    seal.current!.position.x = 0.035 * s(t, 0, 0.3);
    flap.current!.rotation.x = -Math.PI * 1.03 * s(t, 0.6, 2.0);
    // در باز‌شده پشت نامه قرار می‌گیرد
    flap.current!.position.y = THREE.MathUtils.lerp(0.046, 0.016, s(t, 1.3, 2.0));
    paper.current!.position.z = -0.78 * s(t, 2.0, 3.4);
    if (t > 3.6 && !sent.current) { sent.current = true; onOpened(); }
  });

  const mat = (map: THREE.Texture) => (
    <meshStandardMaterial map={map} emissive="#ffffff" emissiveMap={map} emissiveIntensity={0.12}
      roughness={0.95} side={THREE.DoubleSide} />
  );
  const flat: [number, number, number] = [-Math.PI / 2, 0, 0];

  return (
    <group ref={root} position={[0, 0, 0.8]}
      onClick={(e) => {
        e.stopPropagation();
        if (!ready) return;
        if (open) return onOpened();
        setOpen(true);
        playOpening();
      }}>
      <mesh position={[0, 0.012, 0]} rotation={flat} receiveShadow>
        <planeGeometry args={[1.5, 1]} />
        {mat(tex.lining)}
      </mesh>
      <mesh ref={paper} position={[0, 0.022, 0]} rotation={flat}>
        <planeGeometry args={[1.36, 0.9]} />
        {mat(tex.letter)}
      </mesh>
      <group position={[0, 0.034, 0]} rotation={flat}>
        <mesh geometry={geo.pocket} receiveShadow>{mat(tex.out)}</mesh>
        <lineSegments geometry={geo.folds}>
          <lineBasicMaterial color="#8d7048" />
        </lineSegments>
      </group>
      <group ref={flap} position={[0, 0.046, -0.5]}>
        <mesh geometry={geo.flap} rotation={[Math.PI / 2, 0, 0]} castShadow>{mat(tex.flap)}</mesh>
        <group ref={seal} position={[0, 0.008, 0.57]}>
          <Wax side={1} geometry={geo.right} />
        </group>
      </group>
      <group position={[0, 0.054, 0.07]}>
        <Wax side={-1} geometry={geo.left} />
      </group>
    </group>
  );
}
