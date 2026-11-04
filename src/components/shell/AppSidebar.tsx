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
    title: 'Overview',
    items: [
      { name: 'Dashboard', href: '/app', icon: LayoutDashboard },
    ],
  },
  {
    title: 'Schedule',
    items: [
      { name: 'Tasks', href: '/app/todos', icon: CheckSquare },
      { name: 'Study', href: '/app/study', icon: GraduationCap },
      { name: 'Habits', href: '/app/habits', icon: CalendarCheck },
    ],
  },
  {
    title: 'Health',
    items: [
      { name: 'Workouts', href: '/app/gym', icon: Dumbbell },
      { name: 'Meals', href: '/app/meals', icon: Utensils },
      { name: 'Groceries', href: '/app/groceries', icon: ShoppingCart },
    ],
  },
  {
    title: 'Knowledge',
    items: [
      { name: 'Skills', href: '/app/skills', icon: Cpu },
      { name: 'Reading List', href: '/app/books', icon: BookOpen },
      { name: 'Ideas', href: '/app/ideas', icon: Lightbulb },
    ],
  },
  {
    title: 'Finance & Goals',
    items: [
      { name: 'Budget', href: '/app/budget', icon: Wallet },
      { name: 'Wishlist', href: '/app/wishlist', icon: Sparkles },
      { name: 'Watchlist', href: '/app/movies', icon: Film },
      { name: 'Goals', href: '/app/goals', icon: Target },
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
    <aside className="w-60 h-full bg-[#0a0a0c] border-r border-white/[0.06] flex flex-col shrink-0 select-none z-20">
      {/* Brand Header */}
      <div className="h-14 px-4 flex items-center justify-between">
        <Link href="/app" className="flex items-center gap-3 group">
          <div className="w-7 h-7 rounded-md bg-white/[0.06] flex items-center justify-center transition group-hover:bg-white/[0.1]">
            <CadenceLogo className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="text-sm font-semibold tracking-tight text-white">
              Cadence
            </div>
            <div className="text-[11px] text-zinc-500">
              Personal OS
            </div>
          </div>
        </Link>

        <button
          onClick={onOpenCommandPalette}
          title="Search & Quick Actions (Cmd+K)"
          className="w-7 h-7 rounded-md hover:bg-white/[0.06] flex items-center justify-center text-zinc-400 hover:text-white transition"
        >
          <Search className="w-3.5 h-3.5" strokeWidth={1.75} />
        </button>
      </div>

      {/* Navigation Groups */}
      <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.title} className="space-y-1">
            <div className="px-2.5 text-[11px] font-medium text-zinc-500 mb-1">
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
                    className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-[13px] transition-colors ${
                      isActive
                        ? 'bg-white/[0.08] text-white font-medium'
                        : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.04]'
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
      <div className="p-2.5 border-t border-white/[0.06] space-y-1">
        {/* Currency Selector */}
        <div className="px-2.5 py-1.5 rounded-md flex items-center justify-between">
          <div className="flex items-center gap-2 text-[13px] text-zinc-400">
            <Coins className="w-4 h-4 text-zinc-500" />
            <span>Currency</span>
          </div>
          <select
            value={currency.code}
            onChange={(e) => setCurrencyCode(e.target.value)}
            className="bg-transparent text-xs text-zinc-300 hover:text-white focus:outline-none cursor-pointer"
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
          className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-[13px] text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.04] transition-colors"
        >
          <Download className="w-4 h-4 text-zinc-500" strokeWidth={1.75} />
          <span>Export backup</span>
        </button>

        <div className="pt-2 px-2.5 flex items-center justify-between text-[11px] text-zinc-600">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500/80" />
            <span>Synced</span>
          </div>
          <span>v2.1</span>
        </div>
      </div>
    </aside>
  );
}

