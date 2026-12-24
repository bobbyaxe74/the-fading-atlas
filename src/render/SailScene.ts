import * as THREE from 'three';
import {
  cellAt, companionCell, DX, DY, fireAt, height, initialState, pursuerCell, sentryAt, width,
  type Chart, type Dir, type SailEvent, type SailState,
} from '../engine/sail';
import type { Theme } from '../content/theme';
import parchmentUrl from '../art/parchment.webp';
import { chartMaterial, fogMaterial, type ChartUniforms } from './chartMaterial';
import * as props from './props';

export type SceneCue = SailEvent["type"];
type Options = { reducedMotion: boolean; onCue: (cue: SceneCue, e: SailEvent) => void };

const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const HEADING = [0, -Math.PI / 2, Math.PI, Math.PI / 2];

/** Draws a chart and plays back engine events on it. Holds no rules of its own. */
export class SailScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  private lastFrame = performance.now();
  private pixelRatio = Math.min(devicePixelRatio, 2);
  private slow = 0;
  private frames = 0;
  private u: ChartUniforms;
  private w: number;
  private h: number;
  private reveal: Float32Array;
  private revealData: Uint8Array<ArrayBuffer>;
  private remembered: Set<number>;
  private showing = new Map<number, number>();
  private showAll = true;
  private popups: { cell: number; obj: THREE.Object3D }[] = [];
  private fragments = new Map<number, THREE.Group>();
  private vessel: THREE.Group;
  private lamp: THREE.PointLight;
  private stalker?: THREE.Group;
  private pursuer?: THREE.Group;
  private companion?: THREE.Group;
  private sentries: { obj: THREE.Group; light: THREE.Group }[] = [];
  private fires = new Map<number, THREE.Group>();
  private wake: THREE.InstancedMesh;
  private wakeCount = 0;
  private arrow: THREE.Mesh;
  private targets: THREE.Mesh[] = [];
  private weather?: THREE.Points;
  private splashes: { obj: THREE.Mesh; age: number }[] = [];
  private tweens: { t: number; dur: number; fn: (k: number) => void; done: () => void }[] = [];
  private shake = 0;
  private flashLight = new THREE.AmbientLight('#dfe8ff', 0);
  private flash = 0;
  private camPos = new THREE.Vector3();
  private camLook = new THREE.Vector3();
  private following = false;
  private raf = 0;
  private dead = false;
  private last: SailState;
  private insets = { top: 84, bottom: 104 };
  private ro: ResizeObserver;

  private canvas: HTMLCanvasElement;
  private chart: Chart;
  private theme: Theme;
  private opts: Options;

  constructor(canvas: HTMLCanvasElement, chart: Chart, theme: Theme, opts: Options) {
    this.canvas = canvas;
    this.chart = chart;
    this.theme = theme;
    this.opts = opts;
    this.w = width(chart);
    this.h = height(chart);
    const n = this.w * this.h;
    this.last = initialState(chart);
    this.reveal = new Float32Array(n).fill(1);
    this.remembered = new Set([this.last.trail[0]]);
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;

    this.revealData = new Uint8Array(n * 4).fill(255);
    const revealTex = new THREE.DataTexture(this.revealData, this.w, this.h);
    const washTex = new THREE.DataTexture(this.washes(), this.w, this.h);
    washTex.colorSpace = THREE.SRGBColorSpace;
    for (const t of [revealTex, washTex]) {
      t.magFilter = t.minFilter = THREE.LinearFilter;
      t.needsUpdate = true;
    }
    const paper = new THREE.TextureLoader().load(parchmentUrl);
    paper.wrapS = paper.wrapT = THREE.MirroredRepeatWrapping;
    paper.colorSpace = THREE.SRGBColorSpace;
    this.u = {
      uTime: { value: 0 }, uSize: { value: new THREE.Vector2(this.w, this.h) }, uReveal: { value: revealTex }, uWash: { value: washTex },
      uPaper: { value: paper }, uDeep: { value: new THREE.Color(theme.washDeep) }, uWater: { value: theme.vessel === 'ship' ? 1 : 0.12 },
    };

    this.buildLights();
    this.buildSheet();
    this.buildProps();
    this.vessel = theme.vessel === 'ship' ? props.ship('#f1e2bd') : props.party(theme);
    this.lamp = new THREE.PointLight('#ffc070', 5, 5, 1.6);
    this.lamp.position.set(0.1, 0.9, 0.2);
    this.vessel.add(this.lamp, props.glow('#ffb860', 1.6, 0.28));
    this.place(this.vessel, this.last.y * this.w + this.last.x);
    this.scene.add(this.vessel);

    const dot = new THREE.CircleGeometry(0.055, 10).rotateX(-Math.PI / 2);
    this.wake = new THREE.InstancedMesh(dot, new THREE.MeshBasicMaterial({ color: '#7a1f12' }), 900);
    this.wake.count = 0;
    this.wake.frustumCulled = false;
    this.scene.add(this.wake);

    const a = new THREE.Shape();
    a.moveTo(0, 0.24); a.lineTo(0.2, 0); a.lineTo(0.08, 0.03); a.lineTo(0.08, -0.22); a.lineTo(-0.08, -0.22); a.lineTo(-0.08, 0.03); a.lineTo(-0.2, 0);
    this.arrow = new THREE.Mesh(new THREE.ShapeGeometry(a).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#a8281a', transparent: true, opacity: 0.9, depthTest: false }));
    this.arrow.renderOrder = 9;
    this.arrow.visible = false;
    this.scene.add(this.arrow);
    for (let i = 0; i < 4; i++) {
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.1, 0.15, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#7a3a18', transparent: true, opacity: 0.75, depthTest: false }));
      ring.renderOrder = 8;
      ring.visible = false;
      this.targets.push(ring);
      this.scene.add(ring);
    }

    this.syncActors(this.last);
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(canvas.parentElement!);
    this.resize();
    this.aim(true);
    this.loop();
  }

  // ---- setup -------------------------------------------------------------

  private washes(): Uint8Array<ArrayBuffer> {
    const out = new Uint8Array(this.w * this.h * 4);
    const c = new THREE.Color();
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        const ch = cellAt(this.chart, x, y);
        c.set(ch === 'L' ? this.theme.land : ch === '~' ? '#e4f2fc' : '^>v<'.includes(ch) ? this.theme.washDeep : this.theme.wash);
        out.set([c.clone().convertLinearToSRGB().r * 255, c.clone().convertLinearToSRGB().g * 255, c.clone().convertLinearToSRGB().b * 255, 255], (y * this.w + x) * 4);
      }
    return out;
  }

  private buildLights() {
    this.scene.add(new THREE.HemisphereLight(this.theme.sky, '#6a5238', 1.5));
    const sun = new THREE.DirectionalLight(this.theme.sun, this.theme.sunPower);
    sun.position.set(-5, 9, 3);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1536, 1536);
    const r = Math.max(this.w, this.h) * 0.72 + 1;
    Object.assign(sun.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 30 });
    sun.shadow.bias = -0.0015;
    sun.shadow.normalBias = 0.03;
    this.scene.add(sun, this.flashLight);
  }

  private sheetGeometry(margin: number, seg: number, curl: boolean): THREE.BufferGeometry {
    const W = this.w + margin * 2, H = this.h + margin * 2;
    const g = new THREE.PlaneGeometry(W, H, seg, seg).rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    const cell = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      cell[i * 2] = x + this.w / 2;
      cell[i * 2 + 1] = z + this.h / 2;
      if (curl) {
        const out = Math.max(Math.abs(x) - this.w / 2, Math.abs(z) - this.h / 2, 0);
        p.setY(i, out * out * 0.45 + (out > 0 ? Math.sin(x * 2 + z * 1.4) * 0.05 * out : 0));
      }
    }
    g.setAttribute('cell', new THREE.BufferAttribute(cell, 2));
    g.computeVertexNormals();
    return g;
  }

  private buildSheet() {
    const sheet = new THREE.Mesh(this.sheetGeometry(0.75, 60, true), chartMaterial(this.u));
    sheet.receiveShadow = true;
    const fog = new THREE.Mesh(this.sheetGeometry(0.3, 1, false), fogMaterial(this.u, new THREE.Color(this.theme.fog)));
    fog.position.y = 0.3;
    fog.renderOrder = 3;
    const fog2 = fog.clone();
    fog2.position.y = 0.52;
    fog2.renderOrder = 4;
    this.scene.add(sheet, fog, fog2);
  }

  private buildProps() {
    const arrowShape = new THREE.Shape();
    arrowShape.moveTo(0, 0.2); arrowShape.lineTo(0.22, -0.02); arrowShape.lineTo(0.22, -0.14); arrowShape.lineTo(0, 0.08); arrowShape.lineTo(-0.22, -0.14); arrowShape.lineTo(-0.22, -0.02);
    const chevron = new THREE.ShapeGeometry(arrowShape).rotateX(-Math.PI / 2);
    const singer = this.chart.singer;
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        const ch = cellAt(this.chart, x, y);
        const cell = y * this.w + x;
        const seed = (x * 7 + y * 13 + 3) % 97;
        let obj: THREE.Object3D | null = null;
        let hidden = false;
        if (ch === '#') { obj = props.hazard(this.theme, seed); hidden = true; }
        else if (ch === 'W') { obj = props.wall(this.theme, seed); hidden = true; }
        else if (ch === 'L') { obj = singer && singer.x === x && singer.y === y ? props.singer() : props.landmark(this.theme, seed); this.remembered.add(cell); }
        else if (ch === 'H') { obj = props.harbour(); this.remembered.add(cell); }
        else if (ch === '*') { const f = props.fragment(); this.fragments.set(cell, f); obj = f; }
        else if ('^>v<'.includes(ch)) {
          const g = new THREE.Group();
          for (const k of [0, 1]) {
            const m = new THREE.Mesh(chevron, new THREE.MeshBasicMaterial({ color: '#f3f8ee', transparent: true, opacity: 0.85, depthWrite: false }));
            m.userData.flow = k;
            m.position.y = 0.03;
            g.add(m);
          }
          g.rotation.y = HEADING['^>v<'.indexOf(ch)];
          obj = g;
          hidden = true;
        }
        if (!obj) continue;
        this.place(obj, cell);
        this.scene.add(obj);
        if (hidden) this.popups.push({ cell, obj });
      }
    if (this.chart.stalker) this.scene.add((this.stalker = props.bull()));
    if (this.chart.pursuer) this.scene.add((this.pursuer = props.ship('#2a2226', true)));
    if (this.chart.companion) this.scene.add((this.companion = props.person('#e8a52a', 1.2)));
    this.chart.sentries?.forEach(() => {
      const obj = props.sentry();
      const light = new THREE.Group();
      for (let i = 0; i < 3; i++) {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(0.94, 0.94).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ff7a1a', transparent: true, opacity: 0.62 - i * 0.13, depthWrite: false, blending: THREE.AdditiveBlending }));
        m.position.y = 0.04;
        m.renderOrder = 5;
        light.add(m);
      }
      this.scene.add(obj, light);
      this.sentries.push({ obj, light });
    });
    if (!this.opts.reducedMotion) this.buildWeather();
  }

  private buildWeather() {
    const kind = this.theme.weather;
    const count = { mist: 60, pollen: 90, snow: 420, ash: 260, rain: 520, ember: 120 }[kind];
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) pos.set([(Math.random() - 0.5) * (this.w + 6), Math.random() * 5, (Math.random() - 0.5) * (this.h + 6)], i * 3);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const look = {
      mist: ['#ffffff', 0.05, 0.4], pollen: ['#ffe9a0', 0.05, 0.85], snow: ['#ffffff', 0.055, 0.9],
      ash: ['#d8d2cc', 0.05, 0.75], rain: ['#cfe0f0', 0.045, 0.55], ember: ['#ff9a40', 0.06, 0.95],
    }[kind] as [string, number, number];
    this.weather = new THREE.Points(g, new THREE.PointsMaterial({ color: look[0], size: look[1], opacity: look[2], transparent: true, depthWrite: false, blending: kind === 'ember' ? THREE.AdditiveBlending : THREE.NormalBlending }));
    this.weather.renderOrder = 6;
    this.scene.add(this.weather);
  }

  // ---- geometry helpers --------------------------------------------------

  private pos(cell: number): [number, number] {
    return [(cell % this.w) - (this.w - 1) / 2, Math.floor(cell / this.w) - (this.h - 1) / 2];
  }
  private place(o: THREE.Object3D, cell: number) {
    const [x, z] = this.pos(cell);
    o.position.set(x, o.position.y, z);
  }

  /** Board cell under a screen point, or null. */
  pick(clientX: number, clientY: number): { x: number; y: number } | null {
    const r = this.canvas.getBoundingClientRect();
    const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1), this.camera);
    const hit = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), new THREE.Vector3());
    if (!hit) return null;
    const x = Math.floor(hit.x + this.w / 2), y = Math.floor(hit.z + this.h / 2);
    return x < 0 || y < 0 || x >= this.w || y >= this.h ? null : { x, y };
  }

  private resize() {
    const p = this.canvas.parentElement!;
    const W = p.clientWidth, H = p.clientHeight;
    if (!W || !H) return;
    this.renderer.setSize(W, H, false);
    this.camera.aspect = W / H;
    this.camera.setViewOffset(W, H, 0, (this.insets.bottom - this.insets.top) / 2, W, H);
    this.camera.updateProjectionMatrix();
    this.aim(false);
  }

  /** Chooses the closest camera that keeps the chart (or, on long charts, the stretch around the ship) in frame. */
  private aim(snap: boolean) {
    const rows = this.following ? Math.min(this.h, 9) : this.h;
    let cz = 0;
    if (this.following && this.h > rows) {
      const free = (this.h - rows) / 2;
      cz = THREE.MathUtils.clamp(this.pos(this.last.trail[this.last.trail.length - 1])[1] - 1, -free, free);
    }
    const hw = this.w / 2 + 0.45, hh = rows / 2 + 0.4;
    const dir = new THREE.Vector3(0, Math.sin(1.02), Math.cos(1.02));
    const probe = this.camera.clone();
    probe.clearViewOffset();
    const ny = 1 - (this.insets.top + this.insets.bottom) / Math.max(1, this.canvas.parentElement!.clientHeight);
    const look = new THREE.Vector3(0, 0, cz);
    const v = new THREE.Vector3();
    for (let d = 5; d < 60; d += 0.4) {
      let shift = 0;
      for (let pass = 0; pass < 3; pass++) {
        look.set(0, 0, cz + shift);
        probe.position.copy(look).addScaledVector(dir, d);
        probe.lookAt(look);
        probe.updateMatrixWorld();
        const top = v.set(0, 0.6, cz - hh).project(probe).y;
        const bottom = v.set(0, 0, cz + hh).project(probe).y;
        shift -= ((top + bottom) / 2) * d * 0.33;
      }
      const right = v.set(hw, 0, cz + hh).project(probe).x;
      const top = v.set(0, 0.6, cz - hh).project(probe).y;
      const bottom = v.set(0, 0, cz + hh).project(probe).y;
      if (right <= 0.98 && top <= ny && bottom >= -ny) break;
    }
    this.camLook.copy(look);
    this.camPos.copy(probe.position);
    if (snap) {
      this.camera.position.copy(this.camPos).add(new THREE.Vector3(0, 3, 2));
      this.camera.lookAt(this.camLook);
    }
  }

  // ---- what the player can see -------------------------------------------

  /** Study is over: everything not personally sailed sinks back into the paper. */
  fade(atOnce = false) {
    this.showAll = false;
    this.following = true;
    if (atOnce) this.reveal.fill(0);
    this.aim(atOnce);
  }

  /** Light the cells around the vessel for a moment. */
  lantern(radius: number, seconds: number) {
    const until = this.u.uTime.value + seconds;
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) if (Math.hypot(x - this.last.x, y - this.last.y) <= radius) this.showing.set(y * this.w + x, until);
    void this.tween(seconds, (k) => { this.lamp.intensity = 5 + Math.sin(k * Math.PI) * 26; this.lamp.distance = 5 + Math.sin(k * Math.PI) * 4; });
  }

  lightning(seconds = 1.1) {
    const until = this.u.uTime.value + seconds;
    for (let i = 0; i < this.reveal.length; i++) {
      this.showing.set(i, until);
      this.reveal[i] = Math.max(this.reveal[i], 0.9);
    }
    this.flash = this.opts.reducedMotion ? 0.25 : 1;
  }

  /** Points at where the wind, or the singer, will push next. */
  warn(dir: Dir | null) {
    this.arrow.visible = dir !== null;
    if (dir === null) return;
    const [x, z] = this.pos(this.last.y * this.w + this.last.x);
    this.arrow.position.set(x + DX[dir] * 0.72, 0.5, z + DY[dir] * 0.72);
    this.arrow.rotation.y = HEADING[dir];
  }

  setInteractive(on: boolean) {
    this.targets.forEach((ring, d) => {
      const x = this.last.x + DX[d], y = this.last.y + DY[d];
      const ch = cellAt(this.chart, x, y);
      ring.visible = on && ch !== 'X' && ch !== 'L' && !(this.last.known.includes(y * this.w + x));
      if (ring.visible) { const [px, pz] = this.pos(y * this.w + x); ring.position.set(px, 0.06, pz); }
    });
  }

  // ---- playback ----------------------------------------------------------

  private tween(dur: number, fn: (k: number) => void): Promise<void> {
    return new Promise((done) => this.tweens.push({ t: 0, dur, fn, done }));
  }

  async play(before: SailState, after: SailState, events: SailEvent[]): Promise<void> {
    let from = before.y * this.w + before.x;
    this.setInteractive(false);
    this.warn(null);
    for (const e of events) {
      if (this.dead) return;
      this.opts.onCue(e.type, e);
      if (e.type === 'move') {
        const to = e.y * this.w + e.x;
        await this.glide(from, to, e.cause === 'order' ? 0.24 : 0.17);
        this.remembered.add(to);
        from = to;
      } else if (e.type === 'bump') {
        this.remembered.add(e.cell);
        this.reveal[e.cell] = Math.max(this.reveal[e.cell], 0.4);
        const [ax, az] = this.pos(from), [bx, bz] = this.pos(e.cell);
        this.turnTo(ax, az, bx, bz);
        if (e.hurt) { this.shake = this.opts.reducedMotion ? 0 : 0.35; this.splash(e.cell); }
        await this.tween(0.32, (k) => { const m = Math.sin(k * Math.PI) * 0.42; this.vessel.position.x = ax + (bx - ax) * m; this.vessel.position.z = az + (bz - az) * m; });
      } else if (e.type === 'blocked') {
        const [ax, az] = this.pos(from);
        await this.tween(0.16, (k) => { const m = Math.sin(k * Math.PI) * 0.12; this.vessel.position.x = ax + DX[e.dir] * m; this.vessel.position.z = az + DY[e.dir] * m; });
      } else if (e.type === 'collect') {
        const f = this.fragments.get(e.cell);
        if (f) void this.tween(0.8, (k) => { f.position.y = ease(k) * 1.6; f.scale.setScalar(1 + k * 0.5 - k * k * 1.49); f.rotation.y = k * 9; }).then(() => { f.visible = false; });
      } else if (e.type === 'stalker' && this.stalker) {
        const [ax, az] = [this.stalker.position.x, this.stalker.position.z], [bx, bz] = this.pos(e.cell);
        if (Math.hypot(bx - ax, bz - az) > 0.1) {
          this.stalker.rotation.y = Math.atan2(ax - bx, az - bz);
          await this.tween(0.16, (k) => { this.stalker!.position.x = ax + (bx - ax) * k; this.stalker!.position.z = az + (bz - az) * k; });
        }
      } else if (e.type === 'caught') {
        this.shake = this.opts.reducedMotion ? 0 : 0.45;
        await this.tween(0.35, () => {});
      } else if (e.type === 'lightning') this.lightning();
      else if (e.type === 'gust' || e.type === 'song') await this.tween(0.12, () => {});
      else if (e.type === 'won') {
        this.showAll = true;
        this.following = false;
        this.aim(false);
        await this.tween(1.5, () => {});
      } else if (e.type === 'lost') await this.tween(0.9, (k) => { this.vessel.position.y = -k * 0.9; this.vessel.rotation.z = k * 0.5; });
    }
    this.last = after;
    this.syncActors(after);
    if (after.status === 'sailing') this.aim(false);
  }

  private turnTo(ax: number, az: number, bx: number, bz: number) {
    const want = Math.atan2(ax - bx, az - bz);
    const start = this.vessel.rotation.y;
    const diff = Math.atan2(Math.sin(want - start), Math.cos(want - start));
    void this.tween(0.18, (k) => { this.vessel.rotation.y = start + diff * ease(k); });
  }

  private async glide(from: number, to: number, dur: number) {
    const [ax, az] = this.pos(from), [bx, bz] = this.pos(to);
    this.turnTo(ax, az, bx, bz);
    const walk = this.theme.vessel === 'party' && !this.opts.reducedMotion;
    await this.tween(dur, (k) => {
      this.vessel.position.x = ax + (bx - ax) * k;
      this.vessel.position.z = az + (bz - az) * k;
      if (walk) this.vessel.position.y = Math.abs(Math.sin(k * Math.PI * 2)) * 0.07;
    });
    const m = new THREE.Matrix4();
    for (const k of [0.3, 0.6, 0.9]) if (this.wakeCount < 900) this.wake.setMatrixAt(this.wakeCount++, m.makeTranslation(ax + (bx - ax) * k, 0.05, az + (bz - az) * k));
    this.wake.count = this.wakeCount;
    this.wake.instanceMatrix.needsUpdate = true;
  }

  private splash(cell: number) {
    const obj = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.28, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true }));
    this.place(obj, cell);
    obj.position.y = 0.1;
    this.scene.add(obj);
    this.splashes.push({ obj, age: 0 });
  }

  private syncActors(s: SailState) {
    if (this.stalker) this.place(this.stalker, s.stalker);
    if (this.pursuer) {
      const cell = pursuerCell(this.chart, s);
      this.pursuer.visible = cell >= 0;
      if (cell >= 0) {
        const [x, z] = this.pos(cell);
        const ox = this.pursuer.position.x, oz = this.pursuer.position.z;
        if (Math.hypot(x - ox, z - oz) > 0.1) this.pursuer.rotation.y = Math.atan2(ox - x, oz - z);
        if (s.turn === this.chart.pursuer!.delay) this.place(this.pursuer, cell);
        else void this.tween(0.2, (k) => { this.pursuer!.position.x = ox + (x - ox) * k; this.pursuer!.position.z = oz + (z - oz) * k; });
      }
    }
    if (this.companion) {
      const [x, z] = this.pos(companionCell(s));
      const { x: ox, z: oz } = this.companion.position;
      const start = s.turn === 0;
      void this.tween(start ? 0.01 : 0.2, (k) => { this.companion!.position.x = ox + (x - ox) * k + (start ? 0.3 : 0); this.companion!.position.z = oz + (z - oz) * k; });
    }
    this.sentries.forEach(({ obj, light }, i) => {
      const st = sentryAt(this.chart, i, s.turn);
      const [x, z] = this.pos(st.y * this.w + st.x);
      const { x: ox, z: oz } = obj.position;
      obj.rotation.y = Math.atan2(-st.fx, -st.fy);
      void this.tween(s.turn ? 0.2 : 0.01, (k) => { obj.position.x = ox + (x - ox) * k; obj.position.z = oz + (z - oz) * k; });
      light.children.forEach((m, j) => { m.visible = j < st.lit.length; if (m.visible) this.place(m, st.lit[j]); });
    });
    for (const cell of fireAt(this.chart, s.turn)) {
      if (this.fires.has(cell)) continue;
      const g = new THREE.Group();
      for (const [x, z, k] of [[-0.2, 0.1, 0.9], [0.18, 0.16, 0.75], [0.04, -0.18, 1.15]]) { const f = props.flame(k); f.position.set(x, 0, z); g.add(f); }
      this.place(g, cell);
      this.fires.set(cell, g);
      this.remembered.add(cell); // firelight burns off the fog
      this.scene.add(g);
    }
  }

  // ---- frame -------------------------------------------------------------

  private loop = () => {
    if (this.dead) return;
    this.raf = requestAnimationFrame(this.loop);
    const now = performance.now();
    const real = Math.min((now - this.lastFrame) / 1000, 0.5);
    const dt = Math.min(real, 0.05);
    this.lastFrame = now;
    this.adapt(real);
    const t = (this.u.uTime.value += dt);
    for (const tw of [...this.tweens]) {
      tw.t += real; // moves keep real time, so a slow device drops frames instead of slowing play
      tw.fn(Math.min(1, tw.t / tw.dur));
      if (tw.t >= tw.dur) { this.tweens.splice(this.tweens.indexOf(tw), 1); tw.done(); }
    }
    for (let i = 0; i < this.reveal.length; i++) {
      const until = this.showing.get(i);
      const want = this.showAll || this.remembered.has(i) || (until !== undefined && until > t) ? 1 : 0;
      this.reveal[i] += (want - this.reveal[i]) * Math.min(1, real * (want ? 5 : 1.9));
      this.revealData[i * 4] = this.reveal[i] * 255;
    }
    this.u.uReveal.value.needsUpdate = true;
    for (const { cell, obj } of this.popups) {
      const k = this.reveal[cell];
      obj.visible = k > 0.04;
      // Overshoot a little on the way up, like card stock standing in a pop-up book.
      obj.scale.set(0.7 + 0.3 * k, Math.max(0.01, k + Math.sin(k * Math.PI) * 0.22), 0.7 + 0.3 * k);
    }
    const calm = this.opts.reducedMotion;
    this.scene.traverse((o) => {
      if (o.userData.flicker && !calm) o.children.forEach((c, i) => { if (i < 2) c.scale.y = 1 + Math.sin(t * 11 + i * 2 + o.id) * 0.18; });
      else if (o.userData.foam) { const k = calm ? 0.5 : (t * 0.45 + o.id * 0.13) % 1; o.scale.setScalar(0.85 + k * 0.45); ((o as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.65 * (1 - k); }
      else if (o.userData.flow !== undefined) { const k = (t * 0.7 + o.userData.flow * 0.5) % 1; o.position.z = 0.32 - k * 0.64; ((o as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = Math.sin(k * Math.PI) * 0.9; }
      else if (o.userData.oar && !calm) o.rotation.x = Math.sin(t * 2.6) * 0.35;
    });
    for (const f of this.fragments.values()) if (f.position.y < 0.2) { f.rotation.y = t * 0.8; f.position.y = 0.06 + Math.sin(t * 2 + f.id) * 0.05; }
    if (this.theme.vessel === 'ship' && this.last.status !== 'lost' && !calm) {
      this.vessel.position.y = Math.sin(t * 1.9) * 0.025;
      this.vessel.rotation.z = Math.sin(t * 1.5) * 0.045;
    }
    if (this.stalker) {
      const cell = Math.round(this.stalker.position.z + (this.h - 1) / 2) * this.w + Math.round(this.stalker.position.x + (this.w - 1) / 2);
      const near = Math.hypot(this.stalker.position.x - this.vessel.position.x, this.stalker.position.z - this.vessel.position.z) < 2.3;
      this.stalker.visible = this.showAll || near || (this.reveal[cell] ?? 0) > 0.5;
    }
    for (const s of [...this.splashes]) {
      s.age += dt;
      s.obj.scale.setScalar(1 + s.age * 3);
      (s.obj.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 1 - s.age * 1.6);
      if (s.age > 0.7) { this.scene.remove(s.obj); this.splashes.splice(this.splashes.indexOf(s), 1); }
    }
    this.targets.forEach((r) => r.scale.setScalar(1 + Math.sin(t * 3) * 0.12));
    this.flash = Math.max(0, this.flash - dt * 1.3);
    this.flashLight.intensity = this.flash * 5;
    this.blowWeather(dt, t);
    this.camera.position.lerp(this.camPos, 1 - Math.exp(-dt * 2.6));
    const at = this.camLook.clone();
    if (this.shake > 0) {
      this.shake = Math.max(0, this.shake - dt);
      at.x += Math.sin(t * 70) * this.shake * 0.25;
      at.z += Math.cos(t * 57) * this.shake * 0.25;
    }
    // Keep looking straight down the chart while the camera itself is still travelling.
    at.z += this.camera.position.z - this.camPos.z;
    this.camera.lookAt(at);
    this.renderer.render(this.scene, this.camera);
  };

  /** Trades sharpness for smoothness when the device can't keep up. */
  private adapt(frame: number) {
    // Ignore start-up, when shaders compile, and stalls from a hidden tab.
    if (++this.frames < 12 || frame >= 0.5) return;
    this.slow = this.slow * 0.9 + (frame > 0.03 ? 0.1 : 0);
    if (this.slow < 0.6 || this.pixelRatio <= 0.6) return;
    this.slow = 0;
    this.pixelRatio = Math.max(0.6, this.pixelRatio * 0.75);
    this.renderer.setPixelRatio(this.pixelRatio);
  }

  private blowWeather(dt: number, t: number) {
    if (!this.weather) return;
    const p = this.weather.geometry.attributes.position as THREE.BufferAttribute;
    const [vx, vy] = { mist: [0.12, 0], pollen: [0.15, 0.03], snow: [-0.5, -0.75], ash: [0.2, -0.4], rain: [-1.3, -8], ember: [0.15, 0.6] }[this.theme.weather];
    const X = this.w / 2 + 3;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i) + (vx + Math.sin(t + i) * 0.15) * dt;
      let y = p.getY(i) + vy * dt;
      if (y < 0) y += 5; else if (y > 5) y -= 5;
      if (x < -X) x += 2 * X; else if (x > X) x -= 2 * X;
      p.setXY(i, x, y);
    }
    p.needsUpdate = true;
  }

  dispose() {
    this.dead = true;
    cancelAnimationFrame(this.raf);
    this.ro.disconnect();
    // Nothing awaiting a tween may be left hanging once the scene is gone.
    this.tweens.forEach((tw) => tw.done());
    this.scene.traverse((o) => { if (o instanceof THREE.Mesh || o instanceof THREE.Points) o.geometry.dispose(); });
    this.renderer.dispose();
  }

}
