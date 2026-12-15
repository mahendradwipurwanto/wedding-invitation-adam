"use client";

import { useEffect, useRef } from "react";

type Petal = {
  x: number; y: number; r: number; vx: number; vy: number;
  rot: number; vr: number; sw: number; c: string; a: number; burst: boolean;
};

const COLORS = ["#2a42a3", "#5d7cd6", "#a7bdee", "#ffffff", "#e2c08a"];

/**
 * Falling petals on a full-screen canvas. Starts when `active` is true.
 * Dispatch `window.dispatchEvent(new Event("petals:burst"))` for a celebratory burst.
 */
export function Petals({ active }: { active: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!active || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    let W = 0, H = 0, dpr = 1, raf = 0;
    let parts: Petal[] = [];

    const size = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = cv.width = innerWidth * dpr;
      H = cv.height = innerHeight * dpr;
    };
    const make = (burst: boolean): Petal => ({
      x: Math.random() * W,
      y: burst ? H * 0.6 + Math.random() * H * 0.3 : -20 * dpr,
      r: (5 + Math.random() * 7) * dpr,
      vx: (Math.random() - 0.5) * (burst ? 6 : 0.6) * dpr,
      vy: burst ? -(4 + Math.random() * 6) * dpr : (0.5 + Math.random() * 0.9) * dpr,
      rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.04,
      sw: Math.random() * 6.28, c: COLORS[(Math.random() * COLORS.length) | 0],
      a: 0.55 + Math.random() * 0.4, burst,
    });
    const draw = (p: Petal) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = p.a;
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.moveTo(0, -p.r);
      ctx.bezierCurveTo(p.r * 0.8, -p.r * 0.6, p.r * 0.6, p.r * 0.7, 0, p.r);
      ctx.bezierCurveTo(-p.r * 0.6, p.r * 0.7, -p.r * 0.8, -p.r * 0.6, 0, -p.r);
      ctx.fill();
      ctx.restore();
    };
    const frame = () => {
      ctx.clearRect(0, 0, W, H);
      const max = innerWidth < 600 ? 18 : 30;
      if (parts.filter((p) => !p.burst).length < max && Math.random() < 0.06) parts.push(make(false));
      for (const p of parts) {
        p.sw += 0.02;
        if (p.burst) { p.vy += 0.12 * dpr; p.vx *= 0.99; }
        p.x += p.vx + Math.sin(p.sw) * 0.6 * dpr;
        p.y += p.vy;
        p.rot += p.vr;
        draw(p);
      }
      parts = parts.filter((p) => p.y < H + 30 * dpr && p.x > -50 && p.x < W + 50);
      raf = requestAnimationFrame(frame);
    };
    const burst = () => { for (let i = 0; i < 40; i++) parts.push(make(true)); };

    size();
    frame();
    window.addEventListener("resize", size);
    window.addEventListener("petals:burst", burst);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", size);
      window.removeEventListener("petals:burst", burst);
    };
  }, [active]);

  return <canvas id="petals" ref={ref} aria-hidden="true" />;
}
