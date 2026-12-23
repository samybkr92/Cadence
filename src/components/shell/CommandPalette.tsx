'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  CheckSquare,
  Flame,
  Dumbbell,
  Utensils,
  ShoppingCart,
  GraduationCap,
  Award,
  BookOpen,
  Film,
  DollarSign,
  Heart,
  Target,
  Compass,
  Lightbulb,
  Trophy,
  LayoutGrid,
  Activity,
  FileText,
  ArrowRight,
  Settings,
  UserRound,
  X,
} from 'lucide-react';
import { getPages, type CustomPage } from '@/lib/customPages';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onQuickCreate: (module: string) => void;
}

type PaletteEntry =
  | { kind: 'nav'; key: string; label: string; href: string; icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }
  | { kind: 'create'; key: string; label: string; module: string; icon: React.ComponentType<{ className?: string; strokeWidth?: number }> };

const QUICK_NAV = [
  { label: 'Overview Dashboard', href: '/app', icon: LayoutGrid },
  { label: 'Profile, Friends & Challenges', href: '/app/profile', icon: UserRound },
  { label: 'To-Do List', href: '/app/todos', icon: CheckSquare },
  { label: 'Daily Habit Tracker', href: '/app/habits', icon: Flame },
  { label: 'Sport & Gym Hub', href: '/app/gym', icon: Dumbbell },
  { label: 'Meal Planner & Macros', href: '/app/meals', icon: Utensils },
  { label: 'Groceries Basket', href: '/app/groceries', icon: ShoppingCart },
  { label: 'Study & Academics', href: '/app/study', icon: GraduationCap },
  { label: 'Skills Roadmap', href: '/app/skills', icon: Award },
  { label: 'Books Library', href: '/app/books', icon: BookOpen },
  { label: 'Budget & Finance', href: '/app/budget', icon: DollarSign },
  { label: 'List of Wishes', href: '/app/wishlist', icon: Heart },
  { label: 'Monthly Goals', href: '/app/goals', icon: Target },
  { label: 'Future Plans', href: '/app/plans', icon: Compass },
  { label: 'Ideas & Notes', href: '/app/ideas', icon: Lightbulb },
  { label: 'Movies & Watchlist', href: '/app/movies', icon: Film },
  { label: 'Activity Matrix', href: '/app/matrix', icon: Activity },
  { label: 'Weekly Review & Reports', href: '/app/review', icon: Activity },
  { label: 'Pricing & Plans', href: '/pricing', icon: Award },
  { label: 'Settings', href: '/app/settings', icon: Settings },
];

const CREATE_ACTIONS = [
  { module: 'todo', label: '+ Add To-Do Task', icon: CheckSquare },
  { module: 'habit', label: '+ New Habit', icon: Flame },
  { module: 'gym', label: '+ Add Gym Exercise', icon: Dumbbell },
  { module: 'meal', label: '+ Plan Meal', icon: Utensils },
  { module: 'grocery', label: '+ Add Grocery Item', icon: ShoppingCart },
  { module: 'study', label: '+ Add Study Subject', icon: GraduationCap },
  { module: 'skill', label: '+ Add Skill / Certification', icon: Award },
  { module: 'book', label: '+ Add Book to Shelf', icon: BookOpen },
  { module: 'movie', label: '+ Add to Watchlist', icon: Film },
  { module: 'finance', label: '+ Log Transaction', icon: DollarSign },
  { module: 'wishlist', label: '+ Add Wishlist Item', icon: Heart },
  { module: 'goal', label: '+ New Monthly Goal', icon: Target },
  { module: 'future', label: '+ Add Future Horizon Plan', icon: Compass },
  { module: 'idea', label: '+ Capture Idea Note', icon: Lightbulb },
  { module: 'achievement', label: '+ Log Achievement / Win', icon: Trophy },
];

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onQuickCreate,
}) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [customPages, setCustomPages] = useState<CustomPage[]>([]);
  const listRef = useRef<HTMLDivElement | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIndex(0);
      setCustomPages(getPages());
    }
  }, [isOpen]);

  const { filteredNav, filteredCreate, flat } = useMemo(() => {
    const q = query.trim().toLowerCase();
    const navItems: PaletteEntry[] = [
      ...QUICK_NAV.map((n) => ({ kind: 'nav' as const, key: `nav_${n.href}`, ...n })),
      ...customPages.map((p) => ({
        kind: 'nav' as const,
        key: `page_${p.id}`,
        label: p.title || 'Untitled',
        href: `/app/p/${p.id}`,
        icon: FileText,
      })),
    ].filter((n) => !q || n.label.toLowerCase().includes(q));

    const createItems: PaletteEntry[] = CREATE_ACTIONS
      .map((c) => ({ kind: 'create' as const, key: `create_${c.module}`, ...c }))
      .filter((c) => !q || c.label.toLowerCase().includes(q));

    return {
      filteredNav: navItems,
      filteredCreate: createItems,
      flat: [...navItems, ...createItems],
    };
  }, [query, customPages]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const runEntry = (entry: PaletteEntry | undefined) => {
    if (!entry) return;
    onClose();
    if (entry.kind === 'nav') {
      router.push(entry.href);
    } else {
      onQuickCreate(entry.module);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((i) => (flat.length ? (i + 1) % flat.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((i) => (flat.length ? (i - 1 + flat.length) % flat.length : 0));
      } else if (e.key === 'Enter' && flat.length > 0) {
        e.preventDefault();
        runEntry(flat[activeIndex]);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, flat, activeIndex, onClose]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!isOpen || !listRef.current) return;
    const activeEl = listRef.current.querySelector('[data-active="true"]');
    if (activeEl) {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [activeIndex, isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4 bg-black/75 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl rounded-2xl bg-[#0d0d11] border border-white/15 shadow-2xl overflow-hidden text-white font-sans"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-white/10 gap-3">
          <Search className="w-4 h-4 text-zinc-400" strokeWidth={1.75} />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command or search action..."
            className="w-full bg-transparent text-sm text-white placeholder-zinc-500 focus:outline-none font-mono"
          />
          <button
            onClick={onClose}
            aria-label="Close search"
            className="w-6 h-6 rounded-md hover:bg-white/10 flex items-center justify-center text-zinc-400 hover:text-white"
          >
            <X className="w-3.5 h-3.5" strokeWidth={1.75} />
          </button>
        </div>

        {/* Action List */}
        <div ref={listRef} className="max-h-80 overflow-y-auto p-2 divide-y divide-white/5">
          {filteredNav.length > 0 && (
            <div className="py-1">
              <span className="px-3 py-1 text-[10px] uppercase font-mono tracking-wider text-zinc-500 block">
                Navigation
              </span>
              {filteredNav.map((item, idx) => {
                const Icon = item.icon;
                const isActive = activeIndex === idx;
                return (
                  <button
                    key={item.key}
                    data-active={isActive}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => runEntry(item)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left transition-colors text-xs ${
                      isActive ? 'bg-white/10 text-white' : 'text-zinc-200 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4 text-zinc-400" strokeWidth={1.75} />
                      <span>{item.label}</span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-zinc-500" strokeWidth={1.75} />
                  </button>
                );
              })}
            </div>
          )}

          {filteredCreate.length > 0 && (
            <div className="py-1">
              <span className="px-3 py-1 text-[10px] uppercase font-mono tracking-wider text-zinc-500 block">
                Quick Create
              </span>
              {filteredCreate.map((item, idx) => {
                const Icon = item.icon;
                const flatIdx = filteredNav.length + idx;
                const isActive = activeIndex === flatIdx;
                return (
                  <button
                    key={item.key}
                    data-active={isActive}
                    onMouseEnter={() => setActiveIndex(flatIdx)}
                    onClick={() => runEntry(item)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left transition-colors text-xs ${
                      isActive ? 'bg-white/10 text-white' : 'text-zinc-200 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4 text-zinc-400" strokeWidth={1.75} />
                      <span>{item.label}</span>
                    </div>
                    <span className="text-[10px] font-mono text-zinc-500 bg-white/5 px-2 py-0.5 rounded">
                      Enter
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {filteredNav.length === 0 && filteredCreate.length === 0 && (
            <div className="py-8 text-center text-xs font-mono text-zinc-500">
              No actions matching &ldquo;{query}&rdquo;
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2 border-t border-white/10 bg-black/40 flex items-center justify-between text-[11px] font-mono text-zinc-500">
          <div className="flex items-center gap-2">
            <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-zinc-300">↑↓</kbd>
            <span>navigate</span>
            <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-zinc-300 ml-1">Enter</kbd>
            <span>open</span>
            <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-zinc-300 ml-1">Esc</kbd>
            <span>close</span>
          </div>
          <span>Cadence Command Dock</span>
        </div>
      </div>
    </div>
  );
};
