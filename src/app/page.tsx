'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { PixelLandingCanvas } from '@/components/canvas/PixelLandingCanvas';
import { CadenceLogo } from '@/components/shell/CadenceLogo';
import { ArrowRight, Sun, Moon } from 'lucide-react';

export default function LandingPage() {
  const [isLightMode, setIsLightMode] = useState(false);

  return (
    <main
      className={`relative w-full h-screen overflow-hidden flex flex-col justify-between select-none transition-colors duration-300 ${
        isLightMode ? 'bg-[#f2f2f2] text-zinc-900' : 'bg-[#040406] text-white'
      }`}
    >
      {/* Interactive Pixel-Square Button Grid */}
      <PixelLandingCanvas isLightMode={isLightMode} />

      {/* Top Header */}
      <header className="relative z-10 max-w-7xl w-full mx-auto px-8 pt-8 flex items-center justify-between pointer-events-none">
        <div className="flex items-center gap-3.5 pointer-events-auto">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-colors ${
              isLightMode
                ? 'bg-white border-zinc-300 text-black shadow-sm'
                : 'bg-black/80 border-white/20 text-white'
            }`}
          >
            <CadenceLogo className="w-5 h-5" inverted={isLightMode} />
          </div>
          <span className="font-mono text-xs tracking-[0.28em] uppercase font-semibold">
            CADENCE // OS
          </span>
        </div>

        {/* Polarity Toggle */}
        <button
          onClick={() => setIsLightMode(!isLightMode)}
          className={`pointer-events-auto px-3.5 py-1.5 rounded-full border text-xs font-mono transition-all flex items-center gap-2 ${
            isLightMode
              ? 'bg-white border-zinc-300 text-zinc-800 hover:bg-zinc-100 shadow-sm'
              : 'bg-black/60 border-white/15 text-zinc-300 hover:text-white hover:bg-white/10'
          }`}
        >
          {isLightMode ? (
            <>
              <Moon className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Black BG</span>
            </>
          ) : (
            <>
              <Sun className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>White BG</span>
            </>
          )}
        </button>
      </header>

      {/* Centerpiece Hero */}
      <div className="relative z-10 flex flex-col items-center justify-center text-center px-6 pointer-events-none">
        <div className="pointer-events-auto flex flex-col items-center max-w-2xl">
          {/* Logo emblem */}
          <div
            className={`w-20 h-20 rounded-2xl flex items-center justify-center mb-8 border backdrop-blur-md transition-all shadow-2xl ${
              isLightMode
                ? 'bg-white/80 border-zinc-300 text-black'
                : 'bg-black/70 border-white/20 text-white'
            }`}
          >
            <CadenceLogo className="w-12 h-12" inverted={isLightMode} />
          </div>

          {/* Monumental CADENCE typography */}
          <h1
            className={`text-6xl sm:text-8xl font-display-modern font-extrabold tracking-tight mb-4 ${
              isLightMode ? 'text-zinc-950' : 'text-white'
            }`}
          >
            CADENCE
          </h1>

          <p
            className={`text-xs sm:text-sm font-mono tracking-widest uppercase mb-10 max-w-md ${
              isLightMode ? 'text-zinc-600' : 'text-zinc-400'
            }`}
          >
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

      {/* Footer Status Bar */}
      <footer className="relative z-10 max-w-7xl w-full mx-auto px-8 pb-8 flex items-center justify-between text-[11px] font-mono text-zinc-500 pointer-events-none">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span>Bayer 4x4 Shader Ready</span>
        </div>
        <div>
          <span>Press cursor anywhere to generate pixel waves</span>
        </div>
      </footer>
    </main>
  );
}

