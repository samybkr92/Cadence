'use client';

import React, { useState } from 'react';
import { WALLPAPERS, Wallpaper } from '@/lib/wallpapers';
import { X, Check, Image as ImageIcon } from 'lucide-react';

interface WallpaperStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentWallpaperId: number;
  onSelectWallpaper: (id: number) => void;
}

export const WallpaperStudioModal: React.FC<WallpaperStudioModalProps> = ({
  isOpen,
  onClose,
  currentWallpaperId,
  onSelectWallpaper,
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'clouds' | 'motifs' | 'grids' | 'solids'>('all');

  if (!isOpen) return null;

  const filtered = activeTab === 'all'
    ? WALLPAPERS
    : WALLPAPERS.filter((w) => w.group === activeTab);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
      <div className="relative w-full max-w-4xl max-h-[85vh] flex flex-col rounded-3xl bg-[#0d0d11]/95 border border-white/10 shadow-2xl overflow-hidden text-white font-sans">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-zinc-300">
              <ImageIcon className="w-4 h-4" strokeWidth={1.75} />
            </div>
            <div>
              <h2 className="text-sm font-semibold tracking-wider uppercase font-mono">
                Wallpaper Studio // 50 Bayer Dither Presets
              </h2>
              <p className="text-xs text-zinc-400">
                4x4 Bayer ordered-dithering shader across 50 pixel atmospheres
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-zinc-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-2 px-6 py-3 border-b border-white/5 bg-black/30 overflow-x-auto text-xs font-mono">
          {[
            { id: 'all', label: 'All 50' },
            { id: 'clouds', label: 'Pixel Clouds (01-14)' },
            { id: 'motifs', label: 'Landscapes & Dunes (15-26)' },
            { id: 'grids', label: 'Technical Grids (27-36)' },
            { id: 'solids', label: 'Solid Mattes (37-50)' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                activeTab === tab.id
                  ? 'bg-white text-black font-semibold'
                  : 'text-zinc-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Wallpaper Grid */}
        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
          {filtered.map((wp: Wallpaper) => {
            const isSelected = wp.id === currentWallpaperId;
            return (
              <button
                key={wp.id}
                onClick={() => {
                  onSelectWallpaper(wp.id);
                }}
                className={`group relative text-left rounded-2xl p-3 border transition-all flex flex-col justify-between overflow-hidden ${
                  isSelected
                    ? 'border-white bg-white/10 ring-1 ring-white/50'
                    : 'border-white/10 bg-black/40 hover:border-white/30 hover:bg-white/5'
                }`}
              >
                {/* Visual Palette Preview */}
                <div className="w-full h-16 rounded-xl overflow-hidden mb-2.5 relative border border-white/10 flex">
                  {wp.type === 'solid' ? (
                    <div
                      className="w-full h-full"
                      style={{ backgroundColor: wp.color || '#070709' }}
                    />
                  ) : (
                    <>
                      <div
                        className="w-1/3 h-full"
                        style={{ backgroundColor: wp.skyTop || '#111' }}
                      />
                      <div
                        className="w-1/3 h-full"
                        style={{ backgroundColor: wp.cloudLight || wp.cloudMid || '#555' }}
                      />
                      <div
                        className="w-1/3 h-full"
                        style={{ backgroundColor: wp.skyBot || '#222' }}
                      />
                    </>
                  )}
                  {isSelected && (
                    <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-white text-black flex items-center justify-center shadow-lg">
                      <Check className="w-3 h-3" strokeWidth={2.5} />
                    </div>
                  )}
                </div>

                {/* Details */}
                <div className="w-full flex items-center justify-between">
                  <div className="truncate pr-1">
                    <span className="text-[10px] text-zinc-500 font-mono block">
                      #{String(wp.id).padStart(2, '0')}
                    </span>
                    <span className="text-xs font-medium text-zinc-200 group-hover:text-white truncate block">
                      {wp.name}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-white/10 flex items-center justify-between bg-black/40 text-xs font-mono text-zinc-400">
          <span>Active Preset: #{String(currentWallpaperId).padStart(2, '0')}</span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-white text-black font-semibold hover:bg-zinc-200 transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

