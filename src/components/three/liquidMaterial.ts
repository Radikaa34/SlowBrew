import * as THREE from "three";

/** Glossy espresso with a caramel glow along thin, grazing edges. */
export function liquidMaterial() {
  const m = new THREE.MeshPhysicalMaterial({ color: "#2b1005", roughness: 0.06, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.5 });
  m.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `float rim = pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 2.2);
       outgoingLight += vec3(0.62, 0.23, 0.035) * rim * 0.75 + vec3(0.035, 0.01, 0.001);
       #include <opaque_fragment>`);
  };
  return m;
}
