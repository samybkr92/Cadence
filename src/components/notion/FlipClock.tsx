'use client';

import React, { useState, useEffect } from 'react';

interface FlipClockProps {
  color?: 'black' | 'mint' | 'amber';
}

export function FlipClock({ color = 'black' }: FlipClockProps) {
  const [time, setTime] = useState<Date | null>(null);

  useEffect(() => {
    setTime(new Date());
    const interval = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const hours = time ? time.getHours().toString().padStart(2, '0') : '--';
  const minutes = time ? time.getMinutes().toString().padStart(2, '0') : '--';
  const seconds = time ? time.getSeconds().toString().padStart(2, '0') : '--';
  const dayName = time ? time.toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase() : '';
  const ampm = time ? (time.getHours() >= 12 ? 'PM' : 'AM') : '';

  const colorStyles = {
    black: {
      card: 'bg-[#121215] border border-white/10 text-white',
      badge: 'text-zinc-500',
    },
    mint: {
      card: 'bg-[#1b2e28] border border-emerald-500/20 text-emerald-100',
      badge: 'text-emerald-400',
    },
    amber: {
      card: 'bg-[#2a2215] border border-amber-500/20 text-amber-100',
      badge: 'text-amber-400',
    },
  }[color];

  return (
    <div className="flex items-center gap-2 select-none">
      {/* Hours Card */}
      <div
        className={`w-16 h-20 sm:w-20 sm:h-24 rounded-2xl ${colorStyles.card} flex flex-col items-center justify-between p-2 shadow-2xl relative overflow-hidden`}
      >
        <div className="absolute top-1/2 left-0 right-0 h-[1px] bg-black/40 z-10" />
        <span className={`text-[9px] font-mono tracking-widest ${colorStyles.badge} self-start`}>
          {ampm}
        </span>
        <span className="text-3xl sm:text-4xl font-mono font-extrabold tracking-tight my-auto">
          {hours}
        </span>
        <span className="text-[8px] font-mono tracking-widest opacity-0">.</span>
      </div>

      {/* Colon Divider */}
      <div className="flex flex-col gap-1.5 py-2">
        <span className="w-1.5 h-1.5 rounded-full bg-white/40" />
        <span className="w-1.5 h-1.5 rounded-full bg-white/40" />
      </div>

      {/* Minutes Card */}
      <div
        className={`w-16 h-20 sm:w-20 sm:h-24 rounded-2xl ${colorStyles.card} flex flex-col items-center justify-between p-2 shadow-2xl relative overflow-hidden`}
      >
        <div className="absolute top-1/2 left-0 right-0 h-[1px] bg-black/40 z-10" />
        <span className={`text-[8px] font-mono tracking-widest ${colorStyles.badge} self-end font-semibold`}>
          {dayName}
        </span>
        <span className="text-3xl sm:text-4xl font-mono font-extrabold tracking-tight my-auto">
          {minutes}
        </span>
        <span className={`text-[8px] font-mono tracking-widest ${colorStyles.badge} self-center`}>
          {seconds}s
        </span>
      </div>
    </div>
  );
}

