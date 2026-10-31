'use client';

import React, { useEffect, useRef } from 'react';

interface PixelLandingCanvasProps {
  isLightMode: boolean;
}

export const PixelLandingCanvas: React.FC<PixelLandingCanvasProps> = ({ isLightMode }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isLightRef = useRef<boolean>(isLightMode);

  useEffect(() => {
    isLightRef.current = isLightMode;
  }, [isLightMode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let pixelCols = 0;
    let pixelRows = 0;
    const PIXEL_SIZE = 22;
    const PIXEL_GAP = 3;
    let pixelCells = new Float32Array(0);

    const resizeGrid = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const step = PIXEL_SIZE + PIXEL_GAP;
      pixelCols = Math.ceil(canvas.width / step);
      pixelRows = Math.ceil(canvas.height / step);
      pixelCells = new Float32Array(pixelCols * pixelRows);
    };

    resizeGrid();
    window.addEventListener('resize', resizeGrid);

    const handleMouseMove = (e: MouseEvent) => {
      const step = PIXEL_SIZE + PIXEL_GAP;
      const col = Math.floor(e.clientX / step);
      const row = Math.floor(e.clientY / step);
      const radius = 5;

      for (let r = row - radius; r <= row + radius; r++) {
        for (let c = col - radius; c <= col + radius; c++) {
          if (r >= 0 && r < pixelRows && c >= 0 && c < pixelCols) {
            const dist = Math.hypot(c - col, r - row);
            if (dist <= radius) {
              const intensity = Math.max(0, 1 - dist / (radius + 0.5));
              const idx = r * pixelCols + c;
              if (intensity > pixelCells[idx]) {
                pixelCells[idx] = intensity;
              }
            }
          }
        }
      }
    };

    const handleClick = (e: MouseEvent) => {
      const step = PIXEL_SIZE + PIXEL_GAP;
      const col = Math.floor(e.clientX / step);
      const row = Math.floor(e.clientY / step);
      const radius = 9;

      for (let r = row - radius; r <= row + radius; r++) {
        for (let c = col - radius; c <= col + radius; c++) {
          if (r >= 0 && r < pixelRows && c >= 0 && c < pixelCols) {
            const dist = Math.hypot(c - col, r - row);
            if (dist <= radius) {
              pixelCells[r * pixelCols + c] = 1.0;
            }
          }
        }
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('click', handleClick);

    const renderLoop = () => {
      const isLight = isLightRef.current;
      ctx.fillStyle = isLight ? '#f2f2f2' : '#040406';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const step = PIXEL_SIZE + PIXEL_GAP;
      for (let r = 0; r < pixelRows; r++) {
        for (let c = 0; c < pixelCols; c++) {
          const idx = r * pixelCols + c;
          const val = pixelCells[idx];
          if (val > 0.005) {
            pixelCells[idx] *= 0.94;
          } else {
            pixelCells[idx] = 0;
          }

          if (isLight) {
            const shade = Math.round(250 - val * 145);
            ctx.fillStyle = `rgb(${shade}, ${shade}, ${shade})`;
          } else {
            const shade = Math.round(13 + val * 155);
            ctx.fillStyle = `rgb(${shade}, ${shade}, ${shade + 4})`;
          }

          ctx.fillRect(c * step, r * step, PIXEL_SIZE, PIXEL_SIZE);
        }
      }

      animationFrameId = requestAnimationFrame(renderLoop);
    };

    renderLoop();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resizeGrid);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('click', handleClick);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      id="pixel-grid-canvas"
      className="absolute inset-0 w-full h-full pointer-events-auto z-0"
    />
  );
};

