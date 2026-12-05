import * as THREE from "three";
import { fbm, noise3 } from "@/lib/noise";

function canvasTexture(size: number, paint: (u: number, v: number) => [number, number, number, number], srgb = false) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  const img = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) img.data.set(paint(x / size, y / size), (y * size + x) * 4);
  ctx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function grainTexture(size: number) {
  const t = canvasTexture(size, (u, v) => {
    const g = fbm(u * 38, v * 38, 0.5) * 255 + (noise3(u * 120, v * 120, 3) - 0.5) * 70;
    return [g, g, g, 255];
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/** Soft radial sprite used for contact shadows and out-of-focus light. */
export function radialTexture(inner: string, outer: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, inner); g.addColorStop(1, outer);
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Speckled stoneware glaze. Speckles are painted narrow in u so they stay round once wrapped. */
export function glazeTexture(size: number) {
  const t = canvasTexture(size, (u, v) => {
    const a = u * Math.PI * 2;
    const m = (fbm(Math.cos(a) * 3, v * 5, Math.sin(a) * 3) - 0.5) * 16;
    return [238 + m, 227 + m, 210 + m, 255];
  }, true);
  const ctx = (t.image as HTMLCanvasElement).getContext("2d")!;
  const r = (i: number, k: number) => { const s = Math.sin(i * k) * 43758.5453; return s - Math.floor(s); };
  for (let i = 0; i < 1400; i++) {
    const s = (0.4 + Math.pow(r(i, 3.3), 3) * 1.7) * (size / 1024);
    ctx.fillStyle = `rgba(92,62,40,${0.4 + r(i, 5.7) * 0.5})`;
    ctx.beginPath();
    ctx.ellipse(r(i, 12.9) * size, r(i, 78.2) * size, s * 0.6, s * 1.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  t.wrapS = THREE.RepeatWrapping;
  return t;
}
