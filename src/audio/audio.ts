import { VERSES } from '../content/verses';
import type { Weather } from '../content/theme';
import type { Dir } from '../engine/sail';

/**
 * All sound is synthesised, so there are no files to load. The background
 * music is the tide-song itself, played slowly and incompletely, with one more
 * verse available for each voyage finished.
 */
/** North, east, south, west. */
const WIND_HZ = [440, 392, 293.66, 349.23];

let ctx: AudioContext | null = null;
let music: GainNode, sfx: GainNode, bed: GainNode;
let volumes = { music: 0.6, sfx: 0.8 };
let bedNodes: AudioScheduledSourceNode[] = [];
let bedKind: Weather | 'library' | null = null;
let phraseTimer: ReturnType<typeof setTimeout> | undefined;
let versesKnown = 1;
let noiseBuffer: AudioBuffer;

function ensure(): AudioContext | null {
  if (ctx) return ctx;
  if (typeof AudioContext === 'undefined') return null;
  ctx = new AudioContext();
  const out = ctx.createDynamicsCompressor();
  out.connect(ctx.destination);
  music = ctx.createGain(); sfx = ctx.createGain(); bed = ctx.createGain();
  // One long echo gives the lyre a room to sit in.
  const delay = ctx.createDelay(1), fb = ctx.createGain(), wet = ctx.createGain();
  delay.delayTime.value = 0.36; fb.gain.value = 0.38; wet.gain.value = 0.3;
  delay.connect(fb).connect(delay); delay.connect(wet).connect(out);
  music.connect(out); music.connect(delay); sfx.connect(out); sfx.connect(delay); bed.connect(out);
  const len = ctx.sampleRate * 3;
  noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = noiseBuffer.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  setVolumes(volumes.music, volumes.sfx);
  return ctx;
}

/** Browsers only allow sound after a gesture; call this from the first one. */
export function unlockAudio() {
  const c = ensure();
  if (c?.state === 'suspended') void c.resume();
}

export function setVolumes(m: number, s: number) {
  volumes = { music: m, sfx: s };
  if (!ctx) return;
  music.gain.setTargetAtTime(m * 0.5, ctx.currentTime, 0.1);
  bed.gain.setTargetAtTime(m * 0.5, ctx.currentTime, 0.1);
  sfx.gain.setTargetAtTime(s, ctx.currentTime, 0.05);
}

export function setMuted(muted: boolean) {
  if (ctx) void (muted ? ctx.suspend() : ctx.resume());
}

function pluck(hz: number, at: number, gain: number, to: AudioNode, decay = 1.5) {
  if (!ctx) return;
  for (const [mult, g, d] of [[1, 1, 1], [2, 0.35, 0.6], [3.01, 0.14, 0.35]]) {
    const o = ctx.createOscillator(), a = ctx.createGain();
    o.type = mult === 1 ? 'triangle' : 'sine';
    o.frequency.value = hz * mult;
    a.gain.setValueAtTime(0, at);
    a.gain.linearRampToValueAtTime(gain * g, at + 0.006);
    a.gain.exponentialRampToValueAtTime(0.0001, at + decay * d);
    o.connect(a).connect(to);
    o.start(at);
    o.stop(at + decay * d + 0.05);
  }
}

function noise(freq: number, dur: number, gain: number, type: BiquadFilterType = 'lowpass', slide = freq) {
  if (!ctx) return;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime;
  s.buffer = noiseBuffer;
  f.type = type;
  f.frequency.setValueAtTime(freq, t);
  f.frequency.exponentialRampToValueAtTime(Math.max(40, slide), t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(sfx);
  s.start(t, Math.random() * 2);
  s.stop(t + dur);
}

function tone(from: number, to: number, dur: number, gain: number, type: OscillatorType = 'sine') {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
  o.type = type;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(sfx);
  o.start(t);
  o.stop(t + dur);
}

export const playWind = (d: Dir) => { if (ensure()) pluck(WIND_HZ[d], ctx!.currentTime, 0.4, sfx, 1.6); };

export type Sfx = 'step' | 'crash' | 'thud' | 'gold' | 'win' | 'lose' | 'wind' | 'siren' | 'growl' | 'caught' | 'thunder' | 'flip' | 'match' | 'miss' | 'star' | 'lamp' | 'page' | 'gate' | 'fade';

export function play(name: Sfx) {
  if (!ensure()) return;
  const t = ctx!.currentTime;
  switch (name) {
    case 'step': noise(700, 0.16, 0.1, 'lowpass', 260); break;
    case 'crash': noise(1400, 0.5, 0.6, 'lowpass', 90); tone(110, 42, 0.4, 0.5, 'triangle'); break;
    case 'thud': tone(130, 70, 0.16, 0.35, 'triangle'); break;
    case 'gold': [587, 880, 1175].forEach((f, i) => pluck(f, t + i * 0.08, 0.22, sfx, 1.4)); break;
    case 'win': [293.66, 349.23, 440, 587.33, 880].forEach((f, i) => pluck(f, t + i * 0.13, 0.3, sfx, 2.6)); break;
    case 'lose': [349.23, 293.66, 220].forEach((f, i) => pluck(f, t + i * 0.24, 0.28, sfx, 2)); break;
    case 'wind': noise(300, 0.9, 0.3, 'bandpass', 1100); break;
    case 'siren': tone(660, 880, 0.9, 0.12); tone(663, 742, 1.1, 0.1); break;
    case 'growl': tone(74, 48, 0.4, 0.28, 'sawtooth'); break;
    case 'caught': tone(300, 90, 0.4, 0.3, 'square'); noise(900, 0.3, 0.3); break;
    case 'thunder': noise(2400, 0.12, 0.35, 'highpass', 900); noise(220, 1.8, 0.8, 'lowpass', 50); break;
    case 'flip': noise(2600, 0.09, 0.12, 'bandpass', 1400); break;
    case 'match': [440, 587.33].forEach((f, i) => pluck(f, t + i * 0.09, 0.26, sfx, 1.2)); break;
    case 'miss': tone(196, 150, 0.22, 0.16, 'triangle'); break;
    case 'star': pluck(880 + Math.random() * 180, t, 0.16, sfx, 1.2); break;
    case 'lamp': tone(240, 520, 0.35, 0.12); noise(500, 0.35, 0.1); break;
    case 'page': noise(3200, 0.22, 0.1, 'bandpass', 1300); break;
    case 'gate': tone(180, 170, 0.3, 0.2, 'square'); break;
    case 'fade': tone(520, 160, 1.4, 0.09); break;
  }
}

/** Ambient bed for a place, plus the slow tide-song over it. */
export function setAmbience(kind: Weather | 'library', verses: number) {
  versesKnown = Math.max(1, Math.min(6, verses));
  if (!ensure() || bedKind === kind) return;
  bedKind = kind;
  bedNodes.forEach((n) => n.stop());
  bedNodes = [];
  const c = ctx!;
  const layer = (freq: number, gain: number, rate: number, depth: number, type: BiquadFilterType = 'lowpass') => {
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), lfo = c.createOscillator(), ld = c.createGain();
    s.buffer = noiseBuffer; s.loop = true;
    f.type = type; f.frequency.value = freq;
    g.gain.value = gain; lfo.frequency.value = rate; ld.gain.value = depth;
    lfo.connect(ld).connect(g.gain);
    s.connect(f).connect(g).connect(bed);
    s.start(); lfo.start();
    bedNodes.push(s, lfo);
  };
  const drone = (hz: number, gain: number) => {
    const o = c.createOscillator(), g = c.createGain();
    o.frequency.value = hz; g.gain.value = gain;
    o.connect(g).connect(bed); o.start();
    bedNodes.push(o);
  };
  if (kind === 'library') { layer(180, 0.05, 0.05, 0.02); drone(73.4, 0.05); }
  else if (kind === 'mist') { layer(420, 0.22, 0.12, 0.13); drone(73.4, 0.06); }
  else if (kind === 'pollen') { layer(900, 0.08, 0.2, 0.04); layer(300, 0.1, 0.09, 0.05); drone(87.3, 0.05); }
  else if (kind === 'snow') { layer(520, 0.16, 0.07, 0.12, 'bandpass'); drone(65.4, 0.07); }
  else if (kind === 'ash') { layer(120, 0.3, 0.06, 0.15); drone(55, 0.12); drone(58.3, 0.05); }
  else if (kind === 'rain') { layer(3200, 0.07, 0.3, 0.02, 'highpass'); layer(260, 0.4, 0.14, 0.24); drone(61.7, 0.08); }
  else { layer(1500, 0.05, 2.7, 0.04, 'bandpass'); layer(200, 0.16, 0.1, 0.07); drone(69.3, 0.09); }
  clearTimeout(phraseTimer);
  phraseTimer = setTimeout(phrase, 2500);
}

function phrase() {
  if (!ctx) return;
  if (ctx.state === 'running' && !document.hidden) {
    const verse = VERSES[Math.floor(Math.random() * versesKnown)];
    let t = ctx.currentTime + 0.1;
    for (const d of verse) {
      pluck(WIND_HZ[d] / 2, t, 0.2, music, 3.4);
      if (Math.random() < 0.3) pluck(WIND_HZ[d], t + 0.32, 0.07, music, 2.4);
      t += 0.64;
    }
  }
  phraseTimer = setTimeout(phrase, 8500 + Math.random() * 6000);
}
