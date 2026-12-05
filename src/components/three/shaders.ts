import * as THREE from "three";

const NOISE = /* glsl */ `
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+1.),f.x), f.y); }
float fbm(vec2 p){ float s=0., a=.5; for(int i=0;i<5;i++){ s+=a*n(p); p=p*2.03+7.1; a*=.5; } return s; }
`;

export function crema() {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uCrema: { value: 0 }, uRipple: { value: 0 } },
    vertexShader: /* glsl */ `
      uniform float uTime, uRipple; varying vec2 vP; varying float vSlope;
      void main(){
        vP = position.xy; float r = length(vP);
        float env = exp(-r*2.2) * (1. - smoothstep(.82, 1., r));
        float w = sin(r*34. - uTime*11.);
        vSlope = cos(r*34. - uTime*11.) * env * uRipple;
        vec3 q = position; q.z += w*env*uRipple*.028 + exp(-r*r*90.)*uRipple*.05;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(q,1.);
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uCrema; varying vec2 vP; varying float vSlope;
      ${NOISE}
      void main(){
        float r = length(vP), t = uTime*.045;
        float a = atan(vP.y, vP.x) + t + (1.-r)*2.6;
        vec2 s = vec2(cos(a), sin(a))*r;
        vec2 warp = vec2(fbm(s*3.+t), fbm(s*3.+5.2-t));
        float marble = fbm(s*4.2 + warp*3.2);
        float tiger = smoothstep(.55,.75, fbm(s*11. + warp*4.));
        vec3 black = vec3(.045,.016,.006);
        vec3 foam = mix(vec3(.24,.085,.02), vec3(.62,.33,.11), smoothstep(.3,.72,marble));
        foam = mix(foam, vec3(.2,.065,.015), tiger*.65);
        foam = mix(foam, vec3(.76,.52,.27), smoothstep(.8,.97,r)*.65);
        float bubbles = smoothstep(.83,.95, n(vP*55.)) * smoothstep(.35,.95,r);
        foam += bubbles*.14;
        float cover = smoothstep(0.,.35, uCrema*1.5 - (1.-r)*.6 - fbm(s*5.)*.55);
        vec3 col = mix(black, foam, cover);
        // softbox reflection on the surface
        float gloss = exp(-pow(length((vP-vec2(-.35,.4))*vec2(1.5,3.2)),2.)*4.);
        col += vec3(1.,.82,.6)*gloss*(.32 - .24*cover);
        col += vec3(.65,.34,.12)*max(vSlope,0.)*.8;
        col *= 1. - smoothstep(.975,1.,r)*.45;
        gl_FragColor = vec4(col,1.);
        #include <colorspace_fragment>
      }`,
  });
}

export function steam() {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { uTime: { value: 0 }, uAmount: { value: 0 }, uTone: { value: 0 } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uAmount, uTone; varying vec2 vUv;
      ${NOISE}
      void main(){
        float t = uTime*.22;
        vec2 u = vUv;
        u.x += (fbm(vec2(u.y*2.4 - t, t*.4))-.5)*.55*u.y;
        float wisps = fbm(vec2(u.x*5., u.y*2.6 - t*1.6) + fbm(u*3.-t)*1.4);
        float body = exp(-pow((u.x-.5)/(.12+u.y*.2),2.));
        float fade = smoothstep(0.,.18,vUv.y) * (1.-smoothstep(.45,1.,vUv.y)) * smoothstep(0.,.15,vUv.x) * smoothstep(0.,.15,1.-vUv.x);
        float alpha = smoothstep(.42,.78,wisps)*body*fade*uAmount*.62;
        gl_FragColor = vec4(mix(vec3(1.,.93,.84), vec3(.55,.42,.33), uTone), alpha);
        #include <colorspace_fragment>
      }`,
  });
}
