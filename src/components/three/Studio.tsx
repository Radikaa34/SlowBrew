"use client";
import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import * as THREE from "three";

/** A photographic softbox environment generated on the GPU, so no HDR download is needed. */
export default function Studio() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const room = new THREE.Scene();
    room.background = new THREE.Color("#120a06");
    const geo = new THREE.PlaneGeometry(1, 1);
    const mats: THREE.Material[] = [];
    const panel = (color: string, power: number, w: number, h: number, pos: [number, number, number]) => {
      const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide });
      mats.push(m);
      const mesh = new THREE.Mesh(geo, m);
      mesh.scale.set(w, h, 1); mesh.position.set(...pos); mesh.lookAt(0, 0, 0);
      room.add(mesh);
    };
    panel("#fff1dd", 5, 3, 5, [-5, 2, 3]);
    panel("#ffb36b", 3.5, 1, 7, [5, 1, -2]);
    panel("#fff8ef", 2.2, 7, 2, [0, 6, 1]);
    panel("#d9a66b", 1.2, 6, 1, [1, -4, 3]);
    panel("#ffffff", 3, 0.35, 6, [3.5, 1, 4]);
    const pm = new THREE.PMREMGenerator(gl);
    const rt = pm.fromScene(room, 0.03);
    scene.environment = rt.texture;
    return () => { scene.environment = null; rt.dispose(); pm.dispose(); geo.dispose(); mats.forEach((m) => m.dispose()); };
  }, [gl, scene]);
  return null;
}
