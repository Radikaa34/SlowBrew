"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { story, phase, lerp, CUP_Y } from "@/lib/timeline";
import { glazeTexture, radialTexture } from "./textures";
import { crema, steam } from "./shaders";
import { liquidMaterial } from "./liquidMaterial";
import { cupRise } from "./Liquid";

const V = (x: number, y: number) => new THREE.Vector2(x, y);
// inner wall radius by height, used to size the rising coffee surface
const INNER: [number, number][] = [[0.16, 0.62], [0.24, 0.78], [0.45, 0.93], [0.75, 1.04], [1.1, 1.11], [1.45, 1.15]];
const innerRadius = (y: number) => {
  for (let i = 1; i < INNER.length; i++) if (y <= INNER[i][0]) {
    const [a, b] = [INNER[i - 1], INNER[i]];
    return lerp(a[1], b[1], Math.max(0, (y - a[0]) / (b[0] - a[0])));
  }
  return INNER[INNER.length - 1][1];
};
export const liquidLevel = (p: number) => lerp(0.17, 1.3, phase(p, 0.57, 0.775));

export default function Cup({ lite }: { lite: boolean }) {
  const root = useRef<THREE.Group>(null);
  const coffee = useRef<THREE.Mesh>(null);
  const splash = useRef<THREE.InstancedMesh>(null);
  const plumes = useRef<THREE.Group>(null);
  const shadow = useRef<THREE.Mesh>(null);
  const aspect = useThree((s) => s.size.width / s.size.height);

  const a = useMemo(() => {
    const seg = lite ? 64 : 128;
    const smooth = (pts: THREE.Vector2[]) => new THREE.SplineCurve(pts).getPoints(90);
    const body = new THREE.LatheGeometry(smooth([
      V(0.001, 0.07), V(0.56, 0.07), V(0.6, 0.0), V(0.72, 0.0), V(0.77, 0.07), V(0.93, 0.2), V(1.08, 0.46), V(1.18, 0.8), V(1.23, 1.15),
      V(1.25, 1.44), V(1.235, 1.495), V(1.195, 1.51), V(1.16, 1.485), V(1.145, 1.4), V(1.11, 1.1), V(1.04, 0.75), V(0.93, 0.45), V(0.76, 0.23), V(0.55, 0.15), V(0.001, 0.14),
    ]), seg);
    const saucer = new THREE.LatheGeometry(smooth([
      V(0.001, -0.14), V(1.1, -0.14), V(1.22, -0.18), V(1.4, -0.16), V(1.85, 0.0), V(2.0, 0.09), V(1.98, 0.125), V(1.9, 0.12), V(1.45, -0.03), V(1.0, -0.07), V(0.8, -0.04), V(0.76, -0.01), V(0.001, -0.015),
    ]), seg);
    const handle = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
      [1.17, 1.22, 0], [1.55, 1.3, 0], [1.84, 1.08, 0], [1.8, 0.72, 0], [1.48, 0.46, 0], [0.99, 0.34, 0],
    ].map((q) => new THREE.Vector3(...(q as [number, number, number])))), 64, 0.105, 20, false);
    handle.scale(1, 1, 1.35);
    const glaze = glazeTexture(lite ? 512 : 1024);
    const ceramic = new THREE.MeshPhysicalMaterial({ map: glaze, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 0.75, side: THREE.DoubleSide });
    const plain = new THREE.MeshPhysicalMaterial({ color: "#e6d8c2", roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 0.75 });
    const clay = new THREE.MeshStandardMaterial({ color: "#a8794f", roughness: 0.75 });
    const rim = new THREE.TorusGeometry(1.205, 0.014, 12, seg);
    const disc = new THREE.RingGeometry(0.0001, 1, seg, lite ? 30 : 56);
    return {
      body, saucer, handle, glaze, ceramic, plain, clay, rim, disc,
      crema: crema(), steam: steam(), liquid: liquidMaterial(),
      drop: new THREE.SphereGeometry(1, 12, 10),
      shadowMap: radialTexture("rgba(20,8,3,0.65)", "rgba(20,8,3,0)"),
    };
  }, [lite]);

  useEffect(() => () => { Object.values(a).forEach((r) => (r as { dispose(): void }).dispose()); }, [a]);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(({ clock }) => {
    const p = story.progress, t = clock.elapsedTime, g = root.current!;
    g.visible = p > 0.44;
    if (!g.visible) return;
    const reveal = phase(p, 0.82, 0.94);
    const wide = aspect > 1;
    g.position.set(reveal * (wide ? Math.min(2.4, aspect * 1.2) : 0), CUP_Y + cupRise(p) + reveal * (wide ? 0 : -0.55), 0);
    g.rotation.y = lerp(-1.5, -0.32, phase(p, 0.45, 0.62)) + reveal * 0.55;
    g.scale.setScalar(wide ? lerp(1, 0.9, reveal) : lerp(0.82, 0.68, reveal));

    const level = liquidLevel(p);
    coffee.current!.visible = p > 0.567;
    coffee.current!.position.y = level;
    coffee.current!.scale.setScalar(innerRadius(level) - 0.004);
    const pouring = phase(p, 0.565, 0.59) * (1 - phase(p, 0.77, 0.815));
    const u = a.crema.uniforms;
    u.uTime.value = t;
    u.uCrema.value = phase(p, 0.66, 0.8);
    u.uRipple.value = pouring + 0.16 * phase(p, 0.8, 0.84);

    const s = splash.current!;
    s.visible = pouring > 0.01;
    for (let i = 0; i < 22; i++) {
      const f = (t * 0.9 + i * 0.137 + p * 18) % 1;
      const ang = i * 2.4, r = 0.08 + f * (0.18 + (i % 5) * 0.055);
      dummy.position.set(Math.cos(ang) * r, level + Math.sin(f * Math.PI) * (0.14 + (i % 4) * 0.06), Math.sin(ang) * r);
      dummy.scale.setScalar((0.012 + (i % 3) * 0.008) * pouring * (1 - f * 0.5));
      dummy.updateMatrix();
      s.setMatrixAt(i, dummy.matrix);
    }
    s.instanceMatrix.needsUpdate = true;

    const hot = phase(p, 0.73, 0.84);
    plumes.current!.visible = hot > 0.001;
    a.steam.uniforms.uTime.value = t + p * 6;
    a.steam.uniforms.uAmount.value = hot;
    a.steam.uniforms.uTone.value = phase(p, 0.82, 0.92);
    (shadow.current!.material as THREE.MeshBasicMaterial).opacity = lerp(0.9, 0.55, reveal);
  });

  return (
    <group ref={root} visible={false}>
      <mesh ref={shadow} rotation-x={-Math.PI / 2} position-y={-0.19} renderOrder={-1}>
        <planeGeometry args={[6.4, 6.4]} />
        <meshBasicMaterial map={a.shadowMap} transparent depthWrite={false} />
      </mesh>
      <mesh geometry={a.saucer} material={a.ceramic} />
      <mesh geometry={a.body} material={a.ceramic} />
      <mesh geometry={a.handle} material={a.plain} />
      <mesh geometry={a.rim} material={a.clay} position-y={1.495} rotation-x={Math.PI / 2} />
      <mesh ref={coffee} geometry={a.disc} material={a.crema} rotation-x={-Math.PI / 2} />
      <instancedMesh ref={splash} args={[a.drop, a.liquid, 22]} frustumCulled={false} />
      <group ref={plumes}>
        {[[-0.2, 0, 0.1], [0.25, 0.1, -0.25], [0.05, -0.05, 0.3]].map((q, i) => (
          <mesh key={i} position={[q[0], 2.75 + q[1], q[2]]} rotation-y={(i - 1) * 0.5} material={a.steam} renderOrder={2 + i}>
            <planeGeometry args={[1.5, 2.8, 1, 1]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
