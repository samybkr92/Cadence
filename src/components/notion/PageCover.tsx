'use client';

import React, { useState, useEffect } from 'react';
import { Image as ImageIcon, Palette, Smile, Edit3, X, Sparkles, Check } from 'lucide-react';

interface PageCoverProps {
  pageId?: string;
  title: string;
  subtitle?: string;
  icon: string | React.ReactNode;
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

const EMOJI_PRESETS = ['⚡', '💡', '📚', '🏋️', '🛒', '🍽️', '🎯', '🎬', '💰', '🧠', '✨', '🗓️', '🚀', '⏱️', '🧭'];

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
    <div className="w-full relative mb-6">
      {/* Notion Cover Banner */}
      <div
        className={`w-full h-36 sm:h-52 rounded-2xl relative overflow-hidden bg-gradient-to-r ${coverGradient} border border-white/[0.08] shadow-2xl group transition-all`}
        style={coverImage ? { backgroundImage: `url('${coverImage}')`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined}
      >
        {coverImage && (
          <div className="absolute inset-0 bg-black/25 backdrop-blur-[0.5px] pointer-events-none" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />

        {/* Hover / Direct Action Controls */}
        <div className="absolute top-3 left-3 flex items-center gap-2 z-20">
          <button
            type="button"
            onClick={() => setShowCoverModal(true)}
            className="px-3 py-1.5 rounded-xl bg-black/70 hover:bg-black/95 backdrop-blur-md border border-white/20 text-xs font-mono text-white flex items-center gap-1.5 shadow-xl transition active:scale-95 cursor-pointer"
          >
            <ImageIcon className="w-3.5 h-3.5 text-zinc-300" />
            <span>Change Cover</span>
          </button>

          <button
            type="button"
            onClick={() => setShowBgModal(true)}
            className="px-3 py-1.5 rounded-xl bg-black/70 hover:bg-black/95 backdrop-blur-md border border-white/20 text-xs font-mono text-zinc-300 hover:text-white flex items-center gap-1.5 shadow-xl transition active:scale-95 cursor-pointer"
          >
            <Palette className="w-3.5 h-3.5 text-zinc-300" />
            <span>Page BG</span>
          </button>
        </div>

        <div className="absolute top-3 right-3 z-10 flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-[10px] font-mono text-white/80">
            CADENCE OS
          </span>
        </div>
      </div>

      {/* Notion Page Icon & Title Header (overlapping cover) */}
      <div className="px-4 sm:px-8 -mt-10 sm:-mt-12 relative z-10 flex flex-col space-y-3">
        <div className="flex items-end justify-between gap-4">
          <div className="flex items-center gap-4 flex-1 min-w-0">
            {/* Notion Page Icon (Clickable Emoji) */}
            <div
              onClick={() => setShowEmojiModal(true)}
              title="Click to choose icon"
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#141418] border-2 border-white/15 shadow-2xl flex items-center justify-center text-3xl sm:text-4xl select-none shrink-0 cursor-pointer hover:scale-105 hover:border-white/40 transition-transform"
            >
              {typeof icon === 'string' ? <span>{icon}</span> : <div className="text-white">{icon}</div>}
            </div>

            {/* Editable Title & Subtitle */}
            <div className="flex-1 min-w-0">
              <input
                type="text"
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Page Title..."
                className="w-full bg-transparent border-none text-2xl sm:text-3xl font-display-modern font-bold tracking-tight text-white focus:outline-none focus:border-b focus:border-white/30"
              />
              <input
                type="text"
                value={subtitle}
                onChange={(e) => handleSubtitleChange(e.target.value)}
                placeholder="Page Tagline / Subtitle..."
                className="w-full bg-transparent border-none text-xs font-mono text-zinc-400 uppercase tracking-widest focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleEditQuote}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-[11px] font-mono text-zinc-300 hover:text-white transition border border-white/10"
            >
              <Edit3 className="w-3 h-3" />
              <span>Quote</span>
            </button>
            {children}
          </div>
        </div>

        {/* Notion Callout Quote Block */}
        {quote && (
          <div className="p-3 px-4 rounded-xl bg-white/[0.03] border-l-4 border-amber-400/80 border-white/[0.08] text-xs font-mono text-zinc-300 italic flex items-center justify-between gap-3 max-w-3xl group/quote">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-amber-400 font-bold not-italic">|</span>
              <span className="truncate">&ldquo;{quote}&rdquo;</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setQuote('');
                saveMeta({ quote: '' });
              }}
              title="Remove quote"
              className="opacity-0 group-hover/quote:opacity-100 text-zinc-500 hover:text-rose-400 transition text-xs shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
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

      {/* Emoji Picker Modal */}
      {showEmojiModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-sm w-full bg-[#141418] border border-white/20 rounded-2xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="text-sm font-bold text-white">Select Page Icon</h3>
              <button
                type="button"
                onClick={() => setShowEmojiModal(false)}
                className="text-zinc-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {EMOJI_PRESETS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => handleApplyEmoji(em)}
                  className="h-12 rounded-xl bg-white/5 hover:bg-white/15 text-2xl flex items-center justify-center transition hover:scale-110 active:scale-95"
                >
                  {em}
                </button>
              ))}
            </div>

            <div className="pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={() => {
                  const em = prompt('Enter any custom emoji or character:');
                  if (em && em.trim()) handleApplyEmoji(em.trim());
                }}
                className="w-full py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-mono text-white transition text-center"
              >
                + Type Any Custom Emoji...
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
