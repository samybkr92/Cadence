'use client';

import React, { Suspense } from 'react';
import { PageCover } from '@/components/notion/PageCover';
import { SettingsStudio } from '@/components/shell/AppearancePanel';

export default function SettingsPage() {
  return (
    <div className="w-full min-h-full p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto flex flex-col gap-5">
      <PageCover
        pageId="settings"
        title="Settings"
        subtitle="One place for appearance, preferences, plan & billing, and backups."
      />
      <Suspense fallback={<div className="p-8 text-sm text-zinc-500">Loading settings…</div>}>
        <SettingsStudio fullPage />
      </Suspense>
    </div>
  );
}
