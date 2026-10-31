'use client';

import React, { useState, useEffect } from 'react';
import { DitheredWallpaper } from '@/components/canvas/DitheredWallpaper';
import { LeftIconRail } from '@/components/shell/LeftIconRail';
import { CommandPalette } from '@/components/shell/CommandPalette';
import { WallpaperStudioModal } from '@/components/shell/WallpaperStudioModal';

export default function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [wallpaperId, setWallpaperId] = useState<number>(1);
  const [isWallpaperModalOpen, setIsWallpaperModalOpen] = useState<boolean>(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState<boolean>(false);

  // Fetch initial preferences
  useEffect(() => {
    fetch('/api/preferences')
      .then((res) => res.json())
      .then((data) => {
        if (data && data.wallpaperId) {
          setWallpaperId(data.wallpaperId);
        }
      })
      .catch(() => {});
  }, []);

  const handleSelectWallpaper = async (id: number) => {
    setWallpaperId(id);
    try {
      await fetch('/api/preferences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ wallpaperId: id }),
      });
    } catch (e) {}
  };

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
    // Dispatch custom event for views to listen to
    window.dispatchEvent(
      new CustomEvent('cadence:quick-create', { detail: { module } })
    );
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden flex items-center justify-center p-3 sm:p-5 select-none bg-[#050507]">
      {/* 50 Bayer Dithered Wallpaper Canvas Engine */}
      <DitheredWallpaper wallpaperId={wallpaperId} />

      {/* Rounded Black Outer Frame (.cadence-shell) */}
      <div className="relative z-10 w-full h-full max-w-[1720px] max-h-[960px] cadence-shell flex overflow-hidden">
        {/* Left Vertical Black Icon Rail */}
        <LeftIconRail
          onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
          onOpenWallpaperStudio={() => setIsWallpaperModalOpen(true)}
          onExportBackup={handleExportBackup}
        />

        {/* Main Work Surface */}
        <div className="flex-1 h-full overflow-y-auto overflow-x-hidden flex flex-col bg-black/40">
          {children}
        </div>
      </div>

      {/* Wallpaper Studio Modal */}
      <WallpaperStudioModal
        isOpen={isWallpaperModalOpen}
        onClose={() => setIsWallpaperModalOpen(false)}
        currentWallpaperId={wallpaperId}
        onSelectWallpaper={handleSelectWallpaper}
      />

      {/* Command Palette (Cmd+K) */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onOpenWallpaperStudio={() => setIsWallpaperModalOpen(true)}
        onQuickCreate={handleQuickCreate}
      />
    </div>
  );
}

