'use client';

import React, { useEffect, useState } from 'react';
import { startSync } from '@/lib/sync';
import { useAppearance } from '@/lib/appearance';
import { AppSidebar } from '@/components/shell/AppSidebar';
import { CommandPalette } from '@/components/shell/CommandPalette';
import { CurrencyProvider } from '@/context/CurrencyContext';
import { ThemeProvider } from '@/context/ThemeContext';

export default function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState<boolean>(false);
  const [user, setUser] = useState<{ id: string; email: string } | null>(null);
  useAppearance();

  useEffect(() => {
    startSync().then(async (u) => {
      if (u) return setUser(u);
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
      <div className="w-screen h-screen flex items-center justify-center bg-black">
        <div className="w-6 h-6 rounded-full border-2 border-white/15 border-t-white animate-spin" aria-label="Loading" />
      </div>
    );
  }

  return (
    <CurrencyProvider>
      <ThemeProvider>
        <div className="w-screen h-screen overflow-hidden flex bg-black text-zinc-100">
          {/* Full-Height Left Navigation Sidebar */}
          <AppSidebar
            onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
            onExportBackup={handleExportBackup}
            userEmail={user.email}
          />

          <main
            className="cad-workspace flex-1 h-full overflow-y-auto overflow-x-hidden flex flex-col transition-all duration-300"
          >
            {children}
          </main>

          {/* Command Palette (Cmd+K) */}
          <CommandPalette
            isOpen={isCommandPaletteOpen}
            onClose={() => setIsCommandPaletteOpen(false)}
            onQuickCreate={handleQuickCreate}
          />
        </div>
      </ThemeProvider>
    </CurrencyProvider>
  );
}
