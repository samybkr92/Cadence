'use client';

import React, { useRef, useState } from 'react';
import {
  X,
  RotateCcw,
  Sparkles,
  Palette,
  LayoutPanelLeft,
  Type,
  Wand2,
  SlidersHorizontal,
  Database,
  Search,
  Check,
  Copy,
  Download,
  Upload,
  RefreshCw,
  Eye,
  EyeOff,
  Crown,
  Shuffle,
  Save,
  Trash2,
  Keyboard,
} from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ACCENTS,
  BACKGROUNDS,
  SHAPES,
  TEXT_SCALES,
  THEME_PRESETS,
  useAppearance,
  getSavedThemes,
  saveCustomTheme,
  deleteCustomTheme,
  randomAppearancePatch,
  type SavedTheme,
  type Appearance,
  type Background,
  type BorderStyle,
  type CardStyle,
  type CellGap,
  type CellShape,
  type ColorMode,
  type ContentWidth,
  type DateFormat,
  type Density,
  type FontChoice,
  type GlowLevel,
  type HeaderScale,
  type HeadingFontChoice,
  type HeadingWeight,
  type IconStyle,
  type LetterSpacing,
  type LineHeight,
  type MotionLevel,
  type Pattern,
  type ScrollbarStyle,
  type ShadowDepth,
  type Shape,
  type SidebarPosition,
  type SidebarStyle,
  type SidebarWidth,
  type TextSize,
  type TimeFormat,
  type WeekStart,
} from '@/lib/appearance';
import { useCurrency, CURRENCIES } from '@/context/CurrencyContext';
import { useUser } from '@/context/UserContext';
import { forceSync, getLastSyncedAt, restoreSnapshot } from '@/lib/sync';
import { getHiddenModules, setHiddenModules } from '@/lib/customPages';
import { usePlan } from '@/lib/billing';
import { BillingPanel } from '@/components/billing/BillingPanel';

type TabId = 'themes' | 'colors' | 'layout' | 'typography' | 'effects' | 'preferences' | 'billing' | 'data';

const TABS: {
  id: TabId;
  label: string;
  desc: string;
  group: 'Appearance' | 'Workspace' | 'Account';
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'themes', label: 'Themes', desc: 'One-click presets, saved theme slots, and theme JSON import/export.', group: 'Appearance', icon: Sparkles },
  { id: 'colors', label: 'Colors & Cards', desc: 'Color mode, accents, background, card style, borders, blur, glow, and radius.', group: 'Appearance', icon: Palette },
  { id: 'layout', label: 'Layout & Sidebar', desc: 'Sidebar side, width, icon style, content width, density, and visible modules.', group: 'Appearance', icon: LayoutPanelLeft },
  { id: 'typography', label: 'Typography', desc: 'Fonts, heading weight, text scale, line height, and letter spacing.', group: 'Appearance', icon: Type },
  { id: 'effects', label: 'Effects & Motion', desc: 'Background patterns, custom wallpaper, motion level, and scrollbars.', group: 'Appearance', icon: Wand2 },
  { id: 'preferences', label: 'Preferences', desc: 'Currency, date/time format, focus timer defaults, and keyboard shortcuts.', group: 'Workspace', icon: SlidersHorizontal },
  { id: 'billing', label: 'Plan & Billing', desc: '15-day free trial, Basic/Student/Pro plans, and global + Algerian payment methods.', group: 'Account', icon: Crown },
  { id: 'data', label: 'Account & Data', desc: 'Display name, cloud sync status, JSON backups, and factory reset.', group: 'Account', icon: Database },
];

const TAB_GROUPS: ('Appearance' | 'Workspace' | 'Account')[] = ['Appearance', 'Workspace', 'Account'];

const TAB_KEYWORDS: Record<TabId, string[]> = {
  themes: ['theme', 'preset', 'palette', 'json', 'import', 'export', 'share', 'look', 'dark', 'oled', 'nord', 'dracula', 'rose'],
  colors: ['color', 'colour', 'accent', 'secondary', 'background', 'bg', 'card', 'surface', 'tint', 'opacity', 'border', 'glow', 'radius', 'shape', 'round', 'sharp', 'pill'],
  layout: ['layout', 'sidebar', 'width', 'compact', 'nav', 'navigation', 'group', 'icon', 'density', 'content', 'module', 'hide', 'show', 'floating', 'habit', 'cell', 'gap'],
  typography: ['font', 'typography', 'heading', 'text', 'size', 'scale', 'line', 'height', 'spacing', 'uppercase', 'label', 'tabular', 'numbers', 'mono', 'inter', 'grotesk', 'jakarta'],
  effects: ['effect', 'pattern', 'dots', 'grid', 'lines', 'aurora', 'vignette', 'motion', 'animation', 'reduced', 'hover', 'lift', 'scrollbar', 'cell', 'shape', 'gap'],
  preferences: ['preference', 'currency', 'money', 'time', 'format', '12h', '24h', 'clock', 'seconds', 'week', 'start', 'date', 'focus', 'timer', 'pomodoro', 'break', 'sound', 'chime', 'delete', 'confirm', 'default', 'route'],
  billing: ['plan', 'billing', 'price', 'pricing', 'basic', 'pro', 'student', 'trial', '15', 'dzd', 'usd', 'upgrade', 'subscribe', 'subscription', 'stripe', 'chargily', 'edahabia', 'cib', 'baridimob', 'ccp', 'paypal', 'crypto', 'payment', 'cancel', 'annual', 'monthly'],
  data: ['account', 'data', 'sync', 'backup', 'restore', 'export', 'import', 'json', 'reset', 'profile', 'name', 'cloud'],
};

const ALL_MODULES = [
  { href: '/app/todos', label: 'Tasks' },
  { href: '/app/habits', label: 'Habits' },
  { href: '/app/goals', label: 'Goals' },
  { href: '/app/study', label: 'Study' },
  { href: '/app/skills', label: 'Skills' },
  { href: '/app/books', label: 'Reading' },
  { href: '/app/gym', label: 'Workouts' },
  { href: '/app/meals', label: 'Meals' },
  { href: '/app/groceries', label: 'Groceries' },
  { href: '/app/budget', label: 'Budget' },
  { href: '/app/wishlist', label: 'Wishlist' },
  { href: '/app/ideas', label: 'Ideas' },
  { href: '/app/movies', label: 'Watchlist' },
];

function Section({ title, desc, children }: { title: string; desc?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl bg-white/[0.025] border border-white/[0.07] p-4 space-y-3">
      <div>
        <h3 className="text-sm font-semibold text-white">{title}</h3>
        {desc && <p className="text-xs text-zinc-500 mt-0.5">{desc}</p>}
      </div>
      {children}
    </section>
  );
}

function Segmented<T extends string>({
  value,
  options,
  onChange,
  cols,
}: {
  value: T;
  options: { id: T; label: string; preview?: React.ReactNode }[];
  onChange: (v: T) => void;
  cols?: number;
}) {
  return (
    <div
      className="grid gap-1.5"
      style={{
        gridTemplateColumns: `repeat(auto-fit, minmax(${cols && cols >= 5 ? '82px' : '96px'}, 1fr))`,
      }}
    >
      {options.map((o) => (
        <button
          type="button"
          key={o.id}
          onClick={() => onChange(o.id)}
          className={`flex flex-col items-center justify-center gap-1.5 px-2.5 py-2.5 rounded-xl border text-xs font-medium transition ${
            value === o.id
              ? 'border-white/40 bg-white/[0.12] text-white'
              : 'border-white/[0.06] bg-black/25 text-zinc-400 hover:text-white hover:bg-white/[0.06]'
          }`}
        >
          {o.preview}
          <span className="truncate max-w-full">{o.label}</span>
        </button>
      ))}
    </div>
  );
}

function ToggleRow({
  label,
  desc,
  checked,
  onChange,
}: {
  label: string;
  desc?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="w-full flex items-center justify-between gap-4 py-1.5 text-left group"
    >
      <div>
        <div className="text-xs font-medium text-zinc-200 group-hover:text-white transition">{label}</div>
        {desc && <div className="text-[11px] text-zinc-500">{desc}</div>}
      </div>
      <span
        className={`w-10 h-6 rounded-full p-0.5 transition shrink-0 flex items-center ${
          checked ? 'justify-end' : 'justify-start bg-white/10'
        }`}
        style={checked ? { background: 'var(--accent)' } : undefined}
      >
        <span className="w-5 h-5 rounded-full bg-white shadow-sm" />
      </span>
    </button>
  );
}

function SliderRow({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (v: number) => void;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-zinc-300 font-medium">{label}</span>
        <span className="text-zinc-400 tabular-nums">{value}{unit}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full cad-slider"
      />
    </div>
  );
}

export function SettingsStudio({ onClose, fullPage = false }: { onClose?: () => void; fullPage?: boolean }) {
  const { appearance: a, update, applyPreset, reset } = useAppearance();
  const { currency, setCurrencyCode } = useCurrency();
  const { user, setName } = useUser();
  const searchParams = useSearchParams();
  const { planDef, status: billingStatus, trialDaysLeft } = usePlan();

  const [tab, setTab] = useState<TabId>('themes');
  const [query, setQuery] = useState('');
  const [nameDraft, setNameDraft] = useState(user.name || '');
  const [nameSaved, setNameSaved] = useState(false);
  const [hidden, setHidden] = useState<string[]>(() => (typeof window !== 'undefined' ? getHiddenModules() : []));
  const [syncing, setSyncing] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [themeJson, setThemeJson] = useState('');
  const [showThemeImport, setShowThemeImport] = useState(false);
  const [savedThemes, setSavedThemes] = useState<SavedTheme[]>([]);
  const [themeNameDraft, setThemeNameDraft] = useState('');
  const [savingChanges, setSavingChanges] = useState(false);
  const [savedSnapshot, setSavedSnapshot] = useState<{
    appearance: Appearance;
    currencyCode: string;
    hidden: string[];
  } | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const themeFileRef = useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    setSavedThemes(getSavedThemes());
  }, []);

  // Capture initial confirmed baseline once mounted so live edits can be previewed and explicitly confirmed or discarded
  React.useEffect(() => {
    setSavedSnapshot((prev) =>
      prev ?? {
        appearance: a,
        currencyCode: currency.code,
        hidden: typeof window !== 'undefined' ? getHiddenModules() : [],
      }
    );
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const changedCount = React.useMemo(() => {
    if (!savedSnapshot) return 0;
    let count = 0;
    const keys = Object.keys(a) as (keyof Appearance)[];
    for (const k of keys) {
      if (a[k] !== savedSnapshot.appearance[k]) count++;
    }
    if (currency.code !== savedSnapshot.currencyCode) count++;
    if (JSON.stringify([...hidden].sort()) !== JSON.stringify([...savedSnapshot.hidden].sort())) count++;
    return count;
  }, [a, currency.code, hidden, savedSnapshot]);

  const isDirty = changedCount > 0;

  const handleConfirmChanges = async () => {
    setSavingChanges(true);
    setHiddenModules(hidden);
    const snapshot = {
      appearance: { ...a },
      currencyCode: currency.code,
      hidden: [...hidden],
    };
    setSavedSnapshot(snapshot);
    await forceSync().catch(() => {});
    setSavingChanges(false);
    flash('Changes confirmed & saved');
  };

  const handleDiscardChanges = () => {
    if (!savedSnapshot) return;
    update(savedSnapshot.appearance);
    setCurrencyCode(savedSnapshot.currencyCode);
    setHidden(savedSnapshot.hidden);
    setHiddenModules(savedSnapshot.hidden);
    flash('Unsaved changes discarded');
  };

  React.useEffect(() => {
    setNameDraft(user.name || '');
  }, [user.name]);

  React.useEffect(() => {
    const t = searchParams?.get('tab') as TabId | null;
    if (t && TABS.some((x) => x.id === t)) {
      setTab(t);
    }
    if (searchParams?.get('checkout') === 'success') {
      flash('Subscription updated — thank you!');
    }
  }, [searchParams]); // eslint-disable-line react-hooks/exhaustive-deps

  React.useEffect(() => {
    if (!onClose) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const flash = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(''), 2500);
  };

  const handleSaveThemeSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!themeNameDraft.trim()) return;
    setSavedThemes(saveCustomTheme(themeNameDraft.trim(), a));
    setThemeNameDraft('');
    flash('Saved theme slot');
  };

  const handleDownloadThemeFile = () => {
    const blob = new Blob([JSON.stringify(a, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cadence-theme-${a.presetId || 'custom'}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    flash('Theme file downloaded');
  };

  const handleImportThemeFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as Partial<Appearance>;
      if (!parsed || typeof parsed !== 'object') throw new Error('Invalid');
      update({ ...parsed, presetId: 'custom' });
      flash('Theme file applied');
    } catch {
      flash('Invalid theme JSON file');
    } finally {
      if (themeFileRef.current) themeFileRef.current.value = '';
    }
  };

  const toggleModule = (href: string) => {
    const next = hidden.includes(href) ? hidden.filter((h) => h !== href) : [...hidden, href];
    setHidden(next);
    setHiddenModules(next);
  };

  const handleCopyTheme = async () => {
    const payload = JSON.stringify(a, null, 2);
    try {
      await navigator.clipboard.writeText(payload);
      flash('Theme JSON copied');
    } catch {
      setThemeJson(payload);
      setShowThemeImport(true);
    }
  };

  const handleImportTheme = () => {
    try {
      const parsed = JSON.parse(themeJson) as Partial<Appearance>;
      if (!parsed || typeof parsed !== 'object') throw new Error('Invalid JSON');
      update(parsed);
      setThemeJson('');
      setShowThemeImport(false);
      flash('Theme applied');
    } catch {
      flash('Invalid theme JSON');
    }
  };

  const handleExportBackup = async () => {
    try {
      const res = await fetch('/api/export');
      const data = await res.json();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `cadence_backup_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      flash('Backup downloaded');
    } catch {
      flash('Backup export failed');
    }
  };

  const handleRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const snapshot = parsed?.workspace || parsed?.snapshot || (typeof parsed === 'object' ? parsed : null);
      if (!snapshot || typeof snapshot !== 'object') throw new Error('Invalid backup');
      await restoreSnapshot(snapshot);
      flash('Backup restored — reloading...');
      setTimeout(() => window.location.reload(), 600);
    } catch {
      flash('Could not read backup file');
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handleForceSync = async () => {
    setSyncing(true);
    await forceSync();
    setSyncing(false);
    flash('Workspace synced');
  };

  const q = query.trim().toLowerCase();
  const visibleTabs = q
    ? TABS.filter(
        (t) =>
          t.label.toLowerCase().includes(q) ||
          TAB_KEYWORDS[t.id].some((kw) => kw.includes(q))
      )
    : TABS;

  const activeVisibleTab =
    visibleTabs.length > 0 && !visibleTabs.some((t) => t.id === tab)
      ? visibleTabs[0].id
      : tab;

  const lastSynced = typeof window !== 'undefined' ? getLastSyncedAt() : null;

  const content = (
    <div
      className={
        fullPage
          ? 'w-full flex flex-col lg:flex-row gap-5 items-start'
          : 'w-full max-w-5xl h-[88vh] max-h-[840px] rounded-[28px] bg-[#0b0b0f] border border-white/[0.1] overflow-hidden flex flex-col shadow-2xl'
      }
      onClick={(e) => e.stopPropagation()}
    >
      {/* Top header (modal only) */}
      {!fullPage && (
        <div className="shrink-0 px-6 py-4 border-b border-white/[0.07] flex items-center justify-between gap-4 bg-black/40">
          <div>
            <h2 className="text-lg font-semibold text-white">Settings & Parameters</h2>
            <p className="text-xs text-zinc-500">Every change applies live and syncs to your account.</p>
          </div>
          <div className="flex items-center gap-2">
            {statusMsg && (
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/25 text-[11px] text-emerald-300">
                {statusMsg}
              </span>
            )}
            <button
              type="button"
              onClick={reset}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs text-zinc-400 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] transition"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close settings"
              className="p-2 rounded-full text-zinc-400 hover:text-white hover:bg-white/[0.08] transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <div className={`flex-1 min-w-0 w-full flex flex-col lg:flex-row ${fullPage ? 'gap-5 items-start' : 'min-h-0'}`}>
        {/* Left Navigation Rail (grouped & calm) */}
        <nav
          className={
            fullPage
              ? 'w-full lg:w-64 shrink-0 lg:sticky lg:top-6 rounded-2xl bg-white/[0.025] border border-white/[0.07] p-3.5 flex flex-col gap-3.5'
              : 'lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-white/[0.06] bg-black/25 p-3.5 flex flex-col gap-3.5'
          }
        >
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              value={query}
              onChange={(e) => {
                const nextQ = e.target.value;
                setQuery(nextQ);
                const lower = nextQ.trim().toLowerCase();
                if (lower) {
                  const first = TABS.find(
                    (t) =>
                      t.label.toLowerCase().includes(lower) ||
                      TAB_KEYWORDS[t.id].some((kw) => kw.includes(lower))
                  );
                  if (first) setTab(first.id);
                }
              }}
              placeholder="Find a setting..."
              className="w-full pl-8 pr-3 py-2 rounded-xl bg-black/35 border border-white/[0.08] text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-white/25"
            />
          </div>

          <div className="flex lg:flex-col gap-3 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0">
            {TAB_GROUPS.map((group) => {
              const items = visibleTabs.filter((t) => t.group === group);
              if (!items.length) return null;
              return (
                <div key={group} className="flex lg:flex-col gap-1 shrink-0">
                  <div className="hidden lg:block px-3 pb-1 text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
                    {group}
                  </div>
                  {items.map((t) => {
                    const Icon = t.icon;
                    const active = activeVisibleTab === t.id;
                    return (
                      <button
                        type="button"
                        key={t.id}
                        onClick={() => setTab(t.id)}
                        className={`shrink-0 flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition text-left ${
                          active
                            ? 'bg-white/[0.11] text-white'
                            : 'text-zinc-400 hover:text-white hover:bg-white/[0.05]'
                        }`}
                      >
                        <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : t.id === 'billing' ? 'text-amber-400' : 'text-zinc-500'}`} />
                        <span className="whitespace-nowrap flex-1">{t.label}</span>
                        {t.id === 'billing' && (
                          <span className="hidden lg:inline text-[9px] px-1.5 py-0.5 rounded-full bg-amber-400/15 text-amber-300 border border-amber-400/25">
                            {billingStatus === 'trialing' ? `${trialDaysLeft}d` : planDef.name}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              );
            })}
            {visibleTabs.length === 0 && (
              <div className="px-3 py-2 text-xs text-zinc-500">No matching settings.</div>
            )}
          </div>

          {fullPage && (
            <div className="hidden lg:flex flex-col gap-2 pt-2 border-t border-white/[0.06]">
              <button
                type="button"
                onClick={handleConfirmChanges}
                disabled={savingChanges || !isDirty}
                className={`w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                  isDirty
                    ? 'bg-white text-black hover:bg-zinc-200'
                    : 'bg-white/[0.05] text-zinc-500 cursor-default'
                }`}
              >
                <Check className="w-3.5 h-3.5" />
                {savingChanges ? 'Saving...' : isDirty ? `Confirm changes (${changedCount})` : 'All changes saved'}
              </button>
              {isDirty && (
                <button
                  type="button"
                  onClick={handleDiscardChanges}
                  className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] text-zinc-400 hover:text-white bg-white/[0.03] hover:bg-white/[0.07] transition"
                >
                  Discard unsaved
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  reset();
                  flash('Reset preview — click Confirm changes to save');
                }}
                className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-[11px] text-zinc-400 hover:text-white hover:bg-white/[0.05] transition"
              >
                <RotateCcw className="w-3 h-3" /> Reset defaults
              </button>
            </div>
          )}
        </nav>

        {/* Main Panel Content */}
        <div className={`flex-1 min-w-0 w-full space-y-4 ${fullPage ? 'pb-24' : 'min-h-0 overflow-y-auto p-5 pb-24'}`}>
          {/* Clean Section Heading + Status / Confirm Action */}
          {(() => {
            const meta = TABS.find((t) => t.id === activeVisibleTab);
            if (!meta) return null;
            return (
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/[0.07]">
                <div className="min-w-0">
                  <div className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
                    {meta.group}
                  </div>
                  <h2 className="text-lg font-semibold text-white mt-0.5">{meta.label}</h2>
                  <p className="text-xs text-zinc-400 mt-0.5">{meta.desc}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {statusMsg && (
                    <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/25 text-[11px] text-emerald-300">
                      {statusMsg}
                    </span>
                  )}
                  {isDirty && (
                    <button
                      type="button"
                      onClick={handleDiscardChanges}
                      className="px-3 py-2 rounded-xl text-xs font-medium text-zinc-300 hover:text-white bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] transition"
                    >
                      Discard
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleConfirmChanges}
                    disabled={savingChanges || !isDirty}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition ${
                      isDirty
                        ? 'bg-white text-black hover:bg-zinc-200'
                        : 'bg-white/[0.06] text-zinc-500 border border-white/[0.06] cursor-default'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    {savingChanges ? 'Saving...' : isDirty ? 'Confirm changes' : 'Saved'}
                  </button>
                </div>
              </div>
            );
          })()}
          {/* Live Preview Banner on visual tabs — uses real .cad-card so every style slider shows live */}
          {(activeVisibleTab === 'themes' || activeVisibleTab === 'colors' || activeVisibleTab === 'typography' || activeVisibleTab === 'effects') && (
            <div className="cad-card p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold text-black shrink-0"
                  style={{ background: a.accent }}
                >
                  Ca
                </span>
                <div>
                  <div className="text-sm font-semibold text-white">Live preview card</div>
                  <div className="text-xs text-zinc-400">
                    {THEME_PRESETS.find((p) => p.id === a.presetId)?.name || 'Custom'} · {a.font} · {a.cardStyle} cards · {a.cardRadius}px radius
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full text-[11px] font-semibold text-black" style={{ background: a.accent }}>
                  Primary
                </span>
                <span className="px-3 py-1 rounded-full text-[11px] font-medium text-white border" style={{ borderColor: `${a.secondaryAccent}66`, background: `${a.secondaryAccent}22` }}>
                  Secondary
                </span>
              </div>
            </div>
          )}

          {/* TAB 1: THEMES */}
          {activeVisibleTab === 'themes' && (
            <>
              <Section title="Color mode" desc="Applies globally across every single page — Tasks, Habits, Study, Budget, Settings, and more.">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex-1 min-w-[220px]">
                    <Segmented<ColorMode>
                      value={a.colorMode}
                      onChange={(colorMode) =>
                        update({
                          colorMode,
                          background: colorMode === 'light' ? 'paper' : colorMode === 'dim' ? 'charcoal' : 'black',
                          presetId: 'custom',
                        })
                      }
                      cols={3}
                      options={[
                        { id: 'dark', label: 'Dark' },
                        { id: 'dim', label: 'Dim' },
                        { id: 'light', label: 'Light' },
                      ]}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      update(randomAppearancePatch());
                      flash('Randomized theme!');
                    }}
                    className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] border border-white/10 text-xs font-medium text-white transition"
                  >
                    <Shuffle className="w-3.5 h-3.5" /> Surprise me
                  </button>
                </div>
              </Section>

              <Section title="One-click themes (16 presets)" desc="Instantly switch colors, card surfaces, radius, typography, and background mood on every page.">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {THEME_PRESETS.map((preset) => {
                    const active = a.presetId === preset.id;
                    return (
                      <button
                        type="button"
                        key={preset.id}
                        onClick={() => {
                          applyPreset(preset);
                          flash(`Applied ${preset.name}`);
                        }}
                        className={`p-3 rounded-2xl border text-left transition ${
                          active
                            ? 'border-white/50 bg-white/[0.08]'
                            : 'border-white/[0.07] bg-black/25 hover:border-white/20 hover:bg-white/[0.04]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <div className="flex items-center gap-1">
                            {preset.swatches.map((hex, i) => (
                              <span
                                key={i}
                                className="w-4 h-4 rounded-full border border-white/15"
                                style={{ background: hex }}
                              />
                            ))}
                          </div>
                          {active && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                        </div>
                        <div className="text-xs font-semibold text-white">{preset.name}</div>
                        <div className="text-[11px] text-zinc-500 mt-0.5">{preset.subtitle}</div>
                      </button>
                    );
                  })}
                </div>
              </Section>

              <Section title="My saved themes" desc="Snapshot your current look into reusable theme slots (up to 8).">
                <form onSubmit={handleSaveThemeSlot} className="flex gap-2">
                  <input
                    value={themeNameDraft}
                    onChange={(e) => setThemeNameDraft(e.target.value)}
                    placeholder="Theme name (e.g. Late Night Study)..."
                    maxLength={32}
                    className="flex-1 px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-white/25"
                  />
                  <button
                    type="submit"
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-black text-xs font-semibold hover:bg-zinc-200 transition shrink-0"
                  >
                    <Save className="w-3.5 h-3.5" /> Save current
                  </button>
                </form>
                {savedThemes.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 pt-1">
                    {savedThemes.map((t) => (
                      <div key={t.id} className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-black/25 border border-white/[0.08]">
                        <button
                          type="button"
                          onClick={() => {
                            update({ ...t.appearance, presetId: 'custom' });
                            flash(`Applied "${t.name}"`);
                          }}
                          className="flex items-center gap-2 min-w-0 flex-1 text-left"
                        >
                          <span className="w-4 h-4 rounded-full shrink-0 border border-white/20" style={{ background: t.appearance.accent }} />
                          <span className="text-xs font-medium text-white truncate">{t.name}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setSavedThemes(deleteCustomTheme(t.id))}
                          aria-label="Delete saved theme"
                          className="p-1 text-zinc-500 hover:text-rose-400 transition shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </Section>

              <Section title="Share & backup theme JSON" desc="Copy, download, or import any Cadence theme.">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleCopyTheme}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.07] hover:bg-white/[0.12] text-xs font-medium text-white transition"
                  >
                    <Copy className="w-3.5 h-3.5" /> Copy JSON
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadThemeFile}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.07] hover:bg-white/[0.12] text-xs font-medium text-white transition"
                  >
                    <Download className="w-3.5 h-3.5" /> Download .json
                  </button>
                  <button
                    type="button"
                    onClick={() => themeFileRef.current?.click()}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-xs font-medium text-zinc-300 transition"
                  >
                    <Upload className="w-3.5 h-3.5" /> Upload .json
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowThemeImport((v) => !v)}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-xs font-medium text-zinc-300 transition"
                  >
                    Paste JSON
                  </button>
                  <input ref={themeFileRef} type="file" accept="application/json" className="hidden" onChange={handleImportThemeFile} />
                </div>
                {showThemeImport && (
                  <div className="space-y-2 pt-1">
                    <textarea
                      rows={4}
                      value={themeJson}
                      onChange={(e) => setThemeJson(e.target.value)}
                      placeholder='{"accent":"#60a5fa","background":"midnight",...}'
                      className="w-full bg-black/50 border border-white/15 rounded-xl p-3 text-xs font-mono text-zinc-200 focus:outline-none focus:border-white/30"
                    />
                    <button
                      type="button"
                      onClick={handleImportTheme}
                      className="px-4 py-1.5 rounded-full bg-white text-black text-xs font-semibold hover:bg-zinc-200 transition"
                    >
                      Apply JSON
                    </button>
                  </div>
                )}
              </Section>
            </>
          )}

          {/* TAB 2: COLORS & CARDS */}
          {activeVisibleTab === 'colors' && (
            <>
              <Section title="Accent colors" desc="Pick from curated swatches or choose any custom hex color.">
                <div className="flex flex-wrap items-center gap-2">
                  {ACCENTS.map((c) => (
                    <button
                      type="button"
                      key={c}
                      onClick={() => update({ accent: c, presetId: 'custom' })}
                      aria-label={`Accent ${c}`}
                      className={`w-7 h-7 rounded-full transition ${
                        a.accent.toLowerCase() === c.toLowerCase()
                          ? 'ring-2 ring-white ring-offset-2 ring-offset-[#0b0b0f] scale-110'
                          : 'hover:scale-110 opacity-85 hover:opacity-100'
                      }`}
                      style={{ background: c }}
                    />
                  ))}
                  <label className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.06] border border-white/10 text-[11px] text-zinc-300 cursor-pointer">
                    <input
                      type="color"
                      value={a.accent}
                      onChange={(e) => update({ accent: e.target.value, presetId: 'custom' })}
                      className="w-4 h-4 rounded bg-transparent border-0 cursor-pointer"
                    />
                    <span>Custom</span>
                  </label>
                </div>
                <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <label className="flex items-center gap-2 text-zinc-400">
                    <span>Secondary accent</span>
                    <input
                      type="color"
                      value={a.secondaryAccent}
                      onChange={(e) => update({ secondaryAccent: e.target.value, presetId: 'custom' })}
                      className="w-6 h-6 rounded bg-transparent border-0 cursor-pointer"
                    />
                    <span className="font-mono text-zinc-500">{a.secondaryAccent}</span>
                  </label>
                </div>
                <ToggleRow
                  label="Tint primary buttons with accent color"
                  desc="Apply your accent color to primary CTA buttons on every page"
                  checked={a.accentButtons}
                  onChange={(accentButtons) => update({ accentButtons })}
                />
              </Section>

              <Section title="Workspace background" desc="Deep dark tones and crisp light paper modes.">
                <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-6 gap-2">
                  {(Object.keys(BACKGROUNDS) as Exclude<Background, 'custom'>[]).map((id) => (
                    <button
                      type="button"
                      key={id}
                      onClick={() =>
                        update({
                          background: id,
                          colorMode: BACKGROUNDS[id].isLight ? 'light' : 'dark',
                          presetId: 'custom',
                        })
                      }
                      className={`p-2 rounded-xl border text-center transition ${
                        a.background === id ? 'border-white/50 bg-white/[0.06]' : 'border-white/[0.07] hover:border-white/20'
                      }`}
                    >
                      <span
                        className="block w-full h-7 rounded-lg border border-white/10 mb-1.5"
                        style={{ background: BACKGROUNDS[id].value }}
                      />
                      <span className="text-[11px] text-zinc-300 truncate block">{BACKGROUNDS[id].label}</span>
                    </button>
                  ))}
                  <label
                    className={`p-2 rounded-xl border text-center transition cursor-pointer ${
                      a.background === 'custom' ? 'border-white/50 bg-white/[0.06]' : 'border-white/[0.07] hover:border-white/20'
                    }`}
                  >
                    <input
                      type="color"
                      value={a.customBg}
                      onChange={(e) => update({ background: 'custom', customBg: e.target.value, presetId: 'custom' })}
                      className="w-full h-7 rounded-lg border border-white/10 mb-1.5 cursor-pointer bg-transparent"
                    />
                    <span className="text-[11px] text-zinc-300 block">Custom</span>
                  </label>
                </div>
              </Section>

              <Section title="Card style, borders, blur & glow" desc="Changes apply across every module card in the app.">
                <div className="space-y-4">
                  <Segmented<CardStyle>
                    value={a.cardStyle}
                    onChange={(cardStyle) => update({ cardStyle, presetId: 'custom' })}
                    cols={7}
                    options={[
                      { id: 'tinted', label: 'Tinted' },
                      { id: 'solid', label: 'Solid' },
                      { id: 'outline', label: 'Outline' },
                      { id: 'glass', label: 'Glass' },
                      { id: 'minimal', label: 'Minimal' },
                      { id: 'elevated', label: 'Elevated' },
                      { id: 'neon', label: 'Neon' },
                    ]}
                  />
                  <div className="grid sm:grid-cols-3 gap-4">
                    <div>
                      <div className="text-xs text-zinc-400 mb-1.5">Border style</div>
                      <Segmented<BorderStyle>
                        value={a.borderStyle}
                        onChange={(borderStyle) => update({ borderStyle, presetId: 'custom' })}
                        cols={5}
                        options={[
                          { id: 'none', label: 'None' },
                          { id: 'subtle', label: 'Subtle' },
                          { id: 'crisp', label: 'Crisp' },
                          { id: 'accent', label: 'Accent' },
                          { id: 'glow', label: 'Glow' },
                        ]}
                      />
                    </div>
                    <div>
                      <div className="text-xs text-zinc-400 mb-1.5">Shadow depth</div>
                      <Segmented<ShadowDepth>
                        value={a.shadowDepth}
                        onChange={(shadowDepth) => update({ shadowDepth })}
                        cols={3}
                        options={[
                          { id: 'none', label: 'None' },
                          { id: 'soft', label: 'Soft' },
                          { id: 'deep', label: 'Deep' },
                        ]}
                      />
                    </div>
                    <div>
                      <div className="text-xs text-zinc-400 mb-1.5">Card glow</div>
                      <Segmented<GlowLevel>
                        value={a.glowIntensity}
                        onChange={(glowIntensity) => update({ glowIntensity, presetId: 'custom' })}
                        cols={3}
                        options={[
                          { id: 'off', label: 'Off' },
                          { id: 'soft', label: 'Soft' },
                          { id: 'vivid', label: 'Vivid' },
                        ]}
                      />
                    </div>
                  </div>
                  <div className="grid sm:grid-cols-3 gap-4">
                    <SliderRow label="Color tint intensity" value={a.tintIntensity} min={0} max={100} unit="%" onChange={(tintIntensity) => update({ tintIntensity })} />
                    <SliderRow label="Surface opacity" value={a.surfaceOpacity} min={10} max={100} unit="%" onChange={(surfaceOpacity) => update({ surfaceOpacity })} />
                    <SliderRow label="Glass backdrop blur" value={a.backdropBlur} min={0} max={24} unit="px" onChange={(backdropBlur) => update({ backdropBlur })} />
                  </div>
                </div>
              </Section>

              <Section title="Corner radius & button shape" desc="Fine-tune card roundness, inner elements, and CTA button geometry.">
                <Segmented<Shape>
                  value={a.shape}
                  onChange={(shape) => update({ shape, cardRadius: SHAPES[shape].card, innerRadius: SHAPES[shape].inner, presetId: 'custom' })}
                  cols={4}
                  options={(Object.keys(SHAPES) as Shape[]).map((id) => ({
                    id,
                    label: SHAPES[id].label,
                    preview: <span className="w-8 h-5 border-2 border-current" style={{ borderRadius: SHAPES[id].inner / 2 }} />,
                  }))}
                />
                <div className="grid sm:grid-cols-2 gap-4 pt-1">
                  <SliderRow label="Card radius" value={a.cardRadius} min={0} max={36} unit="px" onChange={(cardRadius) => update({ cardRadius })} />
                  <SliderRow label="Inner radius" value={a.innerRadius} min={0} max={24} unit="px" onChange={(innerRadius) => update({ innerRadius })} />
                </div>
                <div className="pt-1">
                  <div className="text-xs text-zinc-400 mb-1.5">Primary button shape</div>
                  <Segmented<Shape>
                    value={a.buttonShape}
                    onChange={(buttonShape) => update({ buttonShape })}
                    cols={4}
                    options={[
                      { id: 'sharp', label: 'Sharp' },
                      { id: 'soft', label: 'Soft' },
                      { id: 'round', label: 'Round' },
                      { id: 'pill', label: 'Pill' },
                    ]}
                  />
                </div>
              </Section>
            </>
          )}

          {/* TAB 3: LAYOUT & SIDEBAR */}
          {activeVisibleTab === 'layout' && (
            <>
              <Section title="Sidebar appearance & position">
                <div className="space-y-3">
                  <Segmented<SidebarStyle>
                    value={a.sidebarStyle}
                    onChange={(sidebarStyle) => update({ sidebarStyle })}
                    cols={4}
                    options={[
                      { id: 'solid', label: 'Solid' },
                      { id: 'tinted', label: 'Tinted' },
                      { id: 'transparent', label: 'Glass' },
                      { id: 'floating', label: 'Floating' },
                    ]}
                  />
                  <div className="grid sm:grid-cols-3 gap-4">
                    <div>
                      <div className="text-xs text-zinc-400 mb-1.5">Sidebar side</div>
                      <Segmented<SidebarPosition>
                        value={a.sidebarPosition}
                        onChange={(sidebarPosition) => update({ sidebarPosition })}
                        cols={2}
                        options={[
                          { id: 'left', label: 'Left' },
                          { id: 'right', label: 'Right' },
                        ]}
                      />
                    </div>
                    <div>
                      <div className="text-xs text-zinc-400 mb-1.5">Sidebar width</div>
                      <Segmented<SidebarWidth>
                        value={a.sidebarWidth}
                        onChange={(sidebarWidth) => update({ sidebarWidth })}
                        cols={3}
                        options={[
                          { id: 'narrow', label: 'Narrow' },
                          { id: 'default', label: 'Default' },
                          { id: 'wide', label: 'Wide' },
                        ]}
                      />
                    </div>
                    <div>
                      <div className="text-xs text-zinc-400 mb-1.5">Icon style</div>
                      <Segmented<IconStyle>
                        value={a.iconStyle}
                        onChange={(iconStyle) => update({ iconStyle })}
                        cols={4}
                        options={[
                          { id: 'color', label: 'Color' },
                          { id: 'mono', label: 'Mono' },
                          { id: 'accent', label: 'Accent' },
                          { id: 'outline', label: 'Line' },
                        ]}
                      />
                    </div>
                  </div>
                  <div className="divide-y divide-white/[0.05]">
                    <ToggleRow label="Show group headers" desc="Display Plan, Learn, Health, Money, Personal titles" checked={a.showNavGroupTitles} onChange={(showNavGroupTitles) => update({ showNavGroupTitles })} />
                    <ToggleRow label="Compact sidebar items" desc="Tighter spacing so more modules fit without scrolling" checked={a.compactNav} onChange={(compactNav) => update({ compactNav })} />
                    <ToggleRow label="Show brand logo" desc="Display the Cadence icon mark next to the wordmark" checked={a.showBrandLogo} onChange={(showBrandLogo) => update({ showBrandLogo })} />
                    <ToggleRow label="Show sync status" desc="Display 'All changes saved' below your name in the sidebar" checked={a.showSyncStatus} onChange={(showSyncStatus) => update({ showSyncStatus })} />
                  </div>
                </div>
              </Section>

              <Section title="Workspace chrome & density" desc="Controls page headers, notes blocks, content width, and padding on every page.">
                <div className="grid sm:grid-cols-3 gap-4">
                  <div>
                    <div className="text-xs text-zinc-400 mb-1.5">Content max width</div>
                    <Segmented<ContentWidth>
                      value={a.contentWidth}
                      onChange={(contentWidth) => update({ contentWidth })}
                      cols={4}
                      options={[
                        { id: 'compact', label: 'Compact' },
                        { id: 'default', label: 'Default' },
                        { id: 'wide', label: 'Wide' },
                        { id: 'full', label: 'Full' },
                      ]}
                    />
                  </div>
                  <div>
                    <div className="text-xs text-zinc-400 mb-1.5">Page spacing density</div>
                    <Segmented<Density>
                      value={a.density}
                      onChange={(density) => update({ density })}
                      cols={3}
                      options={[
                        { id: 'compact', label: 'Compact' },
                        { id: 'comfortable', label: 'Comfy' },
                        { id: 'spacious', label: 'Airy' },
                      ]}
                    />
                  </div>
                  <div>
                    <div className="text-xs text-zinc-400 mb-1.5">Page header size</div>
                    <Segmented<HeaderScale>
                      value={a.headerScale}
                      onChange={(headerScale) => update({ headerScale })}
                      cols={3}
                      options={[
                        { id: 'compact', label: 'Small' },
                        { id: 'default', label: 'Default' },
                        { id: 'large', label: 'Large' },
                      ]}
                    />
                  </div>
                </div>
                <div className="divide-y divide-white/[0.05] pt-1">
                  <ToggleRow label="Show page title headers" desc="Toggle the editable title & subtitle banner across all pages" checked={a.showPageCovers} onChange={(showPageCovers) => update({ showPageCovers })} />
                  <ToggleRow label="Show Notion block editor" desc="Show or hide the bottom freeform notes block editor on pages" checked={a.showBlockEditor} onChange={(showBlockEditor) => update({ showBlockEditor })} />
                </div>
              </Section>

              <Section title="Habit grid styling">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <div className="text-xs text-zinc-400 mb-1.5">Square shape</div>
                    <Segmented<CellShape>
                      value={a.cellShape}
                      onChange={(cellShape) => update({ cellShape })}
                      cols={4}
                      options={[
                        { id: 'square', label: 'Square' },
                        { id: 'rounded', label: 'Round' },
                        { id: 'circle', label: 'Circle' },
                        { id: 'pill', label: 'Soft' },
                      ]}
                    />
                  </div>
                  <div>
                    <div className="text-xs text-zinc-400 mb-1.5">Grid gap</div>
                    <Segmented<CellGap>
                      value={a.cellGap}
                      onChange={(cellGap) => update({ cellGap })}
                      cols={3}
                      options={[
                        { id: 'tight', label: 'Tight' },
                        { id: 'normal', label: 'Normal' },
                        { id: 'wide', label: 'Wide' },
                      ]}
                    />
                  </div>
                </div>
              </Section>

              <Section title="Visible sidebar modules" desc="Hide modules you don't use to keep navigation minimal.">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {ALL_MODULES.map((m) => {
                    const isHidden = hidden.includes(m.href);
                    return (
                      <button
                        type="button"
                        key={m.href}
                        onClick={() => toggleModule(m.href)}
                        className={`flex items-center justify-between px-3 py-2 rounded-xl border text-xs transition ${
                          isHidden
                            ? 'border-white/[0.05] bg-black/20 text-zinc-600'
                            : 'border-white/[0.1] bg-white/[0.05] text-white'
                        }`}
                      >
                        <span>{m.label}</span>
                        {isHidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5 text-emerald-400" />}
                      </button>
                    );
                  })}
                </div>
              </Section>
            </>
          )}

          {/* TAB 4: TYPOGRAPHY */}
          {activeVisibleTab === 'typography' && (
            <>
              <Section title="Font families">
                <div className="space-y-3">
                  <div>
                    <div className="text-xs text-zinc-400 mb-1.5">Body font</div>
                    <Segmented<FontChoice>
                      value={a.font}
                      onChange={(font) => update({ font })}
                      cols={5}
                      options={[
                        { id: 'inter', label: 'Inter', preview: <span className="text-base font-semibold" style={{ fontFamily: 'var(--font-inter)' }}>Ag</span> },
                        { id: 'jakarta', label: 'Jakarta', preview: <span className="text-base font-semibold" style={{ fontFamily: 'var(--font-jakarta)' }}>Ag</span> },
                        { id: 'grotesk', label: 'Grotesk', preview: <span className="text-base font-semibold" style={{ fontFamily: 'var(--font-grotesk)' }}>Ag</span> },
                        { id: 'display', label: 'Syne', preview: <span className="text-base font-extrabold" style={{ fontFamily: 'var(--font-syne)' }}>Ag</span> },
                        { id: 'mono', label: 'Mono', preview: <span className="text-base font-semibold" style={{ fontFamily: 'var(--font-mono)' }}>Ag</span> },
                      ]}
                    />
                  </div>
                  <div>
                    <div className="text-xs text-zinc-400 mb-1.5">Headings font override</div>
                    <Segmented<HeadingFontChoice>
                      value={a.headingFont}
                      onChange={(headingFont) => update({ headingFont })}
                      cols={4}
                      options={[
                        { id: 'same', label: 'Match' },
                        { id: 'display', label: 'Syne' },
                        { id: 'grotesk', label: 'Grotesk' },
                        { id: 'mono', label: 'Mono' },
                      ]}
                    />
                  </div>
                </div>
              </Section>

              <Section title="Scale & readability">
                <div className="space-y-4">
                  <Segmented<TextSize>
                    value={a.textSize}
                    onChange={(textSize) => update({ textSize })}
                    cols={5}
                    options={(Object.keys(TEXT_SCALES) as TextSize[]).map((id) => ({
                      id,
                      label: TEXT_SCALES[id].label,
                    }))}
                  />
                  <SliderRow label="Fine font scale" value={a.fontScale} min={85} max={120} unit="%" onChange={(fontScale) => update({ fontScale })} />
                  <div>
                    <div className="text-xs text-zinc-400 mb-1.5">Line height</div>
                    <Segmented<LineHeight>
                      value={a.lineHeight}
                      onChange={(lineHeight) => update({ lineHeight })}
                      cols={3}
                      options={[
                        { id: 'tight', label: 'Tight' },
                        { id: 'normal', label: 'Normal' },
                        { id: 'relaxed', label: 'Relaxed' },
                      ]}
                    />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <div className="text-xs text-zinc-400 mb-1.5">Heading weight</div>
                      <Segmented<HeadingWeight>
                        value={a.headingWeight}
                        onChange={(headingWeight) => update({ headingWeight })}
                        cols={4}
                        options={[
                          { id: 'medium', label: 'Medium' },
                          { id: 'semibold', label: 'Semi' },
                          { id: 'bold', label: 'Bold' },
                          { id: 'extrabold', label: 'Black' },
                        ]}
                      />
                    </div>
                    <div>
                      <div className="text-xs text-zinc-400 mb-1.5">Letter spacing</div>
                      <Segmented<LetterSpacing>
                        value={a.letterSpacing}
                        onChange={(letterSpacing) => update({ letterSpacing })}
                        cols={3}
                        options={[
                          { id: 'tight', label: 'Tight' },
                          { id: 'normal', label: 'Normal' },
                          { id: 'wide', label: 'Wide' },
                        ]}
                      />
                    </div>
                  </div>
                  <div className="divide-y divide-white/[0.05]">
                    <ToggleRow label="Uppercase micro-labels" desc="Use uppercase styling on small metadata captions" checked={a.uppercaseLabels} onChange={(uppercaseLabels) => update({ uppercaseLabels })} />
                    <ToggleRow label="Tabular numbers" desc="Align digits evenly in tables, timers, and budgets" checked={a.tabularNums} onChange={(tabularNums) => update({ tabularNums })} />
                  </div>
                </div>
              </Section>
            </>
          )}

          {/* TAB 5: EFFECTS & MOTION */}
          {activeVisibleTab === 'effects' && (
            <>
              <Section title="Background pattern (12 styles)">
                <div className="space-y-4">
                  <Segmented<Pattern>
                    value={a.pattern}
                    onChange={(pattern) => update({ pattern })}
                    cols={4}
                    options={[
                      { id: 'none', label: 'None' },
                      { id: 'dots', label: 'Dots' },
                      { id: 'grid', label: 'Grid' },
                      { id: 'finegrid', label: 'Fine Grid' },
                      { id: 'lines', label: 'Diagonal' },
                      { id: 'cross', label: 'Cross' },
                      { id: 'mesh', label: 'Mesh' },
                      { id: 'stars', label: 'Stars' },
                      { id: 'noise', label: 'Noise' },
                      { id: 'glow', label: 'Glow' },
                      { id: 'aurora', label: 'Aurora' },
                      { id: 'vignette', label: 'Vignette' },
                    ]}
                  />
                  <SliderRow label="Pattern intensity" value={a.patternOpacity} min={10} max={100} unit="%" onChange={(patternOpacity) => update({ patternOpacity })} />
                </div>
              </Section>

              <Section title="Custom wallpaper" desc="Set any https:// image URL as a subtle backdrop across the whole workspace.">
                <div className="flex gap-2">
                  <input
                    value={a.wallpaperUrl}
                    onChange={(e) => update({ wallpaperUrl: e.target.value })}
                    placeholder="https://images.unsplash.com/..."
                    className="flex-1 px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-white/25"
                  />
                  {a.wallpaperUrl && (
                    <button
                      type="button"
                      onClick={() => update({ wallpaperUrl: '' })}
                      className="px-3 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-xs text-zinc-300"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <SliderRow label="Wallpaper dark overlay" value={a.wallpaperDim} min={20} max={95} unit="%" onChange={(wallpaperDim) => update({ wallpaperDim })} />
              </Section>

              <Section title="Performance, motion & focus mode" desc="Use Instant motion or Grayscale focus mode to eliminate distractions.">
                <div className="space-y-3">
                  <div>
                    <div className="text-xs text-zinc-400 mb-1.5">Animations & transitions</div>
                    <Segmented<MotionLevel>
                      value={a.motion}
                      onChange={(motion) => update({ motion })}
                      cols={3}
                      options={[
                        { id: 'full', label: 'Full' },
                        { id: 'subtle', label: 'Snappy' },
                        { id: 'reduced', label: 'Instant' },
                      ]}
                    />
                  </div>
                  <div>
                    <div className="text-xs text-zinc-400 mb-1.5">Scrollbar style</div>
                    <Segmented<ScrollbarStyle>
                      value={a.scrollbarStyle}
                      onChange={(scrollbarStyle) => update({ scrollbarStyle })}
                      cols={3}
                      options={[
                        { id: 'thin', label: 'Thin' },
                        { id: 'minimal', label: 'Minimal' },
                        { id: 'hidden', label: 'Hidden' },
                      ]}
                    />
                  </div>
                  <div className="divide-y divide-white/[0.05]">
                    <ToggleRow label="Card hover lift" desc="Gently elevate cards when hovering with a mouse" checked={a.hoverLift} onChange={(hoverLift) => update({ hoverLift })} />
                    <ToggleRow label="Focus grayscale mode" desc="Desaturate the entire app for deep monochrome focus" checked={a.grayscale} onChange={(grayscale) => update({ grayscale })} />
                  </div>
                </div>
              </Section>

              <Section title="Power-user custom CSS" desc="Inject custom CSS rules live across Cadence. Cleared on Reset defaults.">
                <textarea
                  rows={4}
                  value={a.customCss}
                  onChange={(e) => update({ customCss: e.target.value })}
                  placeholder={'/* Example:\nmain.cad-workspace .cad-card { letter-spacing: 0.01em; }\n*/'}
                  className="w-full px-3 py-2.5 rounded-xl bg-black/50 border border-white/10 text-xs font-mono text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-white/25"
                />
              </Section>
            </>
          )}

          {/* TAB 6: PREFERENCES */}
          {activeVisibleTab === 'preferences' && (
            <>
              <Section title="Region & formats">
                <div className="grid sm:grid-cols-2 gap-3 text-xs">
                  <label className="space-y-1.5 block">
                    <span className="text-zinc-400 font-medium">Currency</span>
                    <select
                      value={currency.code}
                      onChange={(e) => setCurrencyCode(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none"
                    >
                      {CURRENCIES.map((c) => (
                        <option key={c.code} value={c.code} className="bg-zinc-900 text-white">
                          {c.name} ({c.code} · {c.symbol})
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="space-y-1.5 block">
                    <span className="text-zinc-400 font-medium">Date format</span>
                    <select
                      value={a.dateFormat}
                      onChange={(e) => update({ dateFormat: e.target.value as DateFormat })}
                      className="w-full px-3 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none"
                    >
                      <option value="pretty" className="bg-zinc-900 text-white">Dec 22, 2026</option>
                      <option value="dmy" className="bg-zinc-900 text-white">22/12/2026</option>
                      <option value="mdy" className="bg-zinc-900 text-white">12/22/2026</option>
                      <option value="ymd" className="bg-zinc-900 text-white">2026-12-22</option>
                    </select>
                  </label>
                </div>

                <div className="grid sm:grid-cols-2 gap-4 pt-1">
                  <div>
                    <div className="text-xs text-zinc-400 mb-1.5">Time format</div>
                    <Segmented<TimeFormat>
                      value={a.timeFormat}
                      onChange={(timeFormat) => update({ timeFormat })}
                      cols={2}
                      options={[
                        { id: '24h', label: '24-hour' },
                        { id: '12h', label: '12-hour' },
                      ]}
                    />
                  </div>
                  <div>
                    <div className="text-xs text-zinc-400 mb-1.5">Week starts on</div>
                    <Segmented<WeekStart>
                      value={a.weekStart}
                      onChange={(weekStart) => update({ weekStart })}
                      cols={3}
                      options={[
                        { id: 'monday', label: 'Mon' },
                        { id: 'sunday', label: 'Sun' },
                        { id: 'saturday', label: 'Sat' },
                      ]}
                    />
                  </div>
                </div>
              </Section>

              <Section title="Focus & workflow defaults">
                <label className="space-y-1.5 block text-xs pb-2">
                  <span className="text-zinc-400 font-medium">Default home page (when clicking the Cadence logo)</span>
                  <select
                    value={a.defaultRoute}
                    onChange={(e) => update({ defaultRoute: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none"
                  >
                    <option value="/app" className="bg-zinc-900 text-white">Dashboard</option>
                    <option value="/app/todos" className="bg-zinc-900 text-white">Tasks</option>
                    <option value="/app/habits" className="bg-zinc-900 text-white">Habits</option>
                    <option value="/app/study" className="bg-zinc-900 text-white">Study</option>
                    <option value="/app/budget" className="bg-zinc-900 text-white">Budget</option>
                    <option value="/app/review" className="bg-zinc-900 text-white">Weekly Review</option>
                  </select>
                </label>
                <div className="grid sm:grid-cols-2 gap-4">
                  <SliderRow label="Default focus session" value={a.focusMinutes} min={10} max={90} step={5} unit="m" onChange={(focusMinutes) => update({ focusMinutes })} />
                  <SliderRow label="Default short break" value={a.breakMinutes} min={3} max={20} step={1} unit="m" onChange={(breakMinutes) => update({ breakMinutes })} />
                </div>
                <div className="divide-y divide-white/[0.05] pt-1">
                  <ToggleRow label="Completion chime" desc="Play a gentle 528Hz chime when a focus timer finishes" checked={a.focusSound} onChange={(focusSound) => update({ focusSound })} />
                  <ToggleRow label="Show seconds on Dashboard clock" desc="Hide seconds to reduce distraction and CPU wakeups" checked={a.showClockSeconds} onChange={(showClockSeconds) => update({ showClockSeconds })} />
                  <ToggleRow label="Confirm before deleting items" desc="Guard destructive deletes across Tasks, Budget, and Study" checked={a.confirmDelete} onChange={(confirmDelete) => update({ confirmDelete })} />
                </div>
              </Section>

              <Section title="Keyboard shortcuts" desc="Press these anywhere outside an input field to jump instantly.">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                  {[
                    ['Cmd/Ctrl + K', 'Command palette'],
                    ['G then D', 'Dashboard'],
                    ['G then T', 'Tasks'],
                    ['G then H', 'Habits'],
                    ['G then G', 'Goals'],
                    ['G then S', 'Study'],
                    ['G then B', 'Budget'],
                    ['G then R', 'Weekly Review'],
                    ['G then W', 'Workouts'],
                    ['G then M', 'Meals'],
                    ['G then U', 'Profile'],
                    ['G then ,', 'Settings'],
                    ['Esc', 'Close modal / cancel'],
                  ].map(([k, label]) => (
                    <div key={k} className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl bg-black/25 border border-white/[0.06]">
                      <span className="text-zinc-400 truncate flex items-center gap-1.5">
                        <Keyboard className="w-3 h-3 shrink-0 opacity-60" />
                        {label}
                      </span>
                      <kbd className="px-1.5 py-0.5 rounded bg-white/[0.08] text-[10px] font-mono text-white shrink-0">
                        {k}
                      </kbd>
                    </div>
                  ))}
                </div>
              </Section>
            </>
          )}

          {/* TAB 7: PLAN & BILLING */}
          {activeVisibleTab === 'billing' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-white">Plan &amp; Billing</h3>
                  <p className="text-xs text-zinc-400">15-day free trial on every plan · Global &amp; Algerian payment methods (Edahabia, CIB, BaridiMob, CCP, Stripe, PayPal, USDT).</p>
                </div>
                <Link
                  href="/pricing"
                  className="text-xs text-zinc-400 hover:text-white underline underline-offset-4 transition shrink-0"
                >
                  Open full pricing page →
                </Link>
              </div>
              <BillingPanel compact />
            </div>
          )}

          {/* TAB 8: ACCOUNT & DATA */}
          {activeVisibleTab === 'data' && (
            <>
              <Section title="Profile">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await setName(nameDraft);
                    setNameSaved(true);
                    setTimeout(() => setNameSaved(false), 2000);
                  }}
                  className="flex flex-col sm:flex-row gap-2"
                >
                  <input
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    placeholder="First name"
                    maxLength={40}
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-sm text-white focus:outline-none focus:border-white/30"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white text-black text-xs font-semibold hover:bg-zinc-200 transition"
                  >
                    {nameSaved ? (<><Check className="w-3.5 h-3.5" /> Saved</>) : 'Save name'}
                  </button>
                </form>
                <div className="text-xs text-zinc-500">Signed in as <span className="text-zinc-300">{user.email}</span></div>
              </Section>

              <Section title="Cloud sync & backups">
                <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-400">
                  <span>
                    Last synced:{' '}
                    <span className="text-zinc-200">
                      {lastSynced ? new Date(lastSynced).toLocaleString() : 'Waiting for first sync'}
                    </span>
                  </span>
                  <button
                    type="button"
                    disabled={syncing}
                    onClick={handleForceSync}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-white transition disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
                    {syncing ? 'Syncing...' : 'Sync now'}
                  </button>
                </div>

                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    type="button"
                    onClick={handleExportBackup}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-xs font-medium text-white transition"
                  >
                    <Download className="w-3.5 h-3.5" /> Export JSON backup
                  </button>
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-xs font-medium text-zinc-300 transition"
                  >
                    <Upload className="w-3.5 h-3.5" /> Restore from backup
                  </button>
                  <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={handleRestoreFile} />
                </div>
              </Section>

              <Section title="Reset appearance" desc="Restore all colors, fonts, borders, and layout settings to factory defaults.">
                <button
                  type="button"
                  onClick={() => {
                    reset();
                    flash('Reset preview — click Confirm changes to save');
                  }}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-xs font-medium text-rose-300 transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset all parameters
                </button>
              </Section>
            </>
          )}
        </div>
      </div>

      {/* Floating Confirm / Discard Bar whenever Settings has unsaved changes */}
      {isDirty && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 w-[min(92vw,540px)] px-4 py-3 rounded-2xl bg-[#111116]/95 border border-white/15 backdrop-blur-xl shadow-2xl flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-white">Unsaved changes</div>
            <div className="text-[11px] text-zinc-400 tabular-nums">
              {changedCount} setting{changedCount === 1 ? '' : 's'} modified — previewing live
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDiscardChanges}
              className="px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs font-medium text-zinc-200 transition"
            >
              Discard
            </button>
            <button
              type="button"
              onClick={handleConfirmChanges}
              disabled={savingChanges}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-white text-black hover:bg-zinc-200 text-xs font-semibold transition disabled:opacity-60"
            >
              <Check className="w-3.5 h-3.5" />
              {savingChanges ? 'Saving...' : 'Confirm changes'}
            </button>
          </div>
        </div>
      )}
    </div>
  );

  if (fullPage) return content;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      {content}
    </div>
  );
}

export function AppearancePanel({ onClose }: { onClose: () => void }) {
  return <SettingsStudio onClose={onClose} />;
}
