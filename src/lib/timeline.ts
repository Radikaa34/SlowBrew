/** Shared scroll state. Written by ScrollTrigger, read inside the render loop (no React re-renders). */
export const story = { progress: 0 };

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Smoothstepped progress of p through the window [a, b]. */
export const phase = (p: number, a: number, b: number) => {
  const t = clamp((p - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** Eased interpolation through [progress, value] keyframes. */
export function track(p: number, keys: readonly (readonly [number, number])[]) {
  if (p <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (p <= keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], phase(p, keys[i - 1][0], keys[i][0]));
  }
  return keys[keys.length - 1][1];
}
export const CUP_Y = -7.4;
