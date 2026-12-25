import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { HEAD } from "./seeds";
import { TABLE } from "./TableScene";
import Rose from "./Rose";

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const PATH = new THREE.CatmullRomCurve3([
  HEAD.clone().add(v(0, 0.2, 0.9)), v(1.5, 2.6, 0.3), v(3, -3, -3), v(-2.2, -12, -6),
  v(1.6, -21, -8), TABLE.clone().add(v(0.9, 3, 1.2)), TABLE.clone().add(v(1.1, 0.32, 0.15)),
]);

function heroGeometry() {
  const pts: THREE.Vector3[] = [v(0, 0, 0), v(0, 0.18, 0), v(0, 0.18, 0), v(0, 0.75, 0)];
  for (let i = 0; i < 90; i++) {
    const a = i * 2.39996, r = 0.2 + Math.random() * 0.16, h = 0.8 + Math.random() * 0.2;
    const mid = v(Math.cos(a) * r * 0.55, h - 0.03, Math.sin(a) * r * 0.55);
    pts.push(v(0, 0.75, 0), mid, mid, v(Math.cos(a) * r, h + 0.02, Math.sin(a) * r));
  }
  return new THREE.BufferGeometry().setFromPoints(pts);
}

/** دوربین، دانه‌ی قهرمان، غبار مسیر و نور صحنه‌ی اول */
export default function Director({ blown, onArrive }: { blown: boolean; onArrive: () => void }) {
  const seed = useRef<THREE.Group>(null);
  const rose = useRef<THREE.Group>(null);
  const key = useRef<THREE.DirectionalLight>(null);
  const rim = useRef<THREE.DirectionalLight>(null);
  const start = useRef<number | null>(null);
  const done = useRef(false);
  const look = useMemo(() => new THREE.Vector3(), []);
  const hero = useMemo(heroGeometry, []);
  const dust = useMemo(() => {
    const pts = Array.from({ length: 500 }, (_, i) =>
      PATH.getPoint(i / 500).add(v((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 5, -Math.random() * 6)));
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, []);

  useFrame(({ camera, size, clock }) => {
    const now = clock.elapsedTime;
    if (blown) start.current ??= now;
    const t = start.current === null ? 0 : now - start.current;
    const s = THREE.MathUtils.smoothstep;
    const aspect = size.width / size.height;

    const u = s(t, 0.6, 13);
    const p = PATH.getPointAt(u);
    const g = seed.current!;
    g.visible = blown;
    g.position.copy(p);
    const sway = 1 - s(t, 11.5, 13);
    g.rotation.set(Math.sin(now * 1.3) * 0.25 * sway, now * 0.3 * sway,
      Math.sin(now * 1.7) * 0.2 * sway + 1.35 * (1 - sway));

    const m = s(t, 9, 12.5), lay = s(t, 11, 13.8);
    g.scale.setScalar(1 - m);
    const r = rose.current!;
    r.visible = m > 0.001;
    r.position.copy(p);
    // تا وقتی شاخه ایستاده، گل آن‌قدر بالا می‌ماند که ساقه در میز فرو نرود
    r.position.y = Math.max(p.y, TABLE.y + 0.32 + 1.75 * Math.cos((lay * Math.PI) / 2) * m);
    r.scale.setScalar(m);
    r.rotation.set(-Math.PI / 2 * lay, (1 - lay) * now * 0.8, 0.12 * lay);

    const a = s(t, 0.6, 3.2), b = s(t, 9.5, 14);
    const d = Math.max(6.5, 3.4 / (0.63 * aspect));
    camera.position.set(0, 0.2, Math.max(6.8, 3.3 / (0.63 * aspect)))
      .lerp(p.clone().add(v(0, 0.7, 4)), a)
      .lerp(TABLE.clone().add(v(0, 0.7 + d * 0.45, d * 0.9)), b);
    look.set(0, 0.2, 0).lerp(p.clone().add(v(0, 0.45, 0)), a).lerp(TABLE.clone().add(v(0, 0.7, 0)), b);
    camera.lookAt(look);

    key.current!.intensity = 2.2 * (1 - s(t, 3, 8));
    rim.current!.intensity = 1.5 * (1 - s(t, 3, 8));
    if (t > 14 && !done.current) { done.current = true; onArrive(); }
  });

  return (
    <>
      <ambientLight intensity={0.25} />
      <directionalLight ref={key} position={[-3, 4, 2]} color="#fff1d6" />
      <directionalLight ref={rim} position={[3, 1, -3]} color="#9fb8ff" />
      <group ref={seed}>
        <lineSegments geometry={hero} frustumCulled={false}>
          <lineBasicMaterial color={[1.4, 1.35, 1.2]} transparent opacity={0.7} />
        </lineSegments>
      </group>
      <group ref={rose} visible={false}>
        <Rose />
      </group>
      <points geometry={dust}>
        <pointsMaterial color="#cfc8b4" size={0.04} transparent opacity={0.45} depthWrite={false} />
      </points>
    </>
  );
}
