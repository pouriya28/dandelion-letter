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
