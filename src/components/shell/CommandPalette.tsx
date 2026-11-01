'use client';

import React, { useState, useEffect } from 'react';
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
  Palette,
  LayoutGrid,
  Activity,
  ArrowRight,
  X,
} from 'lucide-react';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenWallpaperStudio: () => void;
  onQuickCreate: (module: string) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onOpenWallpaperStudio,
  onQuickCreate,
}) => {
  const [query, setQuery] = useState('');
  const router = useRouter();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) {
          onClose();
        } else {
          // Trigger open from parent
        }
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const quickNav = [
    { label: 'Overview Dashboard', href: '/app', icon: LayoutGrid },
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
    { label: 'Open Wallpaper Studio (50 Presets)', action: 'wallpaper', icon: Palette },
  ];

  const createActions = [
    { module: 'todo', label: '+ Add To-Do Task', icon: CheckSquare },
    { module: 'habit', label: '+ New Habit', icon: Flame },
    { module: 'gym', label: '+ Add Gym Exercise', icon: Dumbbell },
    { module: 'meal', label: '+ Plan Meal', icon: Utensils },
    { module: 'grocery', label: '+ Add Grocery Item', icon: ShoppingCart },
    { module: 'study', label: '+ Log Study Subject', icon: GraduationCap },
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

  const filteredNav = quickNav.filter((n) =>
    n.label.toLowerCase().includes(query.toLowerCase())
  );

  const filteredCreate = createActions.filter((c) =>
    c.label.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4 bg-black/75 backdrop-blur-md">
      <div className="relative w-full max-w-xl rounded-2xl bg-[#0d0d11] border border-white/15 shadow-2xl overflow-hidden text-white font-sans">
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
            className="w-6 h-6 rounded-md hover:bg-white/10 flex items-center justify-center text-zinc-400 hover:text-white"
          >
            <X className="w-3.5 h-3.5" strokeWidth={1.75} />
          </button>
        </div>

        {/* Action List */}
        <div className="max-h-80 overflow-y-auto p-2 divide-y divide-white/5">
          {filteredNav.length > 0 && (
            <div className="py-1">
              <span className="px-3 py-1 text-[10px] uppercase font-mono tracking-wider text-zinc-500 block">
                Navigation
              </span>
              {filteredNav.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <button
                    key={idx}
                    onClick={() => {
                      onClose();
                      if (item.action === 'wallpaper') {
                        onOpenWallpaperStudio();
                      } else if (item.href) {
                        router.push(item.href);
                      }
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-white/10 text-left transition-colors text-xs text-zinc-200 hover:text-white"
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
                Quick Create (All 15 Modules)
              </span>
              {filteredCreate.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.module}
                    onClick={() => {
                      onClose();
                      onQuickCreate(item.module);
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-white/10 text-left transition-colors text-xs text-zinc-200 hover:text-white"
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
              No actions matching "{query}"
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2 border-t border-white/10 bg-black/40 flex items-center justify-between text-[11px] font-mono text-zinc-500">
          <div className="flex items-center gap-2">
            <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-zinc-300">Esc</kbd>
            <span>to close</span>
          </div>
          <span>Cadence Command Dock</span>
        </div>
      </div>
    </div>
  );
};

