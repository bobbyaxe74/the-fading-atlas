import { useEffect, useRef, type CSSProperties } from 'react';
import type { Weather } from '../content/theme';
import { useStore } from '../state/store';

const LOOK: Record<Weather, { n: number; vx: number; vy: number; size: number; color: string; streak?: boolean }> = {
  mist: { n: 26, vx: 8, vy: -1, size: 2, color: '255,255,255' },
  pollen: { n: 46, vx: 9, vy: -5, size: 1.8, color: '255,236,170' },
  snow: { n: 120, vx: -26, vy: 44, size: 2, color: '255,255,255' },
  ash: { n: 80, vx: 10, vy: 22, size: 1.9, color: '226,220,214' },
  rain: { n: 130, vx: -150, vy: 720, size: 1, color: '205,225,245', streak: true },
  ember: { n: 46, vx: 9, vy: -26, size: 1.7, color: '255,170,90' },
};

/** A painting that breathes: slow drift, weather in front, and colour that returns with progress. */
export function Backdrop({ src, motes, dim = 0.3, colour = 1, blur = 0 }: { src: string; motes?: Weather; dim?: number; colour?: number; blur?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const calm = useStore((s) => s.settings.calm);
  useEffect(() => {
    const c = ref.current;
    if (!c || !motes || calm) return;
    const g = c.getContext('2d')!;
    const k = LOOK[motes];
    let raf = 0, last = performance.now(), W = 0, H = 0;
    const fit = () => { W = c.width = c.clientWidth; H = c.height = c.clientHeight; };
    fit();
    addEventListener('resize', fit);
    const ps = Array.from({ length: k.n }, () => ({ x: Math.random() * W, y: Math.random() * H, z: 0.4 + Math.random() * 1.1, p: Math.random() * 7 }));
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      g.clearRect(0, 0, W, H);
      for (const p of ps) {
        p.x = (p.x + (k.vx + Math.sin(now / 1400 + p.p) * 9) * p.z * dt + W) % W;
        p.y = (p.y + k.vy * p.z * dt + H) % H;
        const a = (k.streak ? 0.22 : 0.35 + Math.sin(now / 700 + p.p) * 0.25) * Math.min(1, p.z);
        if (k.streak) { g.strokeStyle = `rgba(${k.color},${a})`; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - 3.4 * p.z, p.y + 16 * p.z); g.stroke(); }
        else { g.fillStyle = `rgba(${k.color},${a})`; g.beginPath(); g.arc(p.x, p.y, k.size * p.z, 0, 7); g.fill(); }
      }
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', fit); };
  }, [motes, calm]);
  return (
    <div className="backdrop" aria-hidden="true">
      <img src={src} alt="" style={{ '--colour': colour, '--blur': `${blur}px` } as CSSProperties} />
      <div className="backdrop-dim" style={{ opacity: dim }} />
      {motes && <canvas ref={ref} />}
    </div>
  );
}
