'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CadenceLogo } from './CadenceLogo';
import { useCurrency, CURRENCIES } from '@/context/CurrencyContext';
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
} from 'lucide-react';

interface SidebarProps {
  onOpenCommandPalette: () => void;
  onExportBackup: () => void;
}

const NAV_GROUPS = [
  {
    title: 'DAILY OPERATIONS',
    items: [
      { name: 'Overview', href: '/app', icon: LayoutDashboard },
      { name: 'To-Do List', href: '/app/todos', icon: CheckSquare },
      { name: 'Daily Habits', href: '/app/habits', icon: CalendarCheck },
    ],
  },
  {
    title: 'HEALTH & FUEL',
    items: [
      { name: 'Sport & Gym', href: '/app/gym', icon: Dumbbell },
      { name: 'Meals & Macros', href: '/app/meals', icon: Utensils },
      { name: 'Groceries', href: '/app/groceries', icon: ShoppingCart },
    ],
  },
  {
    title: 'KNOWLEDGE & SKILLS',
    items: [
      { name: 'Study Tracker', href: '/app/study', icon: GraduationCap },
      { name: 'Skills Roadmap', href: '/app/skills', icon: Cpu },
      { name: 'Books Library', href: '/app/books', icon: BookOpen },
    ],
  },
  {
    title: 'WEALTH & VISION',
    items: [
      { name: 'Budget & Finance', href: '/app/budget', icon: Wallet },
      { name: 'List of Wishes', href: '/app/wishlist', icon: Sparkles },
      { name: 'Monthly Goals', href: '/app/goals', icon: Target },
      { name: 'Future Plans', href: '/app/plans', icon: Compass },
    ],
  },
  {
    title: 'CREATIVE & MEDIA',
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
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                      isActive
                        ? 'bg-white text-black font-semibold shadow-sm'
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

      {/* Bottom Utility Dock: Currency Picker & Backup */}
      <div className="p-3 border-t border-white/[0.08] space-y-2 bg-[#070709]">
        {/* Currency Selector */}
        <div className="px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.06] flex items-center justify-between">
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
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>Database Online</span>
          </div>
          <span className="text-zinc-600">v2.0</span>
        </div>
      </div>
    </aside>
  );
}

