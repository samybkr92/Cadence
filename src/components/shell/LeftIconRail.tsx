'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutGrid,
  Dumbbell,
  Activity,
  Palette,
  Command,
  Download,
  Upload,
} from 'lucide-react';
import { CadenceLogo } from './CadenceLogo';

interface LeftIconRailProps {
  onOpenCommandPalette: () => void;
  onOpenWallpaperStudio: () => void;
  onExportBackup?: () => void;
  onImportBackup?: () => void;
}

export const LeftIconRail: React.FC<LeftIconRailProps> = ({
  onOpenCommandPalette,
  onOpenWallpaperStudio,
  onExportBackup,
  onImportBackup,
}) => {
  const pathname = usePathname();

  const navItems = [
    {
      href: '/app',
      label: 'Life Planner',
      icon: LayoutGrid,
      active: pathname === '/app',
    },
    {
      href: '/app/gym',
      label: 'Gym Hub',
      icon: Dumbbell,
      active: pathname === '/app/gym',
    },
    {
      href: '/app/matrix',
      label: 'Telemetry Bento',
      icon: Activity,
      active: pathname === '/app/matrix',
    },
  ];

  return (
    <aside className="w-16 h-full bg-[#050507] border-r border-white/10 flex flex-col items-center justify-between py-6 z-30 select-none">
      {/* Top: Cadence Emblem */}
      <div className="flex flex-col items-center gap-6">
        <Link
          href="/"
          title="Return to Landing"
          className="w-10 h-10 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center transition-all group"
        >
          <CadenceLogo className="w-5 h-5 transition-transform group-hover:scale-105" />
        </Link>

        {/* View Switcher Icons */}
        <nav className="flex flex-col items-center gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                title={item.label}
                className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                  item.active
                    ? 'bg-white text-black shadow-lg shadow-white/10'
                    : 'text-zinc-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4" strokeWidth={1.75} />
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Middle: Actions */}
      <div className="flex flex-col items-center gap-2">
        <button
          onClick={onOpenCommandPalette}
          title="Command Palette (Cmd+K)"
          className="w-10 h-10 rounded-xl text-zinc-400 hover:text-white hover:bg-white/5 flex items-center justify-center transition-colors"
        >
          <Command className="w-4 h-4" strokeWidth={1.75} />
        </button>

        <button
          onClick={onOpenWallpaperStudio}
          title="Wallpaper Studio (50 Presets)"
          className="w-10 h-10 rounded-xl text-zinc-400 hover:text-white hover:bg-white/5 flex items-center justify-center transition-colors"
        >
          <Palette className="w-4 h-4" strokeWidth={1.75} />
        </button>

        {onExportBackup && (
          <button
            onClick={onExportBackup}
            title="Export JSON Backup"
            className="w-10 h-10 rounded-xl text-zinc-500 hover:text-zinc-300 hover:bg-white/5 flex items-center justify-center transition-colors"
          >
            <Download className="w-4 h-4" strokeWidth={1.75} />
          </button>
        )}
      </div>

      {/* Bottom: Status dot */}
      <div className="flex flex-col items-center gap-2">
        <div
          title="System Online // Local SQLite"
          className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-sm shadow-emerald-400/50"
        />
        <span className="text-[9px] font-mono text-zinc-600 uppercase tracking-tighter">
          v1.0
        </span>
      </div>
    </aside>
  );
};

