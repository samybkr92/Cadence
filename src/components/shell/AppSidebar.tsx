'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CadenceLogo } from './CadenceLogo';
import { useCurrency, CURRENCIES } from '@/context/CurrencyContext';
import { useTheme, ACCENT_THEMES, AccentThemeKey } from '@/context/ThemeContext';
import {
  LayoutDashboard,
  CheckSquare,
  CalendarCheck,
  Dumbbell,
  Utensils,
  ShoppingCart,
  GraduationCap,
  Cpu,
  BookOpen,
  Wallet,
  Sparkles,
  Target,
  Compass,
  Lightbulb,
  Film,
  Download,
  Search,
  Coins,
  Palette,
} from 'lucide-react';

interface SidebarProps {
  onOpenCommandPalette: () => void;
  onExportBackup: () => void;
}

const NAV_GROUPS = [
  {
    title: 'Workspace',
    items: [
      { name: 'Overview', href: '/app', icon: LayoutDashboard },
      { name: 'Tasks', href: '/app/todos', icon: CheckSquare },
      { name: 'Daily Habits', href: '/app/habits', icon: CalendarCheck },
    ],
  },
  {
    title: 'Health & Fitness',
    items: [
      { name: 'Workout & Gym', href: '/app/gym', icon: Dumbbell },
      { name: 'Meals & Nutrition', href: '/app/meals', icon: Utensils },
      { name: 'Groceries', href: '/app/groceries', icon: ShoppingCart },
    ],
  },
  {
    title: 'Knowledge & Growth',
    items: [
      { name: 'Study Tracker', href: '/app/study', icon: GraduationCap },
      { name: 'Skills & Roadmaps', href: '/app/skills', icon: Cpu },
      { name: 'Books Library', href: '/app/books', icon: BookOpen },
    ],
  },
  {
    title: 'Finances & Planning',
    items: [
      { name: 'Budget & Expenses', href: '/app/budget', icon: Wallet },
      { name: 'Wishlist', href: '/app/wishlist', icon: Sparkles },
      { name: 'Monthly Goals', href: '/app/goals', icon: Target },
      { name: 'Future Plans', href: '/app/plans', icon: Compass },
    ],
  },
  {
    title: 'Notes & Media',
    items: [
      { name: 'Ideas & Notes', href: '/app/ideas', icon: Lightbulb },
      { name: 'Movies & Watchlist', href: '/app/movies', icon: Film },
    ],
  },
];

export function AppSidebar({
  onOpenCommandPalette,
  onExportBackup,
}: SidebarProps) {
  const pathname = usePathname();
  const { currency, setCurrencyCode } = useCurrency();
  const { theme, setThemeKey } = useTheme();

  return (
    <aside className="w-64 h-full bg-[#0c0c0e] border-r border-zinc-800/70 flex flex-col shrink-0 select-none z-20">
      {/* Brand Header */}
      <div className="h-14 px-4 border-b border-zinc-800/70 flex items-center justify-between">
        <Link href="/app" className="flex items-center gap-2.5 group">
          <div className="w-7 h-7 rounded-lg bg-zinc-800/80 border border-zinc-700/60 flex items-center justify-center transition group-hover:bg-zinc-700/60">
            <CadenceLogo className="w-4 h-4 text-zinc-100" />
          </div>
          <div>
            <div className="font-semibold text-sm tracking-tight text-zinc-100">
              Cadence
            </div>
          </div>
        </Link>

        <button
          onClick={onOpenCommandPalette}
          title="Search & Quick Actions (Cmd+K)"
          className="w-7 h-7 rounded-md bg-zinc-800/50 hover:bg-zinc-800 border border-zinc-700/50 flex items-center justify-center text-zinc-400 hover:text-zinc-200 transition"
        >
          <Search className="w-3.5 h-3.5" strokeWidth={1.75} />
        </button>
      </div>

      {/* Navigation Groups */}
      <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-5 scrollbar-thin">
        {NAV_GROUPS.map((group) => (
          <div key={group.title} className="space-y-0.5">
            <div className="px-2.5 text-[11px] font-medium text-zinc-400 mb-1">
              {group.title}
            </div>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    style={
                      isActive
                        ? {
                            backgroundColor: theme.hex,
                            color: theme.key === 'monochrome' ? '#09090b' : '#ffffff',
                          }
                        : undefined
                    }
                    className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs transition-colors ${
                      isActive
                        ? 'font-medium shadow-sm'
                        : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/50'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                    <span className="truncate">{item.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Utility Dock: Accent Theme, Currency Picker & Backup */}
      <div className="p-3 border-t border-zinc-800/70 space-y-2 bg-[#0a0a0c]">
        {/* Accent Color Palette Switcher */}
        <div className="px-2.5 py-2 rounded-lg bg-zinc-900/60 border border-zinc-800/60 space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-zinc-400">
            <div className="flex items-center gap-1.5">
              <Palette className="w-3 h-3 text-zinc-400" />
              <span>Theme Accent</span>
            </div>
            <span className="text-[10px] text-zinc-400 font-medium">{theme.label}</span>
          </div>
          <div className="flex items-center justify-between pt-1">
            {(Object.keys(ACCENT_THEMES) as AccentThemeKey[]).map((key) => {
              const th = ACCENT_THEMES[key];
              const isSelected = theme.key === key;
              return (
                <button
                  key={key}
                  onClick={() => setThemeKey(key)}
                  title={th.label}
                  className={`w-4 h-4 rounded-full transition-transform flex items-center justify-center ${
                    isSelected ? 'scale-125 ring-2 ring-white/60 ring-offset-2 ring-offset-[#0a0a0c]' : 'hover:scale-110 opacity-70 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: th.hex }}
                />
              );
            })}
          </div>
        </div>

        {/* Currency Selector */}
        <div className="px-2.5 py-1.5 rounded-lg bg-zinc-900/60 border border-zinc-800/60 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs text-zinc-400">
            <Coins className="w-3.5 h-3.5 text-zinc-400" />
            <span>Currency</span>
          </div>
          <select
            value={currency.code}
            onChange={(e) => setCurrencyCode(e.target.value)}
            className="bg-zinc-800/80 border border-zinc-700/60 rounded px-2 py-0.5 text-xs font-medium text-zinc-200 focus:outline-none cursor-pointer"
          >
            {CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code} ({c.symbol})
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={onExportBackup}
          className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50 transition"
        >
          <Download className="w-3.5 h-3.5 text-zinc-400" strokeWidth={1.75} />
          <span>Export Backup</span>
        </button>
      </div>
    </aside>
  );
}
