'use client';

import React, { useState } from 'react';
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
          <main className="flex-1 h-full overflow-y-auto overflow-x-hidden flex flex-col bg-[#0b0c10]">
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

