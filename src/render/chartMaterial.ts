import * as THREE from 'three';

/**
 * The sheet itself: parchment whose watercolour floods in wherever `uReveal`
 * says the player remembers it. Built on MeshStandardMaterial so the lantern
 * and the props' shadows fall on it like on real paper.
 */
export type ChartUniforms = {
  uTime: { value: number };
  uSize: { value: THREE.Vector2 };
  uReveal: { value: THREE.Texture };
  uWash: { value: THREE.Texture };
  uPaper: { value: THREE.Texture };
  uDeep: { value: THREE.Color };
  uWater: { value: number };
};

/** Tiling noise baked once: red is one octave, green is four. Far cheaper than computing it per pixel. */
let noiseTex: THREE.DataTexture | null = null;
function noise(): THREE.DataTexture {
  if (noiseTex) return noiseTex;
  const N = 256, PERIOD = 32;
  const lattice = (period: number, seed: number) => {
    const v = Float32Array.from({ length: period * period }, (_, i) => { const s = Math.sin((i + 1) * 127.1 + seed * 311.7) * 43758.5453; return s - Math.floor(s); });
    return (x: number, y: number) => {
      const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
      const u = fx * fx * (3 - 2 * fx), w = fy * fy * (3 - 2 * fy);
      const at = (i: number, j: number) => v[((j + period) % period) * period + ((i + period) % period)];
      return (at(xi, yi) * (1 - u) + at(xi + 1, yi) * u) * (1 - w) + (at(xi, yi + 1) * (1 - u) + at(xi + 1, yi + 1) * u) * w;
    };
  };
  const octaves = [0, 1, 2, 3].map((k) => lattice(PERIOD << Math.min(k, 2), k));
  const data = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const px = (x / N) * PERIOD, py = (y / N) * PERIOD;
      const one = octaves[0](px, py);
      const four = one * 0.5 + octaves[1](px * 2, py * 2) * 0.25 + octaves[2](px * 4, py * 4) * 0.125 + octaves[3](px * 4 + 0.5, py * 4 + 0.5) * 0.0625;
      data.set([one * 255, four * 255, 0, 255], (y * N + x) * 4);
    }
  noiseTex = new THREE.DataTexture(data, N, N);
  noiseTex.wrapS = noiseTex.wrapT = THREE.RepeatWrapping;
  noiseTex.magFilter = THREE.LinearFilter;
  noiseTex.minFilter = THREE.LinearMipmapLinearFilter;
  noiseTex.generateMipmaps = true;
  noiseTex.needsUpdate = true;
  return noiseTex;
}

const NOISE = /* glsl */ `
uniform sampler2D uNoise;
float vnoise(vec2 p){ return texture2D(uNoise, p/32.).r; }
float fbm(vec2 p){ return texture2D(uNoise, p/32.).g; }
`;

export function chartMaterial(u: ChartUniforms): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.95, transparent: true });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u, { uNoise: { value: noise() } });
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 cell; varying vec2 vCell;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCell = cell;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
varying vec2 vCell; uniform float uTime; uniform vec2 uSize; uniform sampler2D uReveal, uWash, uPaper; uniform vec3 uDeep; uniform float uWater;
${NOISE}`)
      .replace('#include <map_fragment>', `
vec2 p = vCell;
float grain = fbm(p*3.1);
vec2 wob = vec2(vnoise(p*1.9), vnoise(p*1.9+31.))-.5;
vec2 q = (p + wob*.5)/uSize;
vec2 inside = step(vec2(0.), p)*step(p, uSize);
float on = inside.x*inside.y;
vec2 lim = smoothstep(vec2(-.12),vec2(.1), p + (grain-.5)*.3)*smoothstep(vec2(-.12),vec2(.1), uSize-p+(grain-.5)*.3);
float r = texture2D(uReveal, clamp(q,0.,1.)).r;
float ink = smoothstep(.3,.66, r + (grain-.5)*.5)*lim.x*lim.y;
vec3 paper = pow(texture2D(uPaper, p*.11+.2).rgb, vec3(1.5))*1.02;
vec3 wash = texture2D(uWash, clamp(q,0.,1.)).rgb;
float pool = fbm(p*.9+7.);
vec3 water = mix(wash, uDeep, smoothstep(.35,.75,pool)*.65);
// Drawn wave marks that drift, the way a cartographer hatches open sea.
float line = sin((p.y + .22*sin(p.x*2.3+uTime*.5) + pool*.8)*13. - uTime*.7);
float crest = smoothstep(.86,.99,line)*smoothstep(.45,.6,vnoise(p*vec2(1.6,4.)+uTime*.12));
water = mix(water, vec3(.93,.96,.92), crest*.5*uWater);
water *= .84 + .32*grain;
vec3 col = mix(paper, water*(.6+.4*paper), ink*.94);
col *= 1. - .38*ink*(1.-ink)*3.;                       // pigment gathers at the edge of a wash
vec2 gl = abs(fract(p)-.5); float cellEdge = max(gl.x,gl.y);
float dash = step(.5, fract((p.x+p.y)*4.));
float grid = smoothstep(.478,.492,cellEdge)*on;
col = mix(col, mix(vec3(.30,.19,.10), vec3(.95,.93,.85), ink*.55), grid*(.2+.26*dash));
// A ruled double border, as on the old charts.
vec2 o = max(-p, p-uSize); float d = max(o.x,o.y);
float frame = smoothstep(.02,.0,abs(d-.16)-.014)+smoothstep(.02,.0,abs(d-.27)-.032)*step(.5,fract((abs(o.x-d)<.001?p.y:p.x)*2.));
col = mix(col, vec3(.28,.15,.08), clamp(frame,0.,1.)*.8*step(0.,d));
float tear = smoothstep(.62,.56, d + (fbm(p*2.6)-.5)*.3);
col *= mix(.55,1.,smoothstep(.62,.36,d+(grain-.5)*.2));  // scorched rim
diffuseColor = vec4(col, tear);
`);
  };
  return m;
}

/** Low cloud lying over everything not yet remembered. */
export function fogMaterial(u: ChartUniforms, color: THREE.Color): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uTime: u.uTime, uSize: u.uSize, uReveal: u.uReveal, uColor: { value: color }, uNoise: { value: noise() } },
    vertexShader: 'attribute vec2 cell; varying vec2 vCell; void main(){ vCell=cell; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 vCell; uniform float uTime; uniform vec2 uSize; uniform sampler2D uReveal; uniform vec3 uColor;
${NOISE}
void main(){ vec2 p=vCell; vec2 q=p/uSize;
 float r=texture2D(uReveal,clamp(q,0.,1.)).r;
 float c=fbm(p*.8+vec2(uTime*.06,uTime*.03)); c=c*.6+.55*fbm(p*1.9-vec2(uTime*.05,0.)+c);
 vec2 e=smoothstep(vec2(-.3),vec2(.35),p)*smoothstep(vec2(-.3),vec2(.35),uSize-p);
 float a=(1.-smoothstep(.12,.8,r))*smoothstep(.18,.85,c)*e.x*e.y;
 gl_FragColor=vec4(uColor*(.86+.28*c),a*.72); }`,
  });
}
