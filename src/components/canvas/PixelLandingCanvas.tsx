'use client';

import React, { useEffect, useRef } from 'react';

interface PixelLandingCanvasProps {
  isLightMode?: boolean;
}

// Same palette as the app (habits, modules, charts)
const PALETTE: [number, number, number][] = [
  [96, 165, 250], // blue
  [74, 222, 128], // green
  [167, 139, 250], // violet
  [251, 113, 133], // rose
  [251, 146, 60], // orange
  [250, 204, 21], // yellow
  [45, 212, 191], // teal
  [244, 114, 182], // pink
];

const BASE: [number, number, number] = [13, 13, 17];
const PIXEL_SIZE = 22;
const PIXEL_GAP = 3;
const STEP = PIXEL_SIZE + PIXEL_GAP;
const RADIUS = 4;

/** Dark pixel grid; the cursor leaves a fading, multicolour trail. Sleeps when idle/off-screen. */
export const PixelLandingCanvas: React.FC<PixelLandingCanvasProps> = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let running = false;
    let visible = true;
    let cols = 0;
    let rows = 0;
    let energy = new Float32Array(0);
    let colour = new Uint8Array(0);
    let hueShift = 0;
    const dpr = Math.min(2, window.devicePixelRatio || 1);

    const drawFrame = () => {
      raf = 0;
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      ctx.fillStyle = '#040406';
      ctx.fillRect(0, 0, w, h);

      let anyActive = false;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          let v = energy[i];
          if (v > 0.004) {
            energy[i] = v * 0.95;
            anyActive = true;
          } else if (v !== 0) {
            v = energy[i] = 0;
          }
          if (v === 0) {
            ctx.fillStyle = `rgb(${BASE[0]},${BASE[1]},${BASE[2]})`;
          } else {
            const [pr, pg, pb] = PALETTE[colour[i]];
            const k = v * 0.85;
            ctx.fillStyle = `rgb(${Math.round(BASE[0] + (pr - BASE[0]) * k)},${Math.round(BASE[1] + (pg - BASE[1]) * k)},${Math.round(BASE[2] + (pb - BASE[2]) * k)})`;
          }
          ctx.beginPath();
          ctx.roundRect(c * STEP, r * STEP, PIXEL_SIZE, PIXEL_SIZE, 4);
          ctx.fill();
        }
      }

      if (anyActive && visible) {
        running = true;
        raf = requestAnimationFrame(drawFrame);
      } else {
        running = false;
      }
    };

    const kick = () => {
      if (!running && visible && !raf) {
        running = true;
        raf = requestAnimationFrame(drawFrame);
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(rect.width / STEP);
      rows = Math.ceil(rect.height / STEP);
      energy = new Float32Array(cols * rows);
      colour = new Uint8Array(cols * rows);
      drawFrame();
    };
    resize();
    window.addEventListener('resize', resize);

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            if (visible && energy.some((v) => v > 0.004)) kick();
          })
        : null;
    observer?.observe(canvas);

    const stamp = (x: number, y: number) => {
      const col = Math.floor(x / STEP);
      const row = Math.floor(y / STEP);
      for (let r = row - RADIUS; r <= row + RADIUS; r++) {
        for (let c = col - RADIUS; c <= col + RADIUS; c++) {
          if (r < 0 || r >= rows || c < 0 || c >= cols) continue;
          const d = Math.hypot(c - col, r - row);
          if (d > RADIUS) continue;
          const i = r * cols + c;
          const v = 1 - d / (RADIUS + 0.5);
          if (v > energy[i]) {
            energy[i] = v;
            colour[i] = Math.floor(hueShift + (c + r) * 0.15) % PALETTE.length;
          }
        }
      }
    };

    let last: { x: number; y: number } | null = null;
    const onMove = (e: PointerEvent) => {
      if (!visible || e.pointerType !== 'mouse') return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) {
        last = null;
        return;
      }
      const from = last || { x, y };
      const dist = Math.hypot(x - from.x, y - from.y);
      const steps = Math.max(1, Math.ceil(dist / (STEP * 0.5)));
      for (let k = 1; k <= steps; k++) {
        hueShift = (hueShift + 0.02) % PALETTE.length;
        stamp(from.x + ((x - from.x) * k) / steps, from.y + ((y - from.y) * k) / steps);
      }
      last = { x, y };
      kick();
    };
    const onLeave = () => {
      last = null;
    };

    const desktop = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (desktop) {
      window.addEventListener('pointermove', onMove, { passive: true });
      document.addEventListener('mouseleave', onLeave);
    }

    return () => {
      if (raf) cancelAnimationFrame(raf);
      observer?.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className="absolute inset-0 w-full h-full z-0 pointer-events-none select-none" />;
};
