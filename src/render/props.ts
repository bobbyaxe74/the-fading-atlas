import * as THREE from 'three';
import type { Theme } from '../content/theme';

/** Paper-model props. Everything is built from primitives, so there is nothing to download. */

const cache = new Map<string, THREE.MeshStandardMaterial>();
export function mat(color: string, extra: THREE.MeshStandardMaterialParameters = {}): THREE.MeshStandardMaterial {
  const key = color + JSON.stringify(extra);
  let m = cache.get(key);
  if (!m) cache.set(key, (m = new THREE.MeshStandardMaterial({ color, roughness: 0.85, flatShading: true, ...extra })));
  return m;
}

function mesh(g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
  const o = new THREE.Mesh(g, m);
  o.position.set(x, y, z);
  o.castShadow = true;
  o.receiveShadow = true;
  return o;
}

let glowTex: THREE.CanvasTexture | null = null;
export function glow(color: string, size: number, opacity = 0.8): THREE.Sprite {
  if (!glowTex) {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d')!;
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, 'rgba(255,255,255,1)');
    r.addColorStop(0.25, 'rgba(255,255,255,.45)');
    r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
    glowTex = new THREE.CanvasTexture(c);
  }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending }));
  s.scale.setScalar(size);
  return s;
}

function boulder(r: number, seed: number, squash = 0.8): THREE.BufferGeometry {
  const g = new THREE.IcosahedronGeometry(r, 1);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    // Same offset for coincident corners, so the faces stay joined.
    const k = Math.sin(p.getX(i) * 31.7 + p.getY(i) * 57.3 + p.getZ(i) * 91.1 + seed) * 0.5 + 0.5;
    const f = 0.78 + k * 0.42;
    p.setXYZ(i, p.getX(i) * f, p.getY(i) * f * squash, p.getZ(i) * f);
  }
  g.computeVertexNormals();
  return g;
}

export function flame(scale = 1): THREE.Group {
  const g = new THREE.Group();
  const outer = mesh(new THREE.ConeGeometry(0.13, 0.42, 6), mat('#ff8a2a', { emissive: '#ff5a10', emissiveIntensity: 1.6 }), 0, 0.2);
  const inner = mesh(new THREE.ConeGeometry(0.07, 0.26, 6), mat('#ffe08a', { emissive: '#ffd060', emissiveIntensity: 2 }), 0, 0.15, 0.02);
  outer.castShadow = inner.castShadow = false;
  const halo = glow('#ff9040', 1.5, 0.55);
  halo.position.y = 0.25;
  g.add(outer, inner, halo);
  g.scale.setScalar(scale);
  g.userData.flicker = true;
  return g;
}

export function hazard(theme: Theme, seed: number): THREE.Group {
  const g = new THREE.Group();
  const r = (n: number) => { const v = Math.sin(seed * 12.9898 + n * 78.233) * 43758.5453; return v - Math.floor(v); };
  if (theme.hazard === 'rock') {
    const tones = ['#4a4f55', '#5b5f63', '#3c4248'];
    for (let i = 0; i < 3; i++) {
      const a = r(i) * 6.28, d = i ? 0.24 : 0;
      const b = mesh(boulder(i ? 0.15 + r(i + 5) * 0.07 : 0.29, seed + i, 1.25), mat(tones[i]), Math.cos(a) * d, i ? 0.04 : 0.14, Math.sin(a) * d);
      b.rotation.y = a;
      g.add(b);
    }
    const foam = new THREE.Mesh(new THREE.RingGeometry(0.34, 0.46, 28), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.6, depthWrite: false }));
    foam.rotation.x = -Math.PI / 2;
    foam.position.y = 0.03;
    foam.userData.foam = true;
    g.add(foam);
  } else if (theme.hazard === 'crevasse') {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * 6.28 + r(i), h = 0.35 + r(i + 3) * 0.4;
      const s = mesh(new THREE.ConeGeometry(0.1 + r(i + 7) * 0.05, h, 5), mat(i % 2 ? '#cfe4f4' : '#9fc4e0', { roughness: 0.25 }), Math.cos(a) * 0.24, h / 2, Math.sin(a) * 0.24);
      s.rotation.set((r(i + 1) - 0.5) * 0.5, 0, (r(i + 2) - 0.5) * 0.5);
      g.add(s);
    }
    g.add(disc('#22354c', 0.3));
  } else if (theme.hazard === 'pit') {
    g.add(disc('#120c0a', 0.4));
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.28;
      const b = mesh(new THREE.BoxGeometry(0.17, 0.09 + r(i) * 0.09, 0.12), mat(i % 3 ? '#7c6a5c' : '#9a4a34'), Math.cos(a) * 0.4, 0.05, Math.sin(a) * 0.4);
      b.rotation.set(r(i) * 0.4, -a, r(i + 4) * 0.5);
      g.add(b);
    }
  } else if (theme.hazard === 'camp') {
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * 6.28 + r(1) * 3;
      const roll = mesh(new THREE.CapsuleGeometry(0.085, 0.28, 3, 7), mat(['#7a3b2a', '#4e5a3a', '#6a5a78'][i]), Math.cos(a) * 0.27, 0.09, Math.sin(a) * 0.27);
      roll.rotation.set(Math.PI / 2, 0, -a);
      g.add(roll);
    }
    g.add(mesh(boulder(0.1, seed, 0.6), mat('#3a302a'), 0, 0.03, 0), glowAt('#ff7030', 0.7, 0.35, 0.1));
  } else {
    for (let i = 0; i < 3; i++) {
      const b = mesh(new THREE.BoxGeometry(0.12, 0.12, 0.85), mat('#2a1c16'), 0, 0.1 + i * 0.09, 0);
      b.rotation.set((r(i) - 0.5) * 0.5, r(i) * 3, 0);
      g.add(b);
    }
    const f = flame(0.8);
    f.position.y = 0.2;
    g.add(f);
  }
  return g;
}

function disc(color: string, radius: number): THREE.Mesh {
  const d = new THREE.Mesh(new THREE.CircleGeometry(radius, 20), new THREE.MeshBasicMaterial({ color }));
  d.rotation.x = -Math.PI / 2;
  d.position.y = 0.025;
  return d;
}
function glowAt(color: string, size: number, opacity: number, y: number): THREE.Sprite {
  const s = glow(color, size, opacity);
  s.position.y = y;
  return s;
}

/** Labyrinth walls in the Minoan manner, or charred shelving in the library. */
export function wall(theme: Theme, seed: number): THREE.Group {
  const g = new THREE.Group();
  if (theme.hazard === 'flame') {
    g.add(mesh(new THREE.BoxGeometry(0.86, 1, 0.5), mat('#3f2a20'), 0, 0.5, 0));
    const inks = ['#8a5a34', '#b08a54', '#6a3a2a', '#d0b078'];
    for (let s = 0; s < 3; s++)
      for (let i = 0; i < 6; i++) {
        if ((seed * 7 + s * 5 + i * 3) % 5 === 0) continue;
        g.add(mesh(new THREE.BoxGeometry(0.09, 0.22, 0.08), mat(inks[(seed + i + s) % 4]), -0.32 + i * 0.128, 0.2 + s * 0.3, 0.25));
      }
    return g;
  }
  g.add(mesh(new THREE.BoxGeometry(0.94, 0.58, 0.94), mat('#cdbfa6'), 0, 0.29, 0));
  g.add(mesh(new THREE.BoxGeometry(0.96, 0.12, 0.96), mat(seed % 2 ? '#a5432c' : '#3d6478'), 0, 0.42, 0));
  g.add(mesh(new THREE.BoxGeometry(1, 0.08, 1), mat('#b5a68c'), 0, 0.62, 0));
  if (seed % 4 === 0) {
    g.add(mesh(new THREE.CylinderGeometry(0.17, 0.12, 0.5, 10), mat('#a5432c'), 0, 0.9, 0));
    g.add(mesh(new THREE.CylinderGeometry(0.23, 0.19, 0.1, 10), mat('#2b2320'), 0, 1.18, 0));
  }
  return g;
}

/** Landmarks: always visible, so they are what the player hangs the rest of the memory on. */
export function landmark(theme: Theme, seed: number): THREE.Group {
  const g = new THREE.Group();
  const kind = seed % 3;
  const base = mesh(boulder(0.52, seed, 0.42), mat(theme.land), 0, 0.02, 0);
  g.add(base);
  if (theme.hazard === 'crevasse') {
    const h = 0.9 + (seed % 5) * 0.14;
    g.add(mesh(new THREE.ConeGeometry(0.44, h, 6), mat('#5f6b72'), 0, h / 2, 0), mesh(new THREE.ConeGeometry(0.21, h * 0.46, 6), mat('#f2f6fa'), 0, h * 0.78, 0));
    if (kind === 1) for (let i = 0; i < 3; i++) g.add(tree(0.32 * Math.cos(i * 2.1), 0.32 * Math.sin(i * 2.1), '#3d5a4a', 0.6));
  } else if (theme.hazard === 'camp') {
    const tent = mesh(new THREE.ConeGeometry(0.42, 0.75, 6), mat(['#c9a56a', '#a5432c', '#d8c8a0'][kind]), 0, 0.45, 0);
    g.add(tent, mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.4, 5), mat('#3a2a1c'), 0, 0.95, 0), mesh(new THREE.BoxGeometry(0.2, 0.11, 0.01), mat('#a5432c'), 0.1, 1.08, 0));
  } else if (kind === 0) {
    for (const [x, z, s] of [[-0.14, 0.04, 1], [0.16, -0.1, 0.8]]) {
      g.add(mesh(new THREE.BoxGeometry(0.24 * s, 0.24 * s, 0.24 * s), mat('#efe4cc'), x, 0.3, z), mesh(new THREE.BoxGeometry(0.28 * s, 0.05, 0.28 * s), mat('#b5603c'), x, 0.3 + 0.14 * s, z));
    }
    g.add(tree(0.05, 0.26, '#5a7a3a', 0.55));
  } else {
    const leaf = theme.weather === 'rain' ? '#4a6a50' : theme.weather === 'pollen' ? '#7d9a3a' : '#5f8a4a';
    g.add(tree(-0.12, 0.06, leaf, 1), tree(0.2, -0.08, leaf, 0.75), tree(0.05, 0.27, leaf, 0.6));
  }
  g.rotation.y = seed * 1.7;
  return g;
}

function tree(x: number, z: number, leaf: string, s: number): THREE.Group {
  const t = new THREE.Group();
  t.add(mesh(new THREE.CylinderGeometry(0.03, 0.045, 0.24, 5), mat('#6a4a30'), 0, 0.12, 0), mesh(boulder(0.18, x * 9 + s, 1.25), mat(leaf), 0, 0.36, 0));
  t.position.set(x, 0.18, z);
  t.scale.setScalar(s);
  return t;
}

/** A Bronze Age galley: high curved prow, one square sail with an owl's eye. */
export function ship(sailColor: string, dark = false): THREE.Group {
  const g = new THREE.Group();
  const wood = dark ? '#1f1a1c' : '#7a4a2a';
  // The hull is a bent tube of cross-sections from stern (+z) to prow (-z).
  const N = 14, M = 7;
  const pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, z = 0.48 - t * 0.98;
    const beam = 0.17 * Math.pow(Math.sin(Math.PI * (0.06 + t * 0.9)), 0.6);
    const lift = Math.pow(Math.abs(t - 0.45) * 1.8, 3) * 0.32;
    for (let j = 0; j <= M; j++) {
      const a = Math.PI * (j / M);
      pos.push(Math.cos(a) * beam, 0.2 + lift - Math.sin(a) * 0.17, z);
    }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const hull = new THREE.BufferGeometry();
  hull.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  hull.setIndex(idx);
  hull.computeVertexNormals();
  g.add(mesh(hull, mat(wood, { side: THREE.DoubleSide })));
  g.add(mesh(new THREE.BoxGeometry(0.24, 0.02, 0.62), mat(dark ? '#2c2426' : '#a87848'), 0, 0.17, 0));
  const prow = mesh(new THREE.TorusGeometry(0.1, 0.024, 5, 10, 4), mat(dark ? '#3a2a2a' : '#c9973a', { metalness: 0.3 }), 0, 0.52, -0.46);
  prow.rotation.y = Math.PI / 2;
  g.add(prow);
  g.add(mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.86, 6), mat('#5a3a22'), 0, 0.58, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.66, 6).rotateZ(Math.PI / 2), mat('#5a3a22'), 0, 0.95, -0.02));
  const cloth = new THREE.PlaneGeometry(0.6, 0.52, 8, 6);
  const cp = cloth.attributes.position;
  for (let i = 0; i < cp.count; i++) cp.setZ(i, -0.14 * Math.cos((cp.getX(i) / 0.6) * Math.PI) * Math.cos((cp.getY(i) / 0.52) * Math.PI * 0.8));
  cloth.computeVertexNormals();
  const sail = mesh(cloth, mat(sailColor, { side: THREE.DoubleSide, flatShading: false }), 0, 0.67, -0.03);
  g.add(sail);
  if (!dark) {
    for (const z of [-0.19, 0.0]) {
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.06, 0.09, 20), new THREE.MeshBasicMaterial({ color: '#5a2a1a', side: THREE.DoubleSide }));
      ring.position.set(0, 0.68, -0.03 + z);
      ring.visible = z < -0.1;
      g.add(ring);
    }
  }
  const oar = new THREE.CylinderGeometry(0.008, 0.008, 0.36, 4).rotateZ(1.15);
  for (let i = -2; i <= 2; i++) for (const side of [-1, 1]) {
    const o = mesh(oar, mat('#a87848'), side * 0.27, 0.13, i * 0.12);
    if (side > 0) o.rotation.y = Math.PI;
    o.userData.oar = side;
    g.add(o);
  }
  g.scale.setScalar(1.28);
  return g;
}

export function person(cloak: string, s = 1, staff = false): THREE.Group {
  const g = new THREE.Group();
  g.add(mesh(new THREE.ConeGeometry(0.14, 0.42, 7), mat(cloak), 0, 0.21, 0), mesh(new THREE.SphereGeometry(0.075, 9, 7), mat('#c98f68'), 0, 0.45, 0));
  g.add(mesh(new THREE.SphereGeometry(0.09, 9, 7, 0, 6.3, 0, 1.7), mat(cloak), 0, 0.46, 0.012));
  if (staff) {
    g.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.62, 5), mat('#5a3a22'), 0.15, 0.31, -0.03));
    g.add(mesh(new THREE.OctahedronGeometry(0.05), mat('#ffd880', { emissive: '#ffb040', emissiveIntensity: 2 }), 0.15, 0.64, -0.03));
  }
  g.scale.setScalar(s);
  return g;
}

export function party(theme: Theme): THREE.Group {
  const g = new THREE.Group();
  const a = person(theme.hazard === 'flame' ? '#4a5a70' : '#355a78', 1.05, true);
  a.position.set(0, 0, -0.12);
  g.add(a);
  if (theme.hazard !== 'flame') {
    const b = person('#2f7a70', 0.95); b.position.set(-0.2, 0, 0.14);
    const c = person('#8a5a2a', 1.08); c.position.set(0.18, 0, 0.17);
    g.add(b, c);
  }
  g.scale.setScalar(1.6);
  return g;
}

export function singer(): THREE.Group {
  const g = new THREE.Group();
  const skin = mat('#bfeaf0', { emissive: '#4ab8d0', emissiveIntensity: 0.7, transparent: true, opacity: 0.88 });
  g.add(mesh(boulder(0.36, 3, 0.55), mat('#3c4a55'), 0, 0.05, 0), mesh(new THREE.ConeGeometry(0.17, 0.62, 8), skin, 0, 0.5, 0), mesh(new THREE.SphereGeometry(0.1, 10, 8), skin, 0, 0.88, 0));
  const hair = mesh(new THREE.ConeGeometry(0.16, 0.55, 7), mat('#2a6a78'), 0, 0.72, 0.07);
  g.add(hair, glowAt('#70e0ff', 2, 0.5, 0.7));
  return g;
}

export function bull(): THREE.Group {
  const g = new THREE.Group();
  const hide = mat('#2a2220');
  g.add(mesh(boulder(0.3, 8, 0.95), hide, 0, 0.38, 0.12), mesh(boulder(0.21, 5, 1), hide, 0, 0.5, -0.2));
  for (const s of [-1, 1]) {
    const horn = mesh(new THREE.ConeGeometry(0.045, 0.3, 6), mat('#e8dcc0'), s * 0.21, 0.7, -0.24);
    horn.rotation.z = -s * 0.8;
    const eye = mesh(new THREE.SphereGeometry(0.03, 6, 5), mat('#ff5030', { emissive: '#ff3010', emissiveIntensity: 3 }), s * 0.09, 0.54, -0.39);
    g.add(horn, eye);
    for (const z of [-0.02, 0.28]) g.add(mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.26, 6), hide, s * 0.16, 0.13, z));
  }
  g.add(glowAt('#ff3010', 0.9, 0.35, 0.5));
  g.scale.setScalar(1.4);
  return g;
}

export function sentry(): THREE.Group {
  const g = person('#c23a24', 1.75);
  g.add(mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.03, 14).rotateX(Math.PI / 2), mat('#b08a3a', { metalness: 0.5, roughness: 0.4 }), -0.12, 0.26, -0.12));
  const f = flame(0.5);
  f.position.set(0.16, 0.42, -0.08);
  g.add(f);
  return g;
}

export function fragment(): THREE.Group {
  const g = new THREE.Group();
  const gold = mat('#ffc63d', { emissive: '#e08a10', emissiveIntensity: 0.9, metalness: 0.3, roughness: 0.35 });
  const roll = new THREE.Group();
  roll.add(mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.42, 12).rotateZ(Math.PI / 2), mat('#fff0c4', { emissive: '#b07a28', emissiveIntensity: 0.45 })));
  for (const x of [-0.22, 0.22]) roll.add(mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.05, 12).rotateZ(Math.PI / 2), gold, x));
  roll.add(mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.07, 12).rotateZ(Math.PI / 2), mat('#b02a18')));
  roll.position.y = 0.42;
  roll.rotation.z = 0.35;
  // A dark gold ring on the paper keeps it readable against pale fog as well as dark sea.
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.38, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#e8a020' }));
  ring.position.y = 0.02;
  g.add(roll, ring, glowAt('#ffb838', 1.5, 0.7, 0.42));
  return g;
}

export function harbour(): THREE.Group {
  const g = new THREE.Group();
  g.add(mesh(boulder(0.46, 11, 0.3), mat('#a89468'), 0, 0.02, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.17, 0.25, 0.62, 8), mat('#e2d4b4'), 0, 0.42, 0), mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.09, 8), mat('#a5432c'), 0, 0.77, 0));
  const f = flame(1);
  f.position.y = 0.82;
  g.add(f);
  return g;
}
