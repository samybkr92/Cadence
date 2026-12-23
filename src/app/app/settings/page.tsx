'use client';

import React from 'react';
import { PageCover } from '@/components/notion/PageCover';
import { SettingsStudio } from '@/components/shell/AppearancePanel';

export default function SettingsPage() {
  return (
    <div className="w-full min-h-full p-4 sm:p-6 lg:p-10 max-w-7xl mx-auto flex flex-col gap-6">
      <PageCover
        pageId="settings"
        title="Settings"
        subtitle="Customize every detail of your workspace."
      />
      <SettingsStudio fullPage />
    </div>
  );
}
