import * as THREE from "three";
import { fbm, noise3 } from "@/lib/noise";

const A = 0.82, H = 1.12, DEPTH = 0.56;
const crease = (v: number) => 0.085 * Math.sin(v * 2.7) * (1 - v * v * 0.5);
const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

function surface(side: 1 | -1, v: number, phi: number) {
  const ring = Math.pow(Math.max(0, 1 - v * v), 0.52);
  const cx = Math.cos(phi), sz = Math.sin(phi);
  let x = side * A * ring * Math.pow(Math.abs(cx), 0.86);
  const y = H * v;
  const front = sz > 0;
  let z = DEPTH * ring * sz * (front ? 0.66 : 1.08);
  const frontness = smooth(0, 0.55, sz);
  const dist = Math.abs(x);
  // the centre furrow with its two gently swollen lips
  const furrow = Math.exp(-Math.pow(dist / 0.062, 2)) * frontness * (1 - Math.pow(Math.abs(v), 5));
  z -= furrow * 0.2;
  z += Math.exp(-Math.pow((dist - 0.15) / 0.09, 2)) * frontness * ring * 0.035;
  x += crease(v) * frontness * Math.exp(-Math.pow(dist / 0.42, 2));
  return { x, y, z, furrow };
}

function build(cols: number, rows: number, fn: (i: number, j: number) => { p: THREE.Vector3; c: THREE.Color; uv: [number, number] }, flip: boolean) {
  const pos: number[] = [], col: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) {
    const s = fn(i / cols, j / rows);
    pos.push(s.p.x, s.p.y, s.p.z); col.push(s.c.r, s.c.g, s.c.b); uv.push(...s.uv);
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const a = j * (cols + 1) + i, b = a + 1, c = a + cols + 1, d = c + 1;
    if (flip) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** One half of a roasted coffee bean, split along the S-shaped furrow. */
export function beanShell(side: 1 | -1, detail: number) {
  const dark = new THREE.Color("#1c0a04"), mid = new THREE.Color("#54290f"), warm = new THREE.Color("#8a4b20"), chaff = new THREE.Color("#b98a55");
  return build(detail, Math.round(detail * 1.25), (i, j) => {
    const v = -Math.cos(j * Math.PI);
    const phi = -Math.PI / 2 + i * Math.PI;
    const s = surface(side, v, phi);
    const p = new THREE.Vector3(s.x, s.y, s.z);
    const n = new THREE.Vector3(s.x / (A * A), s.y / (H * H), s.z / (DEPTH * DEPTH)).normalize();
    const seam = smooth(0, 0.16, Math.abs(Math.cos(phi)));
    const bumps = (fbm(s.x * 3.1, s.y * 3.1, s.z * 3.1) - 0.47) * 0.05 + (noise3(s.x * 22, s.y * 15, s.z * 22) - 0.5) * 0.008;
    const wrinkle = Math.pow(1 - Math.abs(noise3(s.x * 7, s.y * 3.4, s.z * 7) * 2 - 1), 6) * 0.012;
    p.addScaledVector(n, (bumps - wrinkle) * seam);
    const c = dark.clone().lerp(mid, smooth(0.3, 0.68, fbm(s.x * 2.4 + 9, s.y * 2.4, s.z * 2.4)));
    c.lerp(warm, smooth(0.52, 0.75, fbm(s.x * 5.5, s.y * 5.5 + 4, s.z * 5.5)) * 0.7);
    c.multiplyScalar(0.82 + noise3(s.x * 30, s.y * 30, s.z * 30) * 0.36 - wrinkle * 18);
    c.lerp(chaff, s.furrow * smooth(0.42, 0.7, fbm(s.x * 20, s.y * 11, 2)) * 0.75);
    c.multiplyScalar(1 - s.furrow * 0.4);
    return { p, c, uv: [i * 2, j * 2.5] };
  }, side === -1);
}

/** The freshly cut inner face of a half: folded endosperm layers around an oily heart. */
export function beanCore(side: 1 | -1, detail: number) {
  const deep = new THREE.Color("#2a1006"), tan = new THREE.Color("#9a5a27"), honey = new THREE.Color("#d39a58");
  return build(Math.round(detail * 0.8), Math.round(detail * 1.25), (i, j) => {
    const v = -Math.cos(j * Math.PI);
    const back = surface(side, v, -Math.PI / 2), front = surface(side, v, Math.PI / 2);
    const z = back.z + (front.z - back.z) * i;
    const x = crease(v) * smooth(0, 1, i);
    const y = H * v;
    const u = i * 2 - 1;
    const ring = Math.hypot(u * 0.9, v * 1.05);
    const fold = ring * 6.2 + Math.atan2(v, u) * 0.8 + fbm(y * 3, z * 6, 1) * 2.4;
    const layer = Math.pow(0.5 + 0.5 * Math.sin(fold * 2.3), 3);
    const c = tan.clone().lerp(honey, layer * 0.8).lerp(deep, smooth(0.78, 1, Math.max(Math.abs(u), Math.abs(v))));
    c.lerp(deep, Math.pow(0.5 + 0.5 * Math.cos(fold * 2.3), 8) * 0.8);
    c.multiplyScalar(0.8 + noise3(y * 28, z * 28, side * 3) * 0.4);
    const rim = Math.sin(i * Math.PI) * Math.sin(j * Math.PI);
    const relief = (layer * 0.025 + (fbm(y * 8, z * 8, 5) - 0.5) * 0.07) * Math.min(1, rim * 3);
    return { p: new THREE.Vector3(x - side * relief + side * 0.001, y, z), c, uv: [i * 2, j * 2.5] };
  }, side === 1);
}
