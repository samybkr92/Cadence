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
      { name: 'Dashboard', href: '/app', color: '#e4e4e7', icon: LayoutDashboard },
    ],
  },
  {
    title: 'Schedule',
    items: [
      { name: 'Tasks', href: '/app/todos', color: '#60a5fa', icon: CheckSquare },
      { name: 'Study', href: '/app/study', color: '#a78bfa', icon: GraduationCap },
      { name: 'Habits', href: '/app/habits', color: '#4ade80', icon: CalendarCheck },
    ],
  },
  {
    title: 'Health',
    items: [
      { name: 'Workouts', href: '/app/gym', color: '#fb7185', icon: Dumbbell },
      { name: 'Meals', href: '/app/meals', color: '#fb923c', icon: Utensils },
      { name: 'Groceries', href: '/app/groceries', color: '#facc15', icon: ShoppingCart },
    ],
  },
  {
    title: 'Knowledge',
    items: [
      { name: 'Skills', href: '/app/skills', color: '#38bdf8', icon: Cpu },
      { name: 'Reading List', href: '/app/books', color: '#f472b6', icon: BookOpen },
      { name: 'Ideas', href: '/app/ideas', color: '#fde047', icon: Lightbulb },
    ],
  },
  {
    title: 'Finance & Goals',
    items: [
      { name: 'Budget', href: '/app/budget', color: '#34d399', icon: Wallet },
      { name: 'Wishlist', href: '/app/wishlist', color: '#c084fc', icon: Sparkles },
      { name: 'Watchlist', href: '/app/movies', color: '#f87171', icon: Film },
      { name: 'Goals', href: '/app/goals', color: '#fbbf24', icon: Target },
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
    <aside className="w-[288px] h-full bg-[#050506] border-r border-white/[0.05] flex flex-col shrink-0 select-none z-20">
      {/* Brand Header */}
      <div className="h-[72px] px-5 flex items-center justify-between">
        <Link href="/app" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-white/[0.14] to-white/[0.03] flex items-center justify-center transition group-hover:bg-white/[0.1]">
            <CadenceLogo className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="text-[17px] font-semibold tracking-tight text-white">
              Cadence
            </div>
            <div className="text-xs text-zinc-500">
              Personal OS
            </div>
          </div>
        </Link>

        <button
          onClick={onOpenCommandPalette}
          title="Search & Quick Actions (Cmd+K)"
          className="w-9 h-9 rounded-full bg-white/[0.05] hover:bg-white/[0.1] flex items-center justify-center text-zinc-400 hover:text-white transition"
        >
          <Search className="w-4 h-4" strokeWidth={2} />
        </button>
      </div>

      {/* Navigation Groups */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-6">
        {NAV_GROUPS.map((group) => (
          <div key={group.title} className="space-y-1">
            <div className="px-3 text-xs font-medium text-zinc-500 mb-1.5">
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
                    className={`flex items-center gap-3 px-2 py-1.5 rounded-2xl text-[14px] font-medium transition-colors ${
                      isActive
                        ? 'bg-white/[0.07] text-white'
                        : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.04]'
                    }`}
                  >
                    <span
                      className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition"
                      style={{
                        background: isActive ? item.color : `${item.color}1f`,
                        color: isActive ? '#0a0a0a' : item.color,
                      }}
                    >
                      <Icon className="w-4 h-4" strokeWidth={2} />
                    </span>
                    <span className="truncate">{item.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Utility Dock: Currency Picker & Backup */}
      <div className="p-3 m-3 rounded-3xl bg-white/[0.03] border border-white/[0.05] space-y-1">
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

