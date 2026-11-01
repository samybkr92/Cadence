'use client';

import React from 'react';
import Link from 'next/link';
import { PixelLandingCanvas } from '@/components/canvas/PixelLandingCanvas';
import { CadenceLogo } from '@/components/shell/CadenceLogo';
import { ArrowRight } from 'lucide-react';

export default function LandingPage() {
  return (
    <main className="relative w-full h-screen overflow-hidden flex items-center justify-center select-none bg-[#040406] text-white">
      {/* Interactive Pixel-Square Button Grid */}
      <PixelLandingCanvas isLightMode={false} />

      {/* Centerpiece Hero */}
      <div className="relative z-10 flex flex-col items-center justify-center text-center px-6 pointer-events-none">
        <div className="pointer-events-auto flex flex-col items-center max-w-2xl">
          {/* Logo emblem */}
          <div className="w-20 h-20 rounded-2xl flex items-center justify-center mb-8 border backdrop-blur-md transition-all shadow-2xl bg-black/70 border-white/20 text-white">
            <CadenceLogo className="w-12 h-12" inverted={false} />
          </div>

          {/* Monumental CADENCE typography */}
          <h1 className="text-6xl sm:text-8xl font-display-modern font-extrabold tracking-tight mb-4 text-white">
            CADENCE
          </h1>

          <p className="text-xs sm:text-sm font-mono tracking-widest uppercase mb-10 max-w-md text-zinc-400">
            Minimalist Personal Operating System & Life Planner
          </p>

          {/* Enter Workspace CTA Button */}
          <Link
            href="/app"
            className="group px-7 py-3.5 rounded-2xl bg-white text-black font-semibold text-sm tracking-wide flex items-center gap-3 transition-all hover:bg-zinc-200 hover:scale-[1.02] active:scale-[0.98] shadow-2xl shadow-white/20"
          >
            <span>Enter Workspace</span>
            <ArrowRight
              className="w-4 h-4 transition-transform group-hover:translate-x-1"
              strokeWidth={2}
            />
          </Link>
        </div>
      </div>
    </main>
  );
}

