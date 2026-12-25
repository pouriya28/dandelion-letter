# DANDELION PROJECT SOURCE

## Project Structure
./dandelion-source.md
./index.html
./package-lock.json
./package.json
./public/audio/flap.wav
./public/audio/paper.wav
./public/audio/seal.wav
./public/fonts/letter.ttf
./src/App.tsx
./src/letterText.ts
./src/main.tsx
./src/scene/Candle.tsx
./src/scene/Dandelion.tsx
./src/scene/Director.tsx
./src/scene/Envelope.tsx
./src/scene/Flower.tsx
./src/scene/Rose.tsx
./src/scene/TableScene.tsx
./src/scene/seeds.ts
./src/scene/shaders.ts
./src/sounds.ts
./src/styles.css
./tsconfig.json
./vite.config.ts


## FILE: index.html
```
<!doctype html>
<html lang="fa" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <title>قاصدک</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>

```

## FILE: package.json
```
{
  "name": "dandelion-letter",
  "private": true,
  "type": "module",
  "scripts": { "dev": "vite --host", "build": "tsc && vite build" },
  "dependencies": {
    "@react-three/fiber": "^8.17.10",
    "@react-three/postprocessing": "^2.16.3",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "three": "^0.169.0"
  },
  "devDependencies": {
    "@types/react": "^18.3.12",
    "@types/react-dom": "^18.3.1",
    "@types/three": "^0.169.0",
    "@vitejs/plugin-react": "^4.3.3",
    "typescript": "^5.6.3",
    "vite": "^5.4.10"
  }
}

```

## FILE: tsconfig.json
```
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "noEmit": true,
    "skipLibCheck": true
  },
  "include": ["src"]
}

```

## FILE: vite.config.ts
```
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({ plugins: [react()] });

```

## FILE: src/App.tsx
```
import { useState } from "react";
import { Canvas } from "@react-three/fiber";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import Dandelion from "./scene/Dandelion";
import Flower from "./scene/Flower";
import TableScene from "./scene/TableScene";
import Director from "./scene/Director";
import { LETTER } from "./letterText";

export default function App() {
  const [blown, setBlown] = useState(false);
  const [arrived, setArrived] = useState(false);
  const [letter, setLetter] = useState(false);

  const hint = !blown ? "برای فوت‌کردن، لمس کن" : arrived && !letter ? "روی پاکت بزن" : "";

  return (
    <div className="stage" onPointerDown={() => setBlown(true)}>
      <Canvas shadows camera={{ fov: 35, far: 200 }} dpr={[1, 1.75]}>
        <color attach="background" args={["#030304"]} />
        <Director blown={blown} onArrive={() => setArrived(true)} />
        <Flower />
        <Dandelion blown={blown} />
        <TableScene ready={arrived} onOpened={() => setLetter(true)} />
        <EffectComposer>
          <Bloom intensity={0.8} luminanceThreshold={0.55} mipmapBlur />
          <Vignette darkness={0.75} offset={0.25} />
        </EffectComposer>
      </Canvas>
      <div className="hint">{hint}</div>
      {letter && (
        <div className="letter-wrap" onClick={() => setLetter(false)}>
          <div className="letter">
            {LETTER.split("\n").map((line, i) => (
              <div key={i} className="line" style={{ animationDelay: `${1.2 + i * 1.6}s` }}>
                {line || "\u00a0"}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

```

## FILE: src/main.tsx
```
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles.css";

createRoot(document.getElementById("root")!).render(<App />);

```

## FILE: src/sounds.ts
```
let ctx: AudioContext | null = null;

async function play(url: string, at: number, volume: number) {
  try {
    const data = await (await fetch(url)).arrayBuffer();
    const buffer = await ctx!.decodeAudioData(data);
    const src = ctx!.createBufferSource();
    const gain = ctx!.createGain();
    gain.gain.value = volume;
    src.buffer = buffer;
    src.connect(gain).connect(ctx!.destination);
    src.start(Math.max(ctx!.currentTime, at));
  } catch {
    /* فایل صدا موجود نیست */
  }
}

/** باید داخل رویداد لمس صدا زده شود */
export function playOpening() {
  ctx ??= new AudioContext();
  void ctx.resume();
  const t = ctx.currentTime;
  void play("/audio/seal.wav", t + 1.4, 0.9);
  void play("/audio/flap.wav", t + 2.0, 0.7);
  void play("/audio/paper.wav", t + 3.2, 0.7);
  void play("/audio/song.mp3", t + 0.2, 0.55);
}

```

## FILE: src/letterText.ts
```
// متن نامه را اینجا بنویس
export const LETTER = `سلام،

این‌جا متن نامه‌ی توست.
قاصدک آرزو را تا همین میز آورد.

با مهر`;

```

## FILE: src/styles.css
```
html, body, #root { margin: 0; height: 100%; background: #030304; overflow: hidden; }
.stage { position: relative; height: 100%; touch-action: none; user-select: none; }
.hint {
  position: absolute; inset-inline: 0; bottom: calc(32px + env(safe-area-inset-bottom));
  text-align: center; color: #d9d4c7; font: 300 16px Tahoma, sans-serif;
  pointer-events: none; transition: opacity 1.2s;
}
.hint.hidden { opacity: 0; }
.fade {
  position: absolute; inset: 0; background: #000; pointer-events: none;
  opacity: 0; transition: opacity 2.8s ease;
}
.fade.on { opacity: 1; }
.letter-wrap {
  position: absolute; inset: 0; display: grid; place-items: center;
  background: rgba(0,0,0,.55); perspective: 900px; animation: dim 1s both;
}
.letter {
  width: min(84vw, 420px); max-height: 75%; overflow: auto; box-sizing: border-box;
  padding: 36px 28px; white-space: pre-wrap; color: #3b2a1a;
  font: 18px/2.2 "Noto Nastaliq Urdu", Tahoma, serif;
  background: linear-gradient(165deg, #f6ecd2, #e6d3a8); border-radius: 3px;
  box-shadow: inset 0 0 40px rgba(120,80,30,.35), 0 20px 60px #000;
  transform-origin: top; animation: unfold 1.4s cubic-bezier(.2,.7,.2,1) both;
}
@keyframes unfold { from { transform: rotateX(-88deg); opacity: 0; } }
@keyframes dim { from { opacity: 0; } }
@font-face { font-family: "LetterFont"; src: url("/fonts/letter.ttf"); }
.letter { font-family: "LetterFont", Tahoma, serif; font-size: 20px; white-space: normal; }
.line { animation: write 1.7s linear both; }
@keyframes write {
  from { clip-path: inset(-40% 0 -40% 100%); opacity: .3; }
  to { clip-path: inset(-40% 0 -40% 0); opacity: 1; }
}

```

## FILE: src/scene/Candle.tsx
```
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

```

## FILE: src/scene/Dandelion.tsx
```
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

```

## FILE: src/scene/Director.tsx
```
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

```

## FILE: src/scene/Envelope.tsx
```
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

```

## FILE: src/scene/Flower.tsx
```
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

```

## FILE: src/scene/Rose.tsx
```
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

```

## FILE: src/scene/TableScene.tsx
```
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

```

## FILE: src/scene/seeds.ts
```
import * as THREE from "three";

export const HEAD = new THREE.Vector3(0, 0.6, 0);

const UP = new THREE.Vector3(0, 1, 0);
const rnd = (a: number, b: number) => a + Math.random() * (b - a);

/** همه‌ی دانه‌ها در یک geometry خطی (فقط یک draw call) */
export function buildSeeds(count = 190) {
  const pos: number[] = [];
  const color: number[] = [];
  const pivot: number[] = [];
  const dirs: number[] = [];
  const rand: number[] = [];

  const stalk = new THREE.Color("#b9b29a");
  const husk = new THREE.Color("#8a6436");
  const base = new THREE.Color("#cfccc0");
  const tip = new THREE.Color("#fffdf4");

  for (let i = 0; i < count; i++) {
    // توزیع مارپیچ فیبوناچی روی کره، با کمی بی‌نظمی
    const y = 1 - (2 * (i + 0.5)) / count;
    const r = Math.sqrt(1 - y * y);
    const a = i * 2.39996;
    const dir = new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r)
      .add(new THREE.Vector3(rnd(-0.06, 0.06), rnd(-0.06, 0.06), rnd(-0.06, 0.06)))
      .normalize();
    if (dir.y < -0.93) continue; // جای ساقه

    const length = rnd(0.95, 1.08);
    const end = dir.clone().multiplyScalar(length).add(HEAD);
    const q = new THREE.Quaternion().setFromUnitVectors(UP, dir);
    const seedRand = [Math.random(), Math.random(), Math.random(), Math.random()];

    const line = (p1: THREE.Vector3, p2: THREE.Vector3, c1: THREE.Color, c2: THREE.Color) => {
      for (const [p, c] of [[p1, c1], [p2, c2]] as const) {
        pos.push(p.x, p.y, p.z);
        color.push(c.r, c.g, c.b);
        pivot.push(end.x, end.y, end.z);
        dirs.push(dir.x, dir.y, dir.z);
        rand.push(...seedRand);
      }
    };
    const at = (x: number, h: number, z: number) =>
      new THREE.Vector3(x, h, z).applyQuaternion(q).add(HEAD);

    // تخمک قهوه‌ای دوکی‌شکل
    for (let k = 0; k < 6; k++) {
      const t = (k / 6) * Math.PI * 2;
      const mid = at(Math.cos(t) * 0.016, 0.23, Math.sin(t) * 0.016);
      line(at(0, 0.14, 0), mid, husk, husk);
      line(mid, at(0, 0.34, 0), husk, husk);
    }
    // ساقه‌ی نازک
    line(at(0, 0.34, 0), end, husk, stalk);

    // چتر: تارهای خمیده
    const hairs = 56;
    for (let h = 0; h < hairs; h++) {
      const t = (h / hairs) * Math.PI * 2 + rnd(-0.08, 0.08);
      const spread = rnd(0.2, 0.34);
      const lift = rnd(0.02, 0.17);
      const mid = at(Math.cos(t) * spread * 0.55, length + lift * 0.7, Math.sin(t) * spread * 0.55);
      const last = at(Math.cos(t) * spread, length + lift, Math.sin(t) * spread);
      line(end, mid, base, tip);
      line(mid, last, tip, base);
    }
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(color, 3));
  g.setAttribute("aPivot", new THREE.Float32BufferAttribute(pivot, 3));
  g.setAttribute("aDir", new THREE.Float32BufferAttribute(dirs, 3));
  g.setAttribute("aRand", new THREE.Float32BufferAttribute(rand, 4));
  return g;
}

```

## FILE: src/scene/shaders.ts
```
export const vertexShader = /* glsl */ `
  attribute vec3 color;
  attribute vec3 aPivot;
  attribute vec3 aDir;
  attribute vec4 aRand;
  uniform float uTime;
  uniform float uBlow; // ثانیه از لحظه‌ی فوت؛ منفی یعنی هنوز فوت نشده
  varying vec3 vColor;
  varying float vAlpha;

  vec3 rotateAxis(vec3 v, vec3 k, float a) {
    return v * cos(a) + cross(k, v) * sin(a) + k * dot(k, v) * (1.0 - cos(a));
  }

  void main() {
    // دانه‌های سمت رو به باد زودتر جدا می‌شوند
    float delay = (1.0 - (aDir.x * 0.5 + 0.5)) * 2.6 + aRand.x * 1.6;
    float t = max(uBlow - delay, 0.0);
    float go = smoothstep(0.0, 1.2, t);

    // چتر به‌آرامی رو به بالا می‌چرخد (مثل چتر نجات)
    vec3 axis = cross(aDir, vec3(0.0, 1.0, 0.0));
    axis = length(axis) < 0.001 ? vec3(1.0, 0.0, 0.0) : normalize(axis);
    float angle = acos(clamp(aDir.y, -1.0, 1.0)) * smoothstep(0.0, 3.0, t);
    angle += sin(t * 1.7 + aRand.y * 6.28) * 0.35 * go;

    vec3 p = aPivot + rotateAxis(position - aPivot, axis, angle);

    // مسیر باد همراه با تلاطم
    p.x += t * (0.18 + aRand.y * 0.3) * go + sin(t * 1.3 + aRand.z * 6.28) * 0.22 * go;
    p.y += t * (0.12 + aRand.z * 0.34) * go + sin(t * 0.9 + aRand.w * 6.28) * 0.18 * go;
    p.z += t * (aRand.w - 0.5) * 0.7 * go;

    // لرزش ریز قبل از جدا شدن
    p.x += sin(uTime * 1.4 + aRand.x * 6.28) * 0.006;

    vColor = color;
    vAlpha = 1.0 - smoothstep(5.0, 9.0, t);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

export const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    gl_FragColor = vec4(vColor, vAlpha * 0.55);
  }
`;

```
