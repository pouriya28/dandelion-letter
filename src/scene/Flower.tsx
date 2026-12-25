import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const PETALS = 320;
const CENTER = new THREE.Vector3(1.1, -0.35, -1.4);

/** گلبرگ باریک و خمیده با قاعده در مبدأ */
function petalGeometry() {
  const g = new THREE.PlaneGeometry(0.065, 1, 2, 8);
  g.translate(0, 0.5, 0);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const width = 0.35 + 0.65 * Math.sin(Math.min(y * 0.8 + 0.1, 1) * Math.PI * 0.75);
    p.setXYZ(i, x * width, y, -0.16 * y * y + Math.abs(x) * 0.4);
  }
  g.computeVertexNormals();
  return g;
}

export default function Flower() {
  const petals = useRef<THREE.InstancedMesh>(null);
  const head = useRef<THREE.Group>(null);
  const geometry = useMemo(petalGeometry, []);

  const stem = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.45, -5, -1),
      new THREE.Vector3(0.6, -2.4, -1.4),
      new THREE.Vector3(1.05, -0.9, -1.65),
      CENTER.clone().add(new THREE.Vector3(0, -0.02, -0.12)),
    ]);
    return new THREE.TubeGeometry(curve, 64, 0.045, 10);
  }, []);

  useLayoutEffect(() => {
    const mesh = petals.current!;
    const dummy = new THREE.Object3D();
    const inner = new THREE.Color("#b85a00");
    const outer = new THREE.Color("#e6b30c");
    const color = new THREE.Color();
    const X = new THREE.Vector3(1, 0, 0);
    const Z = new THREE.Vector3(0, 0, 1);
    const tilt = new THREE.Quaternion();

    for (let i = 0; i < PETALS; i++) {
      const f = i / PETALS; // صفر = مرکز، یک = لبه
      const angle = i * 2.39996;
      // گلبرگ‌های مرکزی ایستاده و بیرونی‌ها خوابیده‌اند
      const fromAxis = 0.15 + f * 1.5 + (Math.random() - 0.5) * 0.25;
      dummy.quaternion.setFromAxisAngle(Z, angle);
      dummy.quaternion.multiply(tilt.setFromAxisAngle(X, Math.PI / 2 - fromAxis));
      dummy.position.set(-Math.sin(angle) * f * 0.14, Math.cos(angle) * f * 0.14, 0.08 * (1 - f));
      const length = (0.24 + f * 0.45) * (0.85 + Math.random() * 0.3);
      dummy.scale.set(1, length, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, color.lerpColors(inner, outer, Math.min(f * 1.4, 1)));
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor!.needsUpdate = true;
  }, []);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    head.current!.rotation.z = Math.sin(t * 0.8) * 0.02;
  });

  return (
    <group>
      <mesh geometry={stem}>
        <meshStandardMaterial color="#66753a" roughness={0.8} />
      </mesh>
      <group position={CENTER}>
        <group rotation={[-0.35, -0.3, 0]}>
          <group ref={head}>
            <instancedMesh ref={petals} args={[geometry, undefined, PETALS]} frustumCulled={false}>
              <meshStandardMaterial side={THREE.DoubleSide} roughness={0.85} />
            </instancedMesh>
            {/* کاسبرگ سبز پشت گل */}
            <mesh position={[0, 0, -0.1]} rotation={[-Math.PI / 2, 0, 0]}>
              <coneGeometry args={[0.24, 0.3, 14]} />
              <meshStandardMaterial color="#5f7034" roughness={0.9} flatShading />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}
