'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';

export type PinOrigin = { x: number; y: number };

const smooth = (t: number) => {
  const f = Math.max(0, Math.min(1, t));
  return f * f * (3 - 2 * f);
};

// The actual destination sits behind the aperture, so the camera arrives
// on the same photo and scroll position the visitor will read.
export function PinFlight({ origin, children }: { origin: PinOrigin | null; children: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const story = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const screen = canvas.current;
    const page = story.current;
    const ctx = screen?.getContext('2d');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    if (!origin || !screen || !page || !ctx || reduced.matches) return;

    const width = window.innerWidth;
    const height = window.innerHeight;
    const radius = Math.hypot(width, height) * 0.55;
    const ratio = Math.min(1.5, devicePixelRatio);
    screen.width = width * ratio;
    screen.height = height * ratio;
    ctx.scale(ratio, ratio);
    const start = performance.now();
    let frame = 0;

    const finish = () => {
      cancelAnimationFrame(frame);
      screen.hidden = true;
      page.style.clipPath = '';
      reduced.removeEventListener('change', finish);
      window.removeEventListener('resize', finish);
    };

    const draw = (now: number) => {
      const t = Math.min(1, (now - start) / 1320);
      if (t >= 1) return finish();
      const travel = smooth(t / 0.74);
      const x = origin.x + (width / 2 - origin.x) * travel;
      const y = origin.y + (height / 2 - origin.y) * travel;
      const open = smooth(t / 0.54);
      const exit = smooth((t - 0.48) / 0.52);
      const inner = radius * (0.105 * open + exit);
      const outer = inner + radius * 1.22 * open;
      page.style.clipPath = 'circle(' + inner + 'px at ' + x + 'px ' + y + 'px)';
      ctx.clearRect(0, 0, width, height);
      ctx.save();
      ctx.translate(x, y);

      // Looking down a rotating natural-jade and deep-teal aperture. The exit opens as the near rim passes the camera.
      const shade = ctx.createRadialGradient(0, 0, inner, 0, 0, outer + 1);
      shade.addColorStop(0, '#faf6e8');
      shade.addColorStop(0.025, '#2ea880');
      shade.addColorStop(0.12, '#0f5c54');
      shade.addColorStop(0.32, '#072426');
      shade.addColorStop(0.68, '#0d3b38ee');
      shade.addColorStop(0.86, '#2b947288');
      shade.addColorStop(1, '#49bf9500');
      ctx.fillStyle = shade;
      ctx.beginPath();
      ctx.arc(0, 0, outer, 0, Math.PI * 2);
      ctx.arc(0, 0, Math.max(0, inner - 1), 0, Math.PI * 2, true);
      ctx.fill('evenodd');
      ctx.clip('evenodd');
      ctx.rotate(travel * 1.3);
      ctx.globalAlpha = open * (1 - exit);

      // Perspective falloff varies both the spacing and the speed of each successive ring.
      for (let i = 0; i < 18; i++) {
        const depth = (i / 18 + 2 - t * 1.26) % 1;
        const r = inner + (outer - inner) * (1 - depth) / (1 + depth * 8);
        ctx.strokeStyle = i % 3 ? '#4ad0a144' : '#f6d97caa';
        ctx.lineWidth = 0.7 + 2.5 * (1 - depth);
        ctx.setLineDash(i % 3 ? [] : [1.5, 4 + r * 0.019]);
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      for (let i = 0; i < 152; i++) {
        const phase = (i * 0.617 + t * 1.65) % 1;
        const length = (outer - inner) * phase ** 3;
        const r = inner + length;
        ctx.rotate(2.39996);
        ctx.strokeStyle = i % 5 ? '#f5d27366' : '#fbf7e8c9';
        ctx.lineWidth = 0.6 + phase * 1.9;
        ctx.beginPath();
        ctx.moveTo(r, 0);
        ctx.quadraticCurveTo(r + length * 0.16, length * 0.02, r + length * 0.36, length * 0.14);
        ctx.stroke();
      }
      ctx.restore();
      frame = requestAnimationFrame(draw);
    };
    screen.hidden = false;
    reduced.addEventListener('change', finish);
    window.addEventListener('resize', finish);
    draw(start);
    return finish;
  }, [origin]);

  return (
    <>
      <div ref={story} className="fixed inset-0">{children}</div>
      <canvas hidden ref={canvas} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[60] h-full w-full" />
    </>
  );
}
