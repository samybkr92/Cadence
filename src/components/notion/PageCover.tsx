'use client';

import React from 'react';

interface PageCoverProps {
  title: string;
  subtitle?: string;
  icon: string | React.ReactNode;
  coverImage?: string;
  coverGradient?: string;
  quote?: string;
  children?: React.ReactNode;
}

export function PageCover({
  title,
  subtitle,
  icon,
  coverImage,
  coverGradient = 'from-zinc-800 via-zinc-900 to-[#121216]',
  quote,
  children,
}: PageCoverProps) {
  return (
    <div className="w-full relative mb-6">
      {/* Notion Cover Banner */}
      <div
        className={`w-full h-36 sm:h-44 rounded-2xl relative overflow-hidden bg-gradient-to-r ${coverGradient} border border-white/[0.08] shadow-inner`}
      >
        {coverImage && (
          <img
            src={coverImage}
            alt={title}
            className="w-full h-full object-cover opacity-60 mix-blend-overlay"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
      </div>

      {/* Notion Page Icon & Title Header (overlapping cover) */}
      <div className="px-6 sm:px-8 -mt-8 relative z-10 flex flex-col space-y-3">
        <div className="flex items-end justify-between gap-4">
          <div className="flex items-center gap-4">
            {/* Notion Page Icon */}
            <div className="w-16 h-16 rounded-2xl bg-[#18181c] border border-white/15 shadow-xl flex items-center justify-center text-2xl sm:text-3xl select-none shrink-0">
              {typeof icon === 'string' ? (
                <span>{icon}</span>
              ) : (
                <div className="text-white">{icon}</div>
              )}
            </div>

            <div>
              <h1 className="text-2xl sm:text-3xl font-display-modern font-bold tracking-tight text-white">
                {title}
              </h1>
              {subtitle && (
                <p className="text-xs font-mono text-zinc-400 mt-0.5">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          {children && <div className="shrink-0">{children}</div>}
        </div>

        {/* Notion Callout Quote Block */}
        {quote && (
          <div className="p-3 px-4 rounded-xl bg-white/[0.03] border-l-4 border-amber-400/80 border-white/[0.08] text-xs font-mono text-zinc-300 italic flex items-center gap-2 max-w-2xl">
            <span className="text-amber-400 font-bold not-italic">|</span>
            <span>&ldquo;{quote}&rdquo;</span>
          </div>
        )}
      </div>
    </div>
  );
}

