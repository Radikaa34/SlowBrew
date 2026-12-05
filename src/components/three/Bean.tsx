"use client";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { story, phase, track } from "@/lib/timeline";
import { beanCore, beanShell } from "./beanGeometry";
import { grainTexture, radialTexture } from "./textures";

export default function Bean({ lite }: { lite: boolean }) {
  const group = useRef<THREE.Group>(null);
  const halves = [useRef<THREE.Group>(null), useRef<THREE.Group>(null)];
  const glow = useRef<THREE.Sprite>(null);
  const assets = useMemo(() => {
    const detail = lite ? 96 : 180;
    const grain = grainTexture(lite ? 256 : 512);
    const shell = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.47, bumpMap: grain, bumpScale: 1.6, roughnessMap: grain, clearcoat: 0.35, clearcoatRoughness: 0.32 });
    shell.roughness = 0.82;
    const core = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.6, bumpMap: grain, bumpScale: 2.4, clearcoat: 0.45, clearcoatRoughness: 0.25, side: THREE.DoubleSide });
    return {
      grain, shell, core,
      glowMap: radialTexture("rgba(255,170,80,0.9)", "rgba(180,80,20,0)"),
      geo: ([-1, 1] as const).map((s) => ({ shell: beanShell(s, detail), core: beanCore(s, detail) })),
    };
  }, [lite]);

  useEffect(() => () => {
    assets.grain.dispose(); assets.glowMap.dispose(); assets.shell.dispose(); assets.core.dispose();
    assets.geo.forEach((g) => { g.shell.dispose(); g.core.dispose(); });
  }, [assets]);

  useFrame(({ clock }) => {
    const p = story.progress, t = clock.elapsedTime, g = group.current!;
    g.visible = p < 0.62;
    if (!g.visible) return;
    const open = phase(p, 0.19, 0.31);
    // idle drift fades out as the bean settles square to camera to open
    const settle = phase(p, 0.1, 0.2);
    const spin = track(p, [[0, -0.55], [0.07, 0.35], [0.2, Math.PI * 2]]);
    g.rotation.set(0.12 * (1 - settle) + Math.sin(t * 0.5) * 0.04, spin + Math.sin(t * 0.32) * 0.22 * (1 - settle), track(p, [[0, -0.42], [0.2, -0.06], [0.45, 0.1]]));
    g.position.y = Math.sin(t * 0.7) * 0.045 * (1 - open) + track(p, [[0.28, 0], [0.4, 0.15]]);
    halves.forEach((h, i) => {
      const s = i === 0 ? -1 : 1;
      h.current!.position.set(s * open * 0.5, 0, 0);
      h.current!.rotation.set(0, -s * open * 0.92, -s * open * 0.2);
    });
    const gl = glow.current!;
    (gl.material as THREE.SpriteMaterial).opacity = open * (1 - phase(p, 0.42, 0.55)) * 0.55;
    gl.scale.setScalar(0.6 + open * 1.5);
  });

  return (
    <group ref={group}>
      {assets.geo.map((g, i) => (
        <group key={i} ref={halves[i]}>
          <mesh geometry={g.shell} material={assets.shell} />
          <mesh geometry={g.core} material={assets.core} />
        </group>
      ))}
      <sprite ref={glow} position={[0, -0.15, -0.35]}>
        <spriteMaterial map={assets.glowMap} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0} />
      </sprite>
    </group>
  );
}
