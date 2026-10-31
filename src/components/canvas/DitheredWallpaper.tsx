'use client';

import React, { useEffect, useRef } from 'react';
import { WALLPAPERS, renderWallpaperToCanvas } from '@/lib/wallpapers';

interface DitheredWallpaperProps {
  wallpaperId: number;
}

export const DitheredWallpaper: React.FC<DitheredWallpaperProps> = ({ wallpaperId }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const wp = WALLPAPERS.find((w) => w.id === wallpaperId) || WALLPAPERS[0];

    const resizeAndRender = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      renderWallpaperToCanvas(canvas, wp, 6);
    };

    resizeAndRender();
    window.addEventListener('resize', resizeAndRender);

    return () => {
      window.removeEventListener('resize', resizeAndRender);
    };
  }, [wallpaperId]);

  return (
    <canvas
      ref={canvasRef}
      id="wallpaper-bg-canvas"
      className="fixed inset-0 w-full h-full object-cover z-0 pointer-events-none"
    />
  );
};

