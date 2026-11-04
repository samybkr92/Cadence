'use client';

import React from 'react';
import { X, RotateCcw } from 'lucide-react';
import {
  ACCENTS,
  BACKGROUNDS,
  SHAPES,
  useAppearance,
  type Background,
  type CardStyle,
  type Shape,
  type TextSize,
} from '@/lib/appearance';

function Segmented<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { id: T; label: string; preview?: React.ReactNode }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
      {options.map((o) => (
        <button
          key={o.id}
          onClick={() => onChange(o.id)}
          className={`flex flex-col items-center gap-2 p-3 rounded-2xl border text-xs transition ${
            value === o.id ? 'border-white/40 bg-white/[0.08] text-white' : 'border-white/[0.06] text-zinc-400 hover:text-white hover:bg-white/[0.04]'
          }`}
        >
          {o.preview}
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function AppearancePanel({ onClose }: { onClose: () => void }) {
  const { appearance: a, update, reset } = useAppearance();

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[2px]" onClick={onClose}>
      <aside
        className="w-full max-w-sm h-full overflow-y-auto bg-[#0b0b0e] border-l border-white/[0.06] p-6 space-y-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div>
            <div className="text-lg font-semibold text-white">Appearance</div>
            <div className="text-sm text-zinc-500">Make the workspace yours.</div>
          </div>
          <button onClick={onClose} aria-label="Close" className="p-2 rounded-full text-zinc-400 hover:text-white hover:bg-white/[0.06]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <section>
          <div className="text-xs font-medium text-zinc-400 mb-2.5">Accent colour</div>
          <div className="flex flex-wrap gap-2.5">
            {ACCENTS.map((c) => (
              <button
                key={c}
                onClick={() => update({ accent: c })}
                aria-label={`Accent ${c}`}
                className={`w-8 h-8 rounded-full transition ${a.accent === c ? 'ring-2 ring-white ring-offset-2 ring-offset-[#0b0b0e]' : 'hover:scale-110'}`}
                style={{ background: c }}
              />
            ))}
          </div>
        </section>

        <section>
          <div className="text-xs font-medium text-zinc-400 mb-2.5">Card shape</div>
          <Segmented<Shape>
            value={a.shape}
            onChange={(shape) => update({ shape })}
            options={(Object.keys(SHAPES) as Shape[]).map((id) => ({
              id,
              label: SHAPES[id].label,
              preview: <span className="w-10 h-7 border-2 border-current" style={{ borderRadius: SHAPES[id].inner }} />,
            }))}
          />
        </section>

        <section>
          <div className="text-xs font-medium text-zinc-400 mb-2.5">Card style</div>
          <Segmented<CardStyle>
            value={a.cardStyle}
            onChange={(cardStyle) => update({ cardStyle })}
            options={[
              { id: 'tinted', label: 'Tinted', preview: <span className="w-10 h-7 rounded-lg" style={{ background: `linear-gradient(160deg, ${a.accent}55, ${a.accent}10)` }} /> },
              { id: 'solid', label: 'Solid', preview: <span className="w-10 h-7 rounded-lg bg-[#17171c]" /> },
              { id: 'outline', label: 'Outline', preview: <span className="w-10 h-7 rounded-lg border-2 border-white/25" /> },
            ]}
          />
        </section>

        <section>
          <div className="text-xs font-medium text-zinc-400 mb-2.5">Background</div>
          <div className="grid grid-cols-5 gap-2">
            {(Object.keys(BACKGROUNDS) as Background[]).map((id) => (
              <button key={id} onClick={() => update({ background: id })} className="flex flex-col items-center gap-1.5 text-[11px] text-zinc-400">
                <span
                  className={`w-full aspect-square rounded-xl border transition ${a.background === id ? 'border-white/60' : 'border-white/10'}`}
                  style={{ background: BACKGROUNDS[id].value }}
                />
                {BACKGROUNDS[id].label}
              </button>
            ))}
          </div>
        </section>

        <section>
          <div className="text-xs font-medium text-zinc-400 mb-2.5">Text size</div>
          <Segmented<TextSize>
            value={a.textSize}
            onChange={(textSize) => update({ textSize })}
            options={[
              { id: 'sm', label: 'Small', preview: <span className="text-sm font-semibold">Aa</span> },
              { id: 'md', label: 'Default', preview: <span className="text-base font-semibold">Aa</span> },
              { id: 'lg', label: 'Large', preview: <span className="text-lg font-semibold">Aa</span> },
            ]}
          />
        </section>

        <button onClick={reset} className="flex items-center gap-2 text-sm text-zinc-500 hover:text-white transition">
          <RotateCcw className="w-4 h-4" /> Reset to default
        </button>
      </aside>
    </div>
  );
}
