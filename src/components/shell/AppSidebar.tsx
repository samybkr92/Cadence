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
    title: 'FAVOURITES',
    items: [
      { name: 'SAMY (;', href: '/app', icon: LayoutDashboard },
    ],
  },
  {
    title: 'ACADEMIC & SCHEDULE',
    items: [
      { name: 'my school dashboard', href: '/app/todos', icon: CheckSquare },
      { name: 'Schedule & Study Tracker', href: '/app/study', icon: GraduationCap },
      { name: 'Habit Tracker', href: '/app/habits', icon: CalendarCheck },
    ],
  },
  {
    title: 'HEALTH & FUEL (59kg -> 70kg)',
    items: [
      { name: 'Programme Gym — Hypertrophie', href: '/app/gym', icon: Dumbbell },
      { name: 'Meal Planner — 59kg -> 70kg', href: '/app/meals', icon: Utensils },
      { name: 'grocerries', href: '/app/groceries', icon: ShoppingCart },
    ],
  },
  {
    title: 'KNOWLEDGE & ROADMAP',
    items: [
      { name: 'Skills & Certifications', href: '/app/skills', icon: Cpu },
      { name: 'Livres — Liste de Lecture', href: '/app/books', icon: BookOpen },
      { name: 'Ideas & Notes', href: '/app/ideas', icon: Lightbulb },
    ],
  },
  {
    title: 'FINANCE & LIFESTYLE',
    items: [
      { name: 'Budget & Finance PRO', href: '/app/budget', icon: Wallet },
      { name: 'Wishlist', href: '/app/wishlist', icon: Sparkles },
      { name: 'Movie & TV Show', href: '/app/movies', icon: Film },
      { name: 'Month goals', href: '/app/goals', icon: Target },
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
    <aside className="w-64 h-full bg-[#0a0a0d] border-r border-white/[0.08] flex flex-col shrink-0 select-none z-20">
      {/* Brand Header */}
      <div className="h-16 px-5 border-b border-white/[0.08] flex items-center justify-between">
        <Link href="/app" className="flex items-center gap-3 group">
          <div className="w-8 h-8 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center transition group-hover:bg-white/20">
            <CadenceLogo className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="font-display-modern font-bold text-sm tracking-wider text-white">
              CADENCE
            </div>
            <div className="font-mono text-[9px] uppercase tracking-widest text-zinc-500">
              Personal OS
            </div>
          </div>
        </Link>

        <button
          onClick={onOpenCommandPalette}
          title="Search & Quick Actions (Cmd+K)"
          className="w-7 h-7 rounded-md bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] flex items-center justify-center text-zinc-400 hover:text-white transition"
        >
          <Search className="w-3.5 h-3.5" strokeWidth={1.75} />
        </button>
      </div>

      {/* Navigation Groups */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6 scrollbar-thin">
        {NAV_GROUPS.map((group) => (
          <div key={group.title} className="space-y-1">
            <div className="px-3 text-[10px] font-mono tracking-widest uppercase text-zinc-500 font-semibold mb-1.5">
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
                            color: theme.key === 'monochrome' ? '#000000' : '#ffffff',
                            boxShadow: `0 2px 10px ${theme.glow}`,
                          }
                        : undefined
                    }
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                      isActive
                        ? 'font-semibold'
                        : 'text-zinc-400 hover:text-white hover:bg-white/[0.06]'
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
      <div className="p-3 border-t border-white/[0.08] space-y-2.5 bg-[#070709]">
        {/* Accent Color Palette Switcher */}
        <div className="px-3 py-2 rounded-xl bg-white/[0.03] border border-white/[0.06] space-y-1.5">
          <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400">
            <div className="flex items-center gap-1.5">
              <Palette className="w-3 h-3 text-zinc-400" />
              <span className="uppercase tracking-wider">Accent:</span>
            </div>
            <span className="text-[9px] uppercase tracking-wider text-zinc-500">{theme.label}</span>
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
                  className={`w-5 h-5 rounded-full transition-transform flex items-center justify-center ${
                    isSelected ? 'scale-125 ring-2 ring-white/50 ring-offset-2 ring-offset-[#070709]' : 'hover:scale-110 opacity-70 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: th.hex }}
                />
              );
            })}
          </div>
        </div>

        {/* Currency Selector */}
        <div className="px-3 py-1.5 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-mono text-zinc-400">
            <Coins className="w-3.5 h-3.5 text-zinc-400" />
            <span className="text-[11px] uppercase">Currency:</span>
          </div>
          <select
            value={currency.code}
            onChange={(e) => setCurrencyCode(e.target.value)}
            className="bg-black/60 border border-white/10 rounded px-2 py-0.5 text-xs font-mono font-semibold text-white focus:outline-none cursor-pointer"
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
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-zinc-400 hover:text-white hover:bg-white/[0.06] transition"
        >
          <Download className="w-4 h-4 text-zinc-400" strokeWidth={1.75} />
          <span>Export JSON Backup</span>
        </button>

        <div className="pt-2 px-3 flex items-center justify-between text-[10px] font-mono text-zinc-500 border-t border-white/[0.04]">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Database Online</span>
          </div>
          <span className="text-zinc-600">v2.1</span>
        </div>
      </div>
    </aside>
  );
}

