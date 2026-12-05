"use client";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { story, phase, track, lerp, clamp, CUP_Y } from "@/lib/timeline";
import { liquidLevel } from "./Cup";
import { liquidMaterial } from "./liquidMaterial";

const TOP = -0.3;
const frac = (x: number) => x - Math.floor(x);

export default function Liquid({ lite }: { lite: boolean }) {
  const rows = lite ? 100 : 200, cols = lite ? 18 : 32;
  const COUNT = lite ? 34 : 70;
  const stream = useRef<THREE.Mesh>(null);
  const drops = useRef<THREE.InstancedMesh>(null);
  const assets = useMemo(() => {
    const geo = new THREE.CylinderGeometry(1, 1, 1, cols, rows, true);
    const drop = new THREE.SphereGeometry(1, lite ? 14 : 24, lite ? 10 : 18);
    return { geo, drop, mat: liquidMaterial() };
  }, [rows, cols, lite]);
  useEffect(() => () => { assets.geo.dispose(); assets.drop.dispose(); assets.mat.dispose(); }, [assets]);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(({ clock }) => {
    const p = story.progress, t = clock.elapsedTime;
    const surface = CUP_Y + liquidLevel(p) + cupRise(p);
    // the leading edge falls from the bean to the cup; the tail lets go once the cup is full
    const head = Math.max(surface - 0.04, track(p, [[0.235, TOP], [0.34, -2.1], [0.45, -4.3], [0.57, CUP_Y - 0.9]]));
    const tail = lerp(TOP, surface - 0.04, phase(p, 0.755, 0.81));
    const length = tail - head;
    const s = stream.current!;
    s.visible = p > 0.236 && length > 0.05;
    const born = phase(p, 0.235, 0.29);
    if (s.visible) {
      const pos = assets.geo.attributes.position as THREE.BufferAttribute;
      for (let j = 0; j <= rows; j++) {
        const k = j / rows; // 0 = tail (top), 1 = head
        const y = tail - length * k;
        const fromBean = TOP - y;
        let r = lerp(0.11, 0.06, clamp(fromBean / 2.6));
        r *= 1 + 0.2 * Math.sin(y * 7.5 + t * 7) * Math.sin(y * 2.9 + t * 3.1) + 0.07 * Math.sin(y * 19 + t * 11);
        r *= Math.min(1, Math.sqrt(k * length / 0.5) + 0.04); // necks out of the bean
        const landed = head <= surface;
        if (!landed) {
          // rounded, bulbous leading drop
          const d = (1 - k) * length, R = 0.11;
          if (d < R * 2) {
            const ball = R * Math.sqrt(Math.max(0, 1 - Math.pow((d - R) / R, 2)));
            r = d < R ? ball : Math.max(r, ball);
          }
        }
        r *= born;
        const sway = Math.min(1, fromBean / 0.8) * (1 - phase(-y, 5.2, 7)) ;
        const cx = (Math.sin(y * 2.1 + t * 1.5) * 0.07 + Math.sin(y * 0.9 - t * 0.7) * 0.06) * sway;
        const cz = 0.05 + Math.cos(y * 1.7 + t * 1.2) * 0.05 * sway;
        for (let i = 0; i <= cols; i++) {
          const a = (i / cols) * Math.PI * 2;
          const w = 1 + 0.16 * Math.sin(a * 2 + y * 6 + t * 4) * sway;
          pos.setXYZ(j * (cols + 1) + i, cx + Math.sin(a) * r * w, y, cz + Math.cos(a) * r / w);
        }
      }
      pos.needsUpdate = true;
      assets.geo.computeVertexNormals();
    }

    const d = drops.current!;
    const flow = phase(p, 0.25, 0.34) * (1 - phase(p, 0.76, 0.82));
    for (let i = 0; i < COUNT; i++) {
      const a = frac(Math.sin(i * 91.7) * 4375.5), b = frac(Math.sin(i * 47.3) * 9631.1), c = frac(Math.sin(i * 12.9) * 2531.7);
      let x: number, y: number, z: number, size: number, stretch = 1.2;
      if (i < 12) {
        // droplets breaking away beside the stream and falling in slow motion
        const f = frac(a + p * (5 + b * 3) + t * 0.09);
        y = lerp(-0.45, Math.max(surface, head - 0.3), f);
        x = (b - 0.5) * 0.75 * (1 - phase(f, 0.75, 1) * 0.8);
        z = (c - 0.3) * 0.5;
        size = (0.025 + c * 0.04) * (y > head - 0.5 ? 1 : 0) * Math.min(1, f * 8);
        stretch = 1.15 + f * 0.7;
      } else {
        // suspended macro droplets, parallaxing past the lens
        const side = i % 2 ? 1 : -1;
        x = side * (0.55 + a * 2.6);
        y = -0.8 - b * 4.8 + (p - 0.4) * (1 + c * 3) + Math.sin(t * 0.4 + i) * 0.06;
        z = -2.4 + c * 3.4;
        size = (0.012 + Math.pow(a * c, 1.4) * 0.11) * phase(p, 0.28, 0.38) * (1 - phase(p, 0.52, 0.6));
      }
      const on = i < 12 ? flow : 1;
      dummy.position.set(x, y, z);
      dummy.scale.set(size * on, size * stretch * on, size * on);
      dummy.updateMatrix();
      d.setMatrixAt(i, dummy.matrix);
    }
    d.instanceMatrix.needsUpdate = true;
    d.visible = p > 0.25 && p < 0.83;
  });

  return (
    <>
      <mesh ref={stream} geometry={assets.geo} material={assets.mat} frustumCulled={false} visible={false} />
      <instancedMesh ref={drops} args={[assets.drop, assets.mat, COUNT]} frustumCulled={false} visible={false} />
    </>
  );
}

export const cupRise = (p: number) => (1 - phase(p, 0.45, 0.57)) * -3.2;
