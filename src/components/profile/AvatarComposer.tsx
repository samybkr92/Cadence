'use client';

import React, { useState } from 'react';
import { RotateCcw, Shuffle } from 'lucide-react';
import {
  Avatar,
  hairSet,
  DEFAULT_AVATAR,
  seedAvatar,
  type AvatarConfig,
  SKIN_TONES,
  HAIR_COLORS,
  SHIRT_COLORS,
  HAT_COLORS,
  EXPRESSIONS,
  BEARDS,
  TOPS,
  ACCESSORIES,
  JEWELS,
  BANNERS,
  type Gender,
} from '../avatar/Avatar';
import { bannerStyle } from '../avatar/banner';
import './avatar-composer.css';

type TabId = 'hair' | 'face' | 'glasses' | 'trait' | 'top' | 'colour' | 'banner';

export function AvatarComposer({
  value,
  onChange,
}: {
  value: AvatarConfig;
  onChange: (next: AvatarConfig) => void;
}) {
  const [tab, setTab] = useState<TabId>('hair');

  const styles = hairSet(value.gender);
  const style = styles[Math.min(Math.max(value.hairIdx, 0), styles.length - 1)];
  const set = (patch: Partial<AvatarConfig>) => onChange({ ...value, ...patch });

  const handleRandomize = () => {
    const seed = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    onChange(seedAvatar(seed, value.gender));
  };

  const tabs: { id: TabId; label: string }[] = [
    { id: 'hair', label: 'Hair' },
    { id: 'face', label: 'Expression' },
    { id: 'glasses', label: 'Accessories' },
    { id: 'trait', label: value.gender === 'girl' ? 'Jewellery' : 'Facial hair' },
    { id: 'top', label: 'Outfit' },
    { id: 'colour', label: 'Colours' },
    { id: 'banner', label: 'Banner' },
  ];

  const Pick = <K extends keyof AvatarConfig>({
    field,
    options,
    crop,
  }: {
    field: K;
    options: { v: AvatarConfig[K]; label: string }[];
    crop: 'face' | 'bust' | 'full';
  }) => (
    <div className="pick-grid">
      {options.map((o) => (
        <button
          key={String(o.v) || 'none'}
          type="button"
          onClick={() => set({ [field]: o.v } as Partial<AvatarConfig>)}
          title={o.label}
          aria-label={o.label}
          aria-pressed={value[field] === o.v}
          className={`pick zoom-${crop}`}
        >
          <span className="pick-art">
            <Avatar {...value} {...{ [field]: o.v }} size={80} />
          </span>
          <span className="pick-label">{o.label}</span>
        </button>
      ))}
    </div>
  );

  const Group = ({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) => (
    <div className="w-full space-y-3">
      <div className="text-center">
        <div className="text-[11px] font-semibold uppercase tracking-widest text-zinc-400">{title}</div>
        {subtitle && <div className="text-[11px] text-zinc-500 mt-0.5">{subtitle}</div>}
      </div>
      {children}
    </div>
  );

  return (
    <div className="avatar-kit composer">
      {/* Live Portrait Stage */}
      <div className="composer-stage">
        <div className="composer-portrait" style={bannerStyle(value.banner)}>
          <Avatar {...value} size={172} bg="transparent" title="Your character preview" />
        </div>

        <div className="composer-controls">
          <div className="inline-flex items-center p-0.5 rounded-xl bg-white/[0.04] border border-white/[0.08]">
            {(['boy', 'girl'] as Gender[]).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() =>
                  set({
                    gender: g,
                    hairIdx: 0,
                    beard: g === 'boy' ? value.beard : '',
                    jewel: g === 'girl' ? value.jewel : '',
                  })
                }
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition ${
                  value.gender === g
                    ? 'bg-white text-black font-semibold'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {g === 'boy' ? 'Boy' : 'Girl'}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleRandomize}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-xs font-medium text-zinc-200 transition"
          >
            <Shuffle className="w-3.5 h-3.5" /> Randomize
          </button>

          <button
            type="button"
            onClick={() => onChange({ ...DEFAULT_AVATAR, gender: value.gender })}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] text-xs font-medium text-zinc-400 hover:text-white transition"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>

        {/* Category Tabs */}
        <div className="composer-tabs" role="tablist">
          {tabs.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(t.id)}
                className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium border transition ${
                  active
                    ? 'bg-white text-black border-white font-semibold'
                    : 'bg-white/[0.04] text-zinc-400 border-white/[0.08] hover:text-white hover:bg-white/[0.08]'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Picker Panel */}
      <div className="composer-panel">
        {tab === 'hair' && (
          <Group title={style.label} subtitle={`${styles.length} styles including headwear & hijab`}>
            <div className="hair-grid">
              {styles.map((h, i) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => set({ hairIdx: i })}
                  title={h.label}
                  aria-label={h.label}
                  aria-pressed={value.hairIdx === i}
                  className="hair-item"
                >
                  <Avatar {...value} hairIdx={i} size={56} />
                </button>
              ))}
            </div>
          </Group>
        )}

        {tab === 'face' && (
          <Group title="Expression" subtitle="Pick the mood that fits you today">
            <Pick field="expression" options={EXPRESSIONS} crop="face" />
          </Group>
        )}

        {tab === 'glasses' && (
          <Group title="Accessories" subtitle="Glasses, headphones, and facial details">
            <Pick field="accessory" options={ACCESSORIES} crop="face" />
          </Group>
        )}

        {tab === 'trait' && value.gender === 'girl' && (
          <Group title="Jewellery" subtitle="Earrings and necklaces sit naturally under headwear">
            <Pick field="jewel" options={JEWELS} crop="bust" />
          </Group>
        )}

        {tab === 'trait' && value.gender === 'boy' && (
          <Group title="Facial hair">
            <Pick field="beard" options={BEARDS} crop="face" />
          </Group>
        )}

        {tab === 'top' && (
          <Group title="Outfit">
            <Pick field="top" options={TOPS} crop="bust" />
          </Group>
        )}

        {tab === 'colour' && (
          <div className="colour-groups">
            {(
              [
                ['Skin tone', SKIN_TONES, 'skinC'],
                ['Hair colour', HAIR_COLORS, 'hairC'],
                ['Outfit colour', SHIRT_COLORS, 'shirtC'],
                [style.usesHat ? 'Scarf / hijab' : 'Headwear', HAT_COLORS, 'hatC'],
              ] as const
            ).map(([title, colors, key]) => (
              <div key={key} className="w-full flex flex-col items-center gap-3">
                <span className="text-[11px] font-semibold uppercase tracking-widest text-zinc-400">
                  {title}
                </span>
                <div className="swatch-grid">
                  {colors.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => set({ [key]: c } as Partial<AvatarConfig>)}
                      title={c}
                      aria-label={c}
                      aria-pressed={value[key] === c}
                      className="swatch-btn"
                      style={{ background: c }}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'banner' && (
          <Group
            title="Patterned banners"
            subtitle={`45 CSS patterns — selected: ${value.banner}`}
          >
            <div className="banner-grid">
              {BANNERS.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  title={b.id}
                  aria-label={b.id}
                  aria-pressed={value.banner === b.id}
                  onClick={() => set({ banner: b.id })}
                  className="banner-tile"
                  style={bannerStyle(b.id)}
                />
              ))}
            </div>
          </Group>
        )}
      </div>
    </div>
  );
}
