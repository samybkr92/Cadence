'use client';

import React, { useState, useEffect } from 'react';
import { Image as ImageIcon, Palette, Smile, Edit3, X, Sparkles, Check } from 'lucide-react';

interface PageCoverProps {
  pageId?: string;
  title: string;
  subtitle?: string;
  icon?: string | React.ReactNode;
  coverImage?: string;
  coverGradient?: string;
  quote?: string;
  children?: React.ReactNode;
}

const PRESET_COVERS = [
  { name: 'Studio Desk', url: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=1600&auto=format&fit=crop' },
  { name: 'Dark Architecture', url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?q=80&w=1600&auto=format&fit=crop' },
  { name: 'Obsidian Mountains', url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=1600&auto=format&fit=crop' },
  { name: 'Library Shelf', url: 'https://images.unsplash.com/photo-1507842229451-7f01beff9c0d?q=80&w=1600&auto=format&fit=crop' },
  { name: 'Tokyo Ambient', url: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?q=80&w=1600&auto=format&fit=crop' },
  { name: 'Deep Space', url: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?q=80&w=1600&auto=format&fit=crop' },
  { name: 'Minimal Obsidian', url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1600&auto=format&fit=crop' },
  { name: 'Nordic Forest', url: 'https://images.unsplash.com/photo-1448375240586-882707db888b?q=80&w=1600&auto=format&fit=crop' },
];

const PRESET_WALLPAPERS = [
  { name: 'Dark Charcoal Silk', url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1800&auto=format&fit=crop' },
  { name: 'Nocturnal City', url: 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?q=80&w=1800&auto=format&fit=crop' },
  { name: 'Foggy Forest', url: 'https://images.unsplash.com/photo-1511497584788-87676104235f?q=80&w=1800&auto=format&fit=crop' },
  { name: 'Minimal Obsidian', url: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=1800&auto=format&fit=crop' },
  { name: 'Cosmic Starfield', url: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?q=80&w=1800&auto=format&fit=crop' },
];


export function PageCover({
  pageId,
  title: defaultTitle,
  subtitle: defaultSubtitle,
  icon: defaultIcon,
  coverImage: defaultCoverImage,
  coverGradient = 'from-zinc-800 via-zinc-900 to-[#121216]',
  quote: defaultQuote,
  children,
}: PageCoverProps) {
  const pId = pageId || defaultTitle.toLowerCase().replace(/[^a-z0-9]/g, '_');
  const metaStorageKey = `cadence_page_meta_${pId}`;

  const [title, setTitle] = useState<string>(defaultTitle);
  const [subtitle, setSubtitle] = useState<string>(defaultSubtitle || '');
  const [icon, setIcon] = useState<string | React.ReactNode>(defaultIcon);
  const [coverImage, setCoverImage] = useState<string>(defaultCoverImage || '');
  const [quote, setQuote] = useState<string>(defaultQuote || '');

  // Modals
  const [showCoverModal, setShowCoverModal] = useState<boolean>(false);
  const [showBgModal, setShowBgModal] = useState<boolean>(false);
  const [showEmojiModal, setShowEmojiModal] = useState<boolean>(false);
  const [customCoverInput, setCustomCoverInput] = useState<string>('');
  const [customBgInput, setCustomBgInput] = useState<string>('');

  // Load custom meta from localStorage on client mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(metaStorageKey);
      if (saved) {
        const meta = JSON.parse(saved);
        if (meta.title !== undefined) setTitle(meta.title);
        if (meta.subtitle !== undefined) setSubtitle(meta.subtitle);
        if (meta.icon !== undefined) setIcon(meta.icon);
        if (meta.coverImage !== undefined) setCoverImage(meta.coverImage);
        if (meta.quote !== undefined) setQuote(meta.quote);
      }
    } catch (e) {}
  }, [metaStorageKey]);

  const saveMeta = (updates: Record<string, any>) => {
    try {
      const current = localStorage.getItem(metaStorageKey);
      const parsed = current ? JSON.parse(current) : {};
      const updated = { ...parsed, ...updates };
      localStorage.setItem(metaStorageKey, JSON.stringify(updated));
    } catch (e) {}
  };

  const handleApplyCover = (url: string) => {
    const clean = url.trim();
    setCoverImage(clean);
    saveMeta({ coverImage: clean });
    setShowCoverModal(false);
  };

  const handleApplyBg = (url: string) => {
    const clean = url.trim();
    try {
      if (clean) {
        localStorage.setItem('cadence_workspace_bg', clean);
      } else {
        localStorage.removeItem('cadence_workspace_bg');
      }
      window.dispatchEvent(new CustomEvent('cadence:bg-change', { detail: { url: clean } }));
    } catch (e) {}
    setShowBgModal(false);
  };

  const handleApplyEmoji = (em: string) => {
    setIcon(em);
    saveMeta({ icon: em });
    setShowEmojiModal(false);
  };

  const handleTitleChange = (val: string) => {
    setTitle(val);
    saveMeta({ title: val });
  };

  const handleSubtitleChange = (val: string) => {
    setSubtitle(val);
    saveMeta({ subtitle: val });
  };

  const handleEditQuote = () => {
    const newQuote = prompt('Enter Focus Quote or Note (or leave empty to remove):', quote);
    if (newQuote === null) return;
    const cleanQuote = newQuote.trim();
    setQuote(cleanQuote);
    saveMeta({ quote: cleanQuote });
  };

  return (
    <div className="w-full relative mb-2">
      {coverImage && (
        <div
          className="w-full h-32 sm:h-40 rounded-3xl mb-6 bg-center bg-cover"
          style={{ backgroundImage: `url('${coverImage}')` }}
        />
      )}

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex-1 min-w-0">
          <input
            type="text"
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="Untitled"
            className="w-full bg-transparent border-none p-0 text-3xl sm:text-4xl font-semibold tracking-tight text-white focus:outline-none"
          />
          <input
            type="text"
            value={subtitle}
            onChange={(e) => handleSubtitleChange(e.target.value)}
            placeholder="Add a description"
            className="w-full bg-transparent border-none p-0 mt-1 text-sm text-zinc-500 focus:outline-none"
          />
          {quote && (
            <div className="group/quote mt-3 flex items-center gap-2 text-sm text-zinc-400">
              <span className="italic truncate">{quote}</span>
              <button
                type="button"
                onClick={() => {
                  setQuote('');
                  saveMeta({ quote: '' });
                }}
                title="Remove quote"
                className="opacity-0 group-hover/quote:opacity-100 text-zinc-600 hover:text-zinc-300 transition"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {children}
          <div className="flex items-center gap-0.5 p-1 rounded-full bg-white/[0.05]">
            {[
              { label: 'Cover', Icon: ImageIcon, onClick: () => setShowCoverModal(true) },
              { label: 'Background', Icon: Palette, onClick: () => setShowBgModal(true) },
              { label: 'Quote', Icon: Edit3, onClick: handleEditQuote },
            ].map(({ label, Icon, onClick }) => (
              <button
                key={label}
                type="button"
                onClick={onClick}
                title={label}
                className="w-8 h-8 rounded-full flex items-center justify-center text-zinc-500 hover:text-white hover:bg-white/[0.08] transition"
              >
                <Icon className="w-4 h-4" />
              </button>
            ))}
          </div>
        </div>
      </div>
      {/* Cover Image Gallery Modal */}
      {showCoverModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-2xl w-full bg-[#141418] border border-white/20 rounded-2xl p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-bold text-white">Choose Cover Photo</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowCoverModal(false)}
                className="text-zinc-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div>
              <label className="text-xs font-mono text-zinc-400 block mb-2">Preset Curated Covers</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {PRESET_COVERS.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => handleApplyCover(preset.url)}
                    className="group relative h-20 rounded-xl overflow-hidden border border-white/15 hover:border-white/50 transition cursor-pointer"
                  >
                    <div
                      className="absolute inset-0 bg-cover bg-center group-hover:scale-105 transition"
                      style={{ backgroundImage: `url('${preset.url}')` }}
                    />
                    <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition" />
                    <span className="absolute bottom-1.5 left-2 text-[10px] font-mono text-white font-semibold drop-shadow">
                      {preset.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 space-y-2">
              <label className="text-xs font-mono text-zinc-400 block">Or Paste Any Custom Photo URL</label>
              <div className="flex gap-2">
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/... or any image link"
                  value={customCoverInput}
                  onChange={(e) => setCustomCoverInput(e.target.value)}
                  className="flex-1 bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleApplyCover(customCoverInput)}
                  className="px-4 py-2 bg-white text-black font-semibold text-xs rounded-xl hover:bg-zinc-200 transition"
                >
                  Apply
                </button>
              </div>
            </div>

            {coverImage && (
              <button
                type="button"
                onClick={() => handleApplyCover('')}
                className="text-xs font-mono text-rose-400 hover:text-rose-300 transition"
              >
                Remove current cover photo (Reset to default gradient)
              </button>
            )}
          </div>
        </div>
      )}

      {/* Page Background Wallpaper Modal */}
      {showBgModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-2xl w-full bg-[#141418] border border-white/20 rounded-2xl p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Palette className="w-4 h-4 text-amber-400" />
                <h3 className="text-sm font-bold text-white">Set Workspace Wallpaper</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowBgModal(false)}
                className="text-zinc-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div>
              <label className="text-xs font-mono text-zinc-400 block mb-2">Preset Atmospheric Wallpapers</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {PRESET_WALLPAPERS.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => handleApplyBg(preset.url)}
                    className="group relative h-20 rounded-xl overflow-hidden border border-white/15 hover:border-white/50 transition cursor-pointer"
                  >
                    <div
                      className="absolute inset-0 bg-cover bg-center group-hover:scale-105 transition"
                      style={{ backgroundImage: `url('${preset.url}')` }}
                    />
                    <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition" />
                    <span className="absolute bottom-1.5 left-2 text-[10px] font-mono text-white font-semibold drop-shadow">
                      {preset.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 space-y-2">
              <label className="text-xs font-mono text-zinc-400 block">Or Paste Any Custom Wallpaper URL</label>
              <div className="flex gap-2">
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/... or any background image"
                  value={customBgInput}
                  onChange={(e) => setCustomBgInput(e.target.value)}
                  className="flex-1 bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleApplyBg(customBgInput)}
                  className="px-4 py-2 bg-white text-black font-semibold text-xs rounded-xl hover:bg-zinc-200 transition"
                >
                  Apply
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleApplyBg('')}
              className="text-xs font-mono text-rose-400 hover:text-rose-300 transition"
            >
              Reset to Clean Pitch Black Dark Mode
            </button>
          </div>
        </div>
      )}


    </div>
  );
}
