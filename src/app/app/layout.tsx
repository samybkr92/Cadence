'use client';

import React, { useState, useEffect } from 'react';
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
  const [bgWallpaper, setBgWallpaper] = useState<string>('');

  useEffect(() => {
    try {
      const saved = localStorage.getItem('cadence_workspace_bg');
      if (saved) setBgWallpaper(saved);
    } catch (e) {}

    const handleBgChange = (e: any) => {
      const url = e?.detail?.url || '';
      setBgWallpaper(url);
    };

    window.addEventListener('cadence:bg-change', handleBgChange);
    return () => {
      window.removeEventListener('cadence:bg-change', handleBgChange);
    };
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

  const mainStyle: React.CSSProperties = bgWallpaper
    ? {
        backgroundImage: `linear-gradient(rgba(11, 12, 16, 0.88), rgba(11, 12, 16, 0.94)), url('${bgWallpaper}')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
      }
    : {
        backgroundColor: '#0b0c10',
      };

  return (
    <CurrencyProvider>
      <ThemeProvider>
        <div className="w-screen h-screen overflow-hidden flex bg-[#09090b] text-zinc-100">
          {/* Full-Height Left Navigation Sidebar */}
          <AppSidebar
            onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
            onExportBackup={handleExportBackup}
          />

          {/* Full-Width Main Workspace Surface (Edge-to-Edge, zero margin chaos) */}
          <main
            style={mainStyle}
            className="flex-1 h-full overflow-y-auto overflow-x-hidden flex flex-col transition-all duration-300"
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
