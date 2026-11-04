'use client';

import React, { useEffect, useState } from 'react';
import { startSync } from '@/lib/sync';
import { useAppearance } from '@/lib/appearance';
import { AppSidebar } from '@/components/shell/AppSidebar';
import { CommandPalette } from '@/components/shell/CommandPalette';
import { CurrencyProvider } from '@/context/CurrencyContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { UserProvider, type AppUser } from '@/context/UserContext';
import { CadenceLogo } from '@/components/shell/CadenceLogo';
import { Menu, Search } from 'lucide-react';
import Link from 'next/link';

export default function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState<boolean>(false);
  const [user, setUser] = useState<AppUser | null>(null);
  const [navOpen, setNavOpen] = useState(false);
  useAppearance();

  useEffect(() => {
    startSync().then(async (u) => {
      if (u) return setUser({ ...u, name: u.name || '' });
      // Session missing or expired: clear the cookie and go to sign in
      await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
      window.location.href = `/login?next=${encodeURIComponent(window.location.pathname)}`;
    });
  }, []);

  const handleExportBackup = async () => {
    try {
      const res = await fetch('/api/export');
      const data = await res.json();
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `cadence_backup_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      alert('Failed to export backup');
    }
  };

  const handleQuickCreate = (module: string) => {
    window.dispatchEvent(
      new CustomEvent('cadence:quick-create', { detail: { module } })
    );
  };

  if (!user) {
    return (
      <div className="w-full h-[100dvh] flex items-center justify-center bg-black">
        <div className="w-6 h-6 rounded-full border-2 border-white/15 border-t-white animate-spin" aria-label="Loading" />
      </div>
    );
  }

  return (
    <UserProvider user={user} onChange={setUser}>
    <CurrencyProvider>
      <ThemeProvider>
        <div className="w-full h-[100dvh] overflow-hidden flex bg-black text-zinc-100">
          <AppSidebar
            onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
            onExportBackup={handleExportBackup}
            userEmail={user.email}
            open={navOpen}
            onClose={() => setNavOpen(false)}
          />

          <div className="flex-1 min-w-0 h-full flex flex-col">
            {/* Phone and tablet top bar */}
            <header className="lg:hidden shrink-0 h-14 px-3 flex items-center justify-between border-b border-white/[0.06] bg-black/80 backdrop-blur-md z-20">
              <button onClick={() => setNavOpen(true)} aria-label="Open menu" className="w-10 h-10 rounded-xl flex items-center justify-center text-zinc-300 hover:bg-white/[0.06]">
                <Menu className="w-5 h-5" />
              </button>
              <Link href="/app" className="flex items-center gap-2">
                <CadenceLogo className="w-6 h-6" />
                <span className="text-[15px] font-semibold tracking-tight">Cadence</span>
              </Link>
              <button onClick={() => setIsCommandPaletteOpen(true)} aria-label="Search" className="w-10 h-10 rounded-xl flex items-center justify-center text-zinc-300 hover:bg-white/[0.06]">
                <Search className="w-5 h-5" />
              </button>
            </header>

            <main className="cad-workspace flex-1 min-h-0 overflow-y-auto overflow-x-hidden flex flex-col">
              {children}
            </main>
          </div>

          <CommandPalette
            isOpen={isCommandPaletteOpen}
            onClose={() => setIsCommandPaletteOpen(false)}
            onQuickCreate={handleQuickCreate}
          />
        </div>
      </ThemeProvider>
    </CurrencyProvider>
    </UserProvider>
  );
}
