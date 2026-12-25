import { useEffect, useRef } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const UP = new THREE.Vector3(0, 1, 0);
const dir = (phi: number, th: number) =>
  new THREE.Vector3(Math.sin(phi) * Math.cos(th), Math.cos(phi), Math.sin(phi) * Math.sin(th));
const smooth = THREE.MathUtils.smoothstep;

function petal(len: number, width: number, cup: number, curl: number, shape: (v: number) => number,
  segU = 24, segV = 40, ruffle = 0) {
  const g = new THREE.PlaneGeometry(1, 1, segU, segV);
  const p = g.attributes.position;
  const colors: number[] = [];
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i), v = p.getY(i) + 0.5, w = width * shape(v), edge = Math.abs(u * 2);
    const z = -cup * 4 * u * u * w + curl * v * v * v * len
      + ruffle * Math.sin(v * 34) * edge ** 3                  // لبه‌ی موج‌دار
      - 0.025 * Math.exp(-u * u * 220) * Math.sin(Math.PI * v); // رگ میانی
    p.setXYZ(i, u * w, v * len, z);
    const shade = 0.55 + 0.45 * Math.min(1, v * 1.7) + 0.08 * edge * v; // سایه در ته گلبرگ
    colors.push(shade, shade, shade);
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  g.computeVertexNormals();
  return g;
}

function canvasTexture(w: number, h: number, paint: (x: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  paint(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function veins(x: CanvasRenderingContext2D, w: number, h: number, n: number, color: string) {
  x.strokeStyle = color;
  for (let i = 0; i < n; i++) {
    const end = Math.random() * w;
    x.lineWidth = 0.6 + Math.random() * 1.4;
    x.beginPath();
    x.moveTo(w / 2 + (end - w / 2) * 0.08, h);
    x.quadraticCurveTo(end, h * 0.6, w / 2 + (end - w / 2) * (0.5 + Math.random() * 0.5), h * Math.random() * 0.3);
    x.stroke();
  }
}

const lilyTexture = () => canvasTexture(1024, 2048, (x) => {
  x.fillStyle = "#fff5f7"; x.fillRect(0, 0, 1024, 2048);
  const g = x.createLinearGradient(0, 0, 1024, 0);
  g.addColorStop(0.08, "rgba(232,70,135,0)");
  g.addColorStop(0.3, "rgba(226,52,122,.8)");
  g.addColorStop(0.5, "rgba(176,10,82,1)");
  g.addColorStop(0.7, "rgba(226,52,122,.8)");
  g.addColorStop(0.92, "rgba(232,70,135,0)");
  x.fillStyle = g; x.fillRect(0, 220, 1024, 1700);
  veins(x, 1024, 2048, 150, "rgba(150,10,75,.22)");
  veins(x, 1024, 2048, 60, "rgba(255,235,242,.35)");
  const throat = x.createRadialGradient(512, 2048, 40, 512, 2048, 620);
  throat.addColorStop(0, "#b9cf55"); throat.addColorStop(0.45, "rgba(225,225,130,.8)"); throat.addColorStop(1, "rgba(255,240,200,0)");
  x.fillStyle = throat; x.fillRect(0, 1300, 1024, 748);
  x.fillStyle = "#760536";
  for (let i = 0; i < 420; i++) {
    const py = 850 + Math.random() * 950, px = 512 + (Math.random() - 0.5) * (Math.random() + 0.3) * 520;
    x.beginPath();
    x.ellipse(px, py, 2 + Math.random() * 7, 3 + Math.random() * 11, 0, 0, 7);
    x.fill();
  }
  x.strokeStyle = "rgba(205,215,110,.9)"; x.lineWidth = 12;
  x.beginPath(); x.moveTo(512, 2048); x.lineTo(512, 500); x.stroke();
});

const roseTexture = () => canvasTexture(512, 512, (x) => {
  x.fillStyle = "#fff"; x.fillRect(0, 0, 512, 512);
  veins(x, 512, 512, 110, "rgba(150,60,70,.13)");
});

const paperTexture = (base: string) => canvasTexture(1024, 512, (x) => {
  x.fillStyle = base; x.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 12000; i++) {
    x.fillStyle = Math.random() < 0.5 ? "rgba(110,60,50,.12)" : "rgba(255,250,240,.25)";
    x.fillRect(Math.random() * 1024, Math.random() * 512, 1 + Math.random() * 6, 1.5);
  }
});

/** کاغذ چین‌دار: از محل ربان باریک و به سمت لبه باز می‌شود */
function wrapping(color: string, scale: number, turn: number, top: number) {
  const g = new THREE.CylinderGeometry(1, 1, 1, 180, 24, true);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const h = p.getY(i) + 0.5;                       // 0 پایین، 1 لبه
    const a = Math.atan2(p.getZ(i), p.getX(i)) + turn;
    const tie = 0.24;                                // ارتفاع محل ربان
    const open = h < tie ? (tie - h) / tie : (h - tie) / (1 - tie);
    let r = h < tie ? 0.34 + 0.45 * open : 0.34 + (scale - 0.34) * Math.pow(open, 0.8);
    const pleat = (2 / Math.PI) * Math.asin(Math.sin(a * 22));
    const wrinkle = Math.sin(a * 7 + h * 9) * Math.sin(a * 13 - h * 17);
    r *= 1 + (pleat * 0.085 + wrinkle * 0.035) * Math.min(1, open * 1.4);
    let y = -3.1 + h * (top + 3.1);
    y += h ** 6 * (0.3 * Math.abs(Math.sin(a * 5.5)) + 0.07 * Math.sin(a * 31));
    p.setXYZ(i, Math.cos(a - turn) * r, y, Math.sin(a - turn) * r);
  }
  g.computeVertexNormals();
  return new THREE.Mesh(g, new THREE.MeshStandardMaterial({
    map: paperTexture(color), side: THREE.DoubleSide, roughness: 0.95, flatShading: true,
  }));
}

/** ربان زرد نئونی با پاپیون */
function ribbon() {
  const group = new THREE.Group();
  const neon = new THREE.MeshBasicMaterial({ color: "#eaff00" });
  const tube = (pts: number[][], closed: boolean) => new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)), closed), 40, 0.075, 8, closed),
    neon);
  for (const y of [-2.28, -2.42]) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.075, 8, 40), neon);
    band.rotation.x = Math.PI / 2; band.position.y = y;
    group.add(band);
  }
  for (const face of [1, -1]) {
    const bow = new THREE.Group();
    for (const s of [1, -1]) {
      bow.add(tube([[0, 0, 0], [s * 0.45, 0.42, 0.14], [s * 0.95, 0.2, 0.12], [s * 0.5, -0.12, 0.14]], true));
      bow.add(tube([[0, 0, 0], [s * 0.25, -0.4, 0.18], [s * 0.3, -0.75, 0.3], [s * 0.55, -1.15, 0.28]], false));
    }
    bow.add(new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 8), neon));
    bow.position.set(0, -2.35, face * 0.55);
    bow.rotation.y = face === 1 ? 0 : Math.PI;
    group.add(bow);
  }
  return group;
}

function createLily(map: THREE.Texture) {
  const lily = new THREE.Group();
  const mat = new THREE.MeshPhysicalMaterial({
    map, bumpMap: map, bumpScale: 1.2, vertexColors: true, side: THREE.DoubleSide, roughness: 0.55,
    sheen: 0.5, sheenColor: new THREE.Color("#ffd6e6"), emissive: "#ff5c9d", emissiveIntensity: 0,
  });
  const shape = (v: number) => Math.sin(Math.PI * (0.06 + 0.94 * Math.pow(v, 0.8))) + 0.01;
  const geos = [petal(1.2, 0.43, 0.22, 0.34, shape, 24, 44, 0.022), petal(1.12, 0.6, 0.2, 0.28, shape, 24, 44, 0.045)];
  const hinges: THREE.Group[] = [];
  for (let i = 0; i < 6; i++) {
    const arm = new THREE.Group(), hinge = new THREE.Group();
    arm.rotation.y = (i * Math.PI) / 3;
    hinge.position.z = i % 2 ? 0.07 : 0.04;
    hinge.add(new THREE.Mesh(geos[i % 2], mat));
    arm.add(hinge); lily.add(arm); hinges.push(hinge);
  }
  const stamens = new THREE.Group();
  const green = new THREE.MeshStandardMaterial({ color: "#cfe08a", roughness: 0.4 });
  const pollen = new THREE.MeshStandardMaterial({ color: "#96320f", roughness: 1 });
  const stalk = (end: THREE.Vector3, r: number) => {
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(), new THREE.Vector3(end.x * 0.15, end.y * 0.75, end.z * 0.15), end);
    stamens.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, r, 8), green));
  };
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 + 0.5;
    const end = new THREE.Vector3(Math.sin(a) * 0.36, 0.9, Math.cos(a) * 0.36);
    stalk(end, 0.012);
    const anther = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.13, 4, 10), pollen);
    anther.position.copy(end);
    anther.rotation.set(Math.PI / 2, 0, a + 1.2);
    stamens.add(anther);
  }
  const top = new THREE.Vector3(0.1, 1.12, 0.14);
  stalk(top, 0.022);
  for (let i = 0; i < 3; i++) {
    const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 10), green);
    lobe.position.set(top.x + Math.cos(i * 2.1) * 0.03, top.y, top.z + Math.sin(i * 2.1) * 0.03);
    stamens.add(lobe);
  }
  lily.add(stamens);
  const setOpen = (t: number) => {
    const e = t * t * (3 - 2 * t);
    hinges.forEach((h, i) => (h.rotation.x = 0.06 + e * (i % 2 ? 1.0 : 1.2)));
    stamens.scale.setScalar(0.5 + 0.5 * e);
    return 0.75 + 0.25 * e;
  };
  return { lily, mat, setOpen };
}

function roseGeometry(segU: number, segV: number) {
  const round = (v: number) => Math.sqrt(Math.max(0, Math.sin(Math.PI * (0.07 + 0.84 * v))));
  // تعداد، زاویه، طول، پهنا، برگشت لبه
  const layers = [[3, -0.04, 0.27, 0.24, -0.1], [3, 0.1, 0.31, 0.3, -0.04], [4, 0.3, 0.35, 0.36, 0.06],
    [5, 0.58, 0.39, 0.41, 0.14], [5, 0.9, 0.42, 0.45, 0.2], [6, 1.25, 0.44, 0.47, 0.26]];
  const parts: THREE.BufferGeometry[] = [];
  layers.forEach(([n, tilt, len, wid, curl], k) => {
    for (let i = 0; i < n; i++) {
      const g = petal(len * (0.94 + Math.random() * 0.12), wid, 0.34, curl, round, segU, segV, 0.008);
      parts.push(g.rotateX(tilt + (Math.random() - 0.5) * 0.12).translate(0, 0, k * 0.018)
        .rotateY((i / n) * Math.PI * 2 + k * 1.1));
    }
  });
  return mergeGeometries(parts);
}

function butterfly() {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(0.2, 0.7, 0.9, 0.7, 0.75, 0.25);
  s.quadraticCurveTo(0.65, 0, 0.2, 0);
  s.bezierCurveTo(0.8, -0.1, 0.55, -0.65, 0, 0);
  const geo = new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2);
  const wing = canvasTexture(512, 512, (x) => {
    const g = x.createRadialGradient(0, 270, 20, 0, 270, 470);
    g.addColorStop(0, "#0b2a6b"); g.addColorStop(0.35, "#1478ff"); g.addColorStop(0.65, "#55d6ff"); g.addColorStop(0.9, "#061538");
    x.fillStyle = g; x.fillRect(0, 0, 512, 512);
    veins(x, 512, 512, 24, "rgba(0,10,50,.45)");
  });
  wing.repeat.set(1.1, 1 / 1.35); wing.offset.set(0, 0.48);
  const mat = new THREE.MeshBasicMaterial({ map: wing, side: THREE.DoubleSide });
  const body = new THREE.Group();
  const right = new THREE.Mesh(geo, mat), left = new THREE.Mesh(geo, mat);
  left.scale.x = -1;
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.5, 4, 8), new THREE.MeshBasicMaterial({ color: "#0a1430" }));
  torso.rotation.x = Math.PI / 2;
  body.add(right, left, torso);
  const path = (t: number) => {
    const p = Math.min(t / 8, 1), a = p * Math.PI * 6.5, r = 4 - 2.7 * p;
    return new THREE.Vector3(Math.cos(a) * r, -1.8 + 5 * p + Math.sin(t * 2) * 0.1, Math.sin(a) * r);
  };
  const update = (t: number) => {
    body.position.copy(path(t));
    if (t < 8) body.lookAt(path(t + 0.1));
    const flap = Math.sin(t * (t < 8 ? 14 : 4)) * 0.9 + 0.2;
    right.rotation.z = flap; left.rotation.z = -flap;
  };
  return { body, update };
}

function start(host: HTMLDivElement) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  const scene = new THREE.Scene();
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  scene.add(new THREE.HemisphereLight("#fff4f8", "#6a3a52", 1.8));
  const sun = new THREE.DirectionalLight("#ffffff", 1.6);
  sun.position.set(3, 6, 5);
  scene.add(sun);
  const rim = new THREE.DirectionalLight("#ff9ec4", 1.4);
  rim.position.set(-5, 2, -3);
  scene.add(rim);

  const tilt = new THREE.Group(), spin = new THREE.Group(), paper = new THREE.Group();
  tilt.rotation.x = 0.42;
  tilt.add(spin); scene.add(tilt);
  paper.add(wrapping("#d9959f", 2.85, 0, 0.75), wrapping("#f3e3d3", 2.6, 0.14, 1.05), ribbon());
  spin.add(paper);

  const R = 2.2, flowers: THREE.Object3D[] = [];
  const place = (o: THREE.Object3D, d: THREE.Vector3, radius: number) => {
    o.position.copy(d).multiplyScalar(radius);
    o.quaternion.setFromUnitVectors(UP, d);
    spin.add(o);
  };
  const map = lilyTexture();
  const lilies = [[0.15, -1.6], [0.6, 1.5], [0.65, -2.7], [0.65, -0.5], [1.0, 2.5], [1.0, 0.6], [1.05, -1.6], [1.05, 3.4], [1.05, -0.1]]
    .map(([phi, th], i) => {
      const l = createLily(map);
      place(l.lily, dir(phi, th), R + 0.3);
      l.lily.rotateY(i);
      return l;
    });
  const detailed = roseGeometry(14, 18), simple = roseGeometry(6, 8);
  const petalMap = roseTexture();
  const roseMats = ["#f6e8c8", "#f29a9f", "#d65f85", "#fbd3cf"].map((color) => new THREE.MeshStandardMaterial({
    color, map: petalMap, bumpMap: petalMap, bumpScale: 0.8, vertexColors: true, side: THREE.DoubleSide, roughness: 0.68 }));
  [[95, R, 0], [50, R - 0.45, 1.3]].forEach(([n, radius, turn], layerIndex) => {
    for (let i = 0; i < n; i++) {
      const phi = Math.acos(1 - ((i + 0.5) / n) * (1 - Math.cos(1.2)));
      const m = new THREE.Mesh(layerIndex ? simple : detailed, roseMats[(i * 7) % 4]);
      place(m, dir(phi, i * 2.39996 + turn), radius);
      m.rotateY(i * 1.7);
      m.userData.size = 1.08 + Math.random() * 0.14;
      flowers.push(m);
    }
  });
  const leafMap = canvasTexture(256, 512, (x) => {
    x.fillStyle = "#2f6b33"; x.fillRect(0, 0, 256, 512);
    veins(x, 256, 512, 40, "rgba(170,220,130,.4)");
  });
  const leaf = petal(1.5, 0.55, 0.18, 0.2, (v) => Math.sin(Math.PI * (0.04 + 0.96 * v)), 10, 24);
  const leafMat = new THREE.MeshStandardMaterial({ map: leafMap, bumpMap: leafMap, vertexColors: true, side: THREE.DoubleSide, roughness: 0.55 });
  for (let i = 0; i < 16; i++) {
    const d = dir(1.22, (i / 16) * Math.PI * 2 + 0.2);
    const m = new THREE.Mesh(leaf, leafMat);
    place(m, d, R - 0.75);
    paper.add(m);
  }
  const backing = new THREE.Mesh(new THREE.SphereGeometry(R - 0.5, 48, 24, 0, Math.PI * 2, 0, 1.35),
    new THREE.MeshStandardMaterial({ color: "#5d2a3d", side: THREE.DoubleSide }));
  spin.add(backing);
  const fly = butterfly();
  scene.add(fly.body);

  const layer = (c: HTMLCanvasElement) => {
    c.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
    host.appendChild(c);
    return c;
  };
  layer(renderer.domElement);
  const sparks = layer(document.createElement("canvas"));
  const s = sparks.getContext("2d")!;
  let w = 0, h = 0;
  const resize = () => {
    w = host.clientWidth; h = host.clientHeight;
    const ratio = Math.min(devicePixelRatio, 2);
    renderer.setSize(w, h, false);
    sparks.width = w * ratio; sparks.height = h * ratio;
    s.setTransform(ratio, 0, 0, ratio, 0, 0);
    camera.aspect = w / h;
    camera.position.set(0, 1.6, (11.5 / Math.min(1, camera.aspect * 1.2)) / zoom);
    camera.lookAt(0, -0.2, 0);
    camera.updateProjectionMatrix();
  };
  let zoom = 1;
  addEventListener("resize", resize);
  resize();

  // یک انگشت: چرخش، دو انگشت: بزرگ‌نمایی
  const touches = new Map<number, PointerEvent>();
  let dragging = false, idleAt = 0;
  const gap = () => {
    const [p, q] = [...touches.values()];
    return Math.hypot(p.clientX - q.clientX, p.clientY - q.clientY);
  };
  const setZoom = (z: number) => { zoom = THREE.MathUtils.clamp(z, 0.8, 3); resize(); };
  host.onpointerdown = (e) => { touches.set(e.pointerId, e); dragging = true; host.setPointerCapture(e.pointerId); };
  host.onpointermove = (e) => {
    const old = touches.get(e.pointerId);
    if (!old) return;
    const before = touches.size === 2 ? gap() : 0;
    touches.set(e.pointerId, e);
    if (before) setZoom(zoom * (gap() / before));
    else spin.rotation.y += (e.clientX - old.clientX) * 0.008;
  };
  host.onpointerup = host.onpointercancel = (e) => {
    touches.delete(e.pointerId);
    dragging = touches.size > 0;
    idleAt = performance.now() + 3000;
  };
  host.onwheel = (e) => setZoom(zoom * (e.deltaY > 0 ? 0.9 : 1.1));

  const clock = new THREE.Clock();
  const pos = new THREE.Vector3();
  let t = 0;
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.05);
    t += dt;
    if (!dragging && performance.now() > idleAt) spin.rotation.y += dt * 0.18;
    paper.scale.setScalar(smooth(t, 3, 4.5));
    backing.scale.setScalar(smooth(t, 3.5, 5));
    flowers.forEach((f, i) => f.scale.setScalar(f.userData.size * smooth(t, 4 + i * 0.012, 5 + i * 0.012)));
    lilies.forEach((l, i) => {
      const begin = 7.5 + i * 0.4;
      const open = THREE.MathUtils.clamp((t - begin) / 2.8, 0, 1);
      l.lily.scale.setScalar(l.setOpen(open) * smooth(t, 4 + i * 0.15, 5 + i * 0.15));
      l.mat.emissiveIntensity = Math.sin(Math.PI * open) * 0.6;
    });
    fly.update(t);
    renderer.render(scene, camera);

    s.clearRect(0, 0, w, h);
    s.textAlign = "center"; s.textBaseline = "middle";
    s.shadowColor = "#ffd36b"; s.shadowBlur = 12; s.fillStyle = "#fff3c4";
    lilies.forEach((l, i) => {
      if (t < 8.5 + i * 0.4) return;
      l.lily.getWorldPosition(pos);
      if (pos.z < 0) return;
      pos.project(camera);
      const x = ((pos.x + 1) / 2) * w, y = ((1 - pos.y) / 2) * h;
      for (let k = 0; k < 4; k++) {
        const life = (t * 0.5 + k / 4 + i * 0.13) % 1, angle = k * 2.4 + i + t * 0.4;
        const glow = Math.sin(Math.PI * life);
        s.globalAlpha = glow;
        s.font = `${7 + glow * 13}px sans-serif`;
        s.fillText("✦", x + Math.cos(angle) * 30, y + Math.sin(angle) * 22 - life * 24);
      }
    });
    s.globalAlpha = 1;
  });

  return () => {
    renderer.setAnimationLoop(null);
    removeEventListener("resize", resize);
    renderer.dispose();
    renderer.forceContextLoss();
    host.replaceChildren();
  };
}

export default function Bouquet() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => start(host.current!), []);
  return <div ref={host} style={{ position: "absolute", inset: 0, zIndex: 5, background: "#030304", touchAction: "none" }} />;
}
