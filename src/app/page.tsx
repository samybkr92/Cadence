'use client';

import React from 'react';
import Link from 'next/link';
import { PixelLandingCanvas } from '@/components/canvas/PixelLandingCanvas';
import { CadenceLogo } from '@/components/shell/CadenceLogo';
import { ArrowRight } from 'lucide-react';

export default function LandingPage() {
  return (
    <main className="relative w-full h-screen overflow-hidden flex items-center justify-center bg-[#070709] text-white">
      {/* Background Interactive Canvas */}
      <PixelLandingCanvas isLightMode={false} />

      {/* Hero */}
      <div className="relative z-10 flex flex-col items-center justify-center text-center px-6 pointer-events-none">
        <div className="pointer-events-auto flex flex-col items-center max-w-xl">
          {/* Logo emblem */}
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-6 border backdrop-blur-md transition-all shadow-xl bg-zinc-900/80 border-zinc-700/60 text-zinc-100">
            <CadenceLogo className="w-9 h-9" inverted={false} />
          </div>

          {/* Title */}
          <h1 className="text-5xl sm:text-6xl font-bold tracking-tight mb-3 text-zinc-100">
            Cadence
          </h1>

          <p className="text-sm sm:text-base text-zinc-400 mb-8 max-w-md font-normal leading-relaxed">
            A focused, minimalist workspace to organize your daily tasks, habits, and long-term goals.
          </p>

          {/* CTA */}
          <Link
            href="/app"
            className="group px-6 py-3 rounded-xl bg-zinc-100 text-zinc-950 font-medium text-sm tracking-tight flex items-center gap-2.5 transition-all hover:bg-white hover:scale-[1.01] active:scale-[0.99] shadow-lg shadow-black/40"
          >
            <span>Open Workspace</span>
            <ArrowRight
              className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
              strokeWidth={2}
            />
          </Link>
        </div>
      </div>
    </main>
  );
}
