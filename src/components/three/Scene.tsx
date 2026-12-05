"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { story, track, phase, CUP_Y } from "@/lib/timeline";
import Bean from "./Bean";
import Cup from "./Cup";
import Liquid from "./Liquid";
import Studio from "./Studio";
import { radialTexture } from "./textures";

function Camera() {
  const key = useRef<THREE.DirectionalLight>(null);
  const rim = useRef<THREE.DirectionalLight>(null);
  const look = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera, size, pointer }) => {
    const p = story.progress;
    const aspect = size.width / size.height;
    const wide = aspect > 1;
    const pull = wide ? 1 : Math.min(1.75, 0.5 + 0.62 / aspect);
    const y = track(p, [[0.24, 0], [0.34, -1.25], [0.45, -3.6], [0.58, CUP_Y + 0.75]]);
    const dist = track(p, [[0, 7.4], [0.1, 5.3], [0.19, 4.6], [0.28, 5], [0.36, 4.1], [0.47, 4.4], [0.58, 6.9], [0.69, 6], [0.8, 6.3], [0.93, 8.6]]) * pull;
    const lift = track(p, [[0.46, 0], [0.58, 2.7], [0.69, 3.35], [0.8, 3.0], [0.93, 2.7]]) * pull;
    const orbit = track(p, [[0.28, 0], [0.4, 0.42], [0.52, -0.2], [0.65, 0.1], [0.82, 0]]) * (wide ? 1 : 0.4);
    const reveal = phase(p, 0.82, 0.94);
    const px = wide ? pointer.x * 0.12 : 0;
    camera.position.set(Math.sin(orbit) * dist + px, y + lift + (wide ? pointer.y * 0.06 : 0), Math.cos(orbit) * dist);
    // hold the subject slightly above centre in the opening so the headline can sit below it
    const drop = track(p, [[0, wide ? -0.32 : -0.45], [0.18, -0.12], [0.3, -0.35], [0.45, 0], [0.58, 0.5], [0.77, 0.45], [0.86, 0]]);
    look.set(0, y + drop + reveal * (wide ? 0.55 : 1.25), 0);
    camera.lookAt(look);
    key.current!.intensity = track(p, [[0, 0.7], [0.14, 3.1], [0.8, 2.6], [0.95, 2]]);
    rim.current!.intensity = track(p, [[0, 4.5], [0.2, 3], [0.85, 1.2]]);
    key.current!.position.set(track(p, [[0, -6], [0.18, -2.5]]), y + 3, 4);
    key.current!.target.position.set(0, y, 0); key.current!.target.updateMatrixWorld();
    rim.current!.position.set(4, y + 1.5, -3);
    rim.current!.target.position.set(0, y, 0); rim.current!.target.updateMatrixWorld();
  });
  return (
    <>
      <ambientLight intensity={0.18} color="#ffdcb8" />
      <directionalLight ref={key} color="#ffe8cf" />
      <directionalLight ref={rim} color="#e8954f" />
    </>
  );
}

/** Out-of-focus motes behind the subject for a shallow depth-of-field impression. */
function Bokeh({ count }: { count: number }) {
  const mat = useRef<THREE.PointsMaterial>(null);
  const [geo, map] = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const r = (i: number, k: number) => { const s = Math.sin(i * k) * 43758.5453; return s - Math.floor(s); };
    const a = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) a.set([(r(i, 12.9) - 0.5) * 14, 3 - r(i, 78.2) * 13, -3 - r(i, 39.4) * 5], i * 3);
    g.setAttribute("position", new THREE.BufferAttribute(a, 3));
    return [g, radialTexture("rgba(232,170,100,0.8)", "rgba(232,170,100,0)")];
  }, [count]);
  useEffect(() => () => { geo.dispose(); map.dispose(); }, [geo, map]);
  useFrame(() => { mat.current!.opacity = 0.3 * (1 - phase(story.progress, 0.8, 0.9)); });
  return (
    <points geometry={geo}>
      <pointsMaterial ref={mat} map={map} size={0.3} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

function Ready({ onReady, fixed }: { onReady?: () => void; fixed?: number }) {
  const frames = useRef(0);
  const invalidate = useThree((s) => s.invalidate);
  useFrame(() => {
    if (frames.current < 3) { frames.current++; invalidate(); if (frames.current === 3) onReady?.(); }
  });
  useEffect(() => { invalidate(); }, [fixed, invalidate]);
  return null;
}

/** Pins the shared progress for this canvas just before it draws, so several stills can coexist. */
function Freeze({ at }: { at: number }) {
  useFrame(() => { story.progress = at; }, -1);
  return null;
}

/** `still` renders a single frozen moment of the story (reduced-motion experience). */
export default function Scene({ lite, active = true, still, onReady, onLost }: {
  lite: boolean; active?: boolean; still?: number; onReady?: () => void; onLost?: () => void;
}) {
  return (
    <Canvas
      aria-hidden
      dpr={lite ? [1, 1.5] : [1, 1.8]}
      frameloop={still !== undefined ? "demand" : active ? "always" : "never"}
      camera={{ fov: 34, position: [0, 0, 7.4], near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        gl.domElement.addEventListener("webglcontextlost", () => onLost?.(), { once: true });
      }}
    >
      {still !== undefined && <Freeze at={still} />}
      <Studio />
      <Camera />
      <Bokeh count={lite ? 30 : 70} />
      <Bean lite={lite} />
      <Liquid lite={lite} />
      <Cup lite={lite} />
      <Ready onReady={onReady} fixed={still} />
    </Canvas>
  );
}
