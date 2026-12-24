'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { CadenceLogo } from './CadenceLogo';
import { useCurrency, CURRENCIES } from '@/context/CurrencyContext';
import { SYNC_EVENT, SyncStatus, signOut } from '@/lib/sync';
import { useUser, displayName } from '@/context/UserContext';
import { usePlan } from '@/lib/billing';
import { useAppearance } from '@/lib/appearance';
import { Avatar } from '@/components/avatar/Avatar';
import { bannerStyle } from '@/components/avatar/banner';
import { PROFILE_EVENT, loadProfile, type UserProfile } from '@/lib/profile';
import '@/components/profile/avatar-composer.css';
import {
  CustomPage,
  PAGES_EVENT,
  PAGE_TEMPLATES,
  createPage,
  getHiddenModules,
  getPages,
  setHiddenModules,
} from '@/lib/customPages';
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
  Lightbulb,
  Film,
  Download,
  Search,
  Coins,
  Plus,
  FileText,
  SlidersHorizontal,
  Eye,
  EyeOff,
  X,
  LogOut,
  Settings,
  UserRound,
  BarChart3,
  Crown,
} from 'lucide-react';

interface SidebarProps {
  onOpenCommandPalette: () => void;
  onExportBackup: () => void;
  userEmail: string;
  open: boolean;
  onClose: () => void;
}

const NAV_GROUPS = [
  {
    title: 'Plan',
    items: [
      { name: 'Dashboard', href: '/app', color: '#e4e4e7', icon: LayoutDashboard },
      { name: 'Tasks', href: '/app/todos', color: '#60a5fa', icon: CheckSquare },
      { name: 'Habits', href: '/app/habits', color: '#4ade80', icon: CalendarCheck },
      { name: 'Goals', href: '/app/goals', color: '#fbbf24', icon: Target },
      { name: 'Weekly Review', href: '/app/review', color: '#38bdf8', icon: BarChart3 },
    ],
  },
  {
    title: 'Learn',
    items: [
      { name: 'Study', href: '/app/study', color: '#a78bfa', icon: GraduationCap },
      { name: 'Skills', href: '/app/skills', color: '#38bdf8', icon: Cpu },
      { name: 'Reading', href: '/app/books', color: '#f472b6', icon: BookOpen },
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
    title: 'Money',
    items: [
      { name: 'Budget', href: '/app/budget', color: '#34d399', icon: Wallet },
      { name: 'Wishlist', href: '/app/wishlist', color: '#c084fc', icon: Sparkles },
    ],
  },
  {
    title: 'Personal',
    items: [
      { name: 'Profile', href: '/app/profile', color: '#f472b6', icon: UserRound },
      { name: 'Ideas', href: '/app/ideas', color: '#fde047', icon: Lightbulb },
      { name: 'Watchlist', href: '/app/movies', color: '#f87171', icon: Film },
    ],
  },
];

function NavLink({
  href,
  name,
  color,
  Icon,
  active,
  trailing,
  dim,
}: {
  href: string;
  name: string;
  color: string;
  Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  active: boolean;
  trailing?: React.ReactNode;
  dim?: boolean;
}) {
  return (
    <div className={`group relative flex items-center ${dim ? 'opacity-40' : ''}`}>
      <Link
        href={href}
        className={`flex-1 min-w-0 flex items-center gap-3 px-2 py-1.5 rounded-2xl text-[14px] font-medium transition-colors ${
          active ? 'bg-white/[0.07] text-white' : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.04]'
        }`}
      >
        <span
          className={`cad-nav-icon ${active ? 'is-active' : ''} w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition`}
          style={{ background: active ? color : `${color}1f`, color: active ? '#0a0a0a' : color }}
        >
          <Icon className="w-4 h-4" strokeWidth={2} />
        </span>
        <span className="truncate">{name}</span>
      </Link>
      {trailing}
    </div>
  );
}

export function AppSidebar({ onOpenCommandPalette, onExportBackup, userEmail, open, onClose }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { currency, setCurrencyCode } = useCurrency();

  const [pages, setPages] = useState<CustomPage[]>([]);
  const [hidden, setHidden] = useState<string[]>([]);
  const [customizing, setCustomizing] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const [menuOpen, setMenuOpen] = useState(false);
  const [editingName, setEditingName] = useState<string | null>(null);
  const menuContainerRef = React.useRef<HTMLDivElement | null>(null);
  const { user, setName } = useUser();
  const { planDef, status: billingStatus, trialDaysLeft } = usePlan();
  const { appearance } = useAppearance();
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    const load = () => setProfile(loadProfile(user.name, userEmail));
    load();
    window.addEventListener(PROFILE_EVENT, load);
    return () => window.removeEventListener(PROFILE_EVENT, load);
  }, [user.name, userEmail]);

  useEffect(() => {
    onClose();
    setMenuOpen(false);
  }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!menuOpen && !showTemplates && !open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (menuOpen) setMenuOpen(false);
        else if (showTemplates) setShowTemplates(false);
        else if (open) onClose();
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (menuOpen && menuContainerRef.current && !menuContainerRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, [menuOpen, showTemplates, open, onClose]);

  useEffect(() => {
    const onSync = (e: Event) => setSyncStatus((e as CustomEvent).detail.status);
    window.addEventListener(SYNC_EVENT, onSync);
    return () => window.removeEventListener(SYNC_EVENT, onSync);
  }, []);

  useEffect(() => {
    const load = () => {
      setPages(getPages());
      setHidden(getHiddenModules());
    };
    load();
    window.addEventListener(PAGES_EVENT, load);
    return () => window.removeEventListener(PAGES_EVENT, load);
  }, []);

  const toggleHidden = (href: string) =>
    setHiddenModules(hidden.includes(href) ? hidden.filter((h) => h !== href) : [...hidden, href]);

  const handleCreate = (templateId: string) => {
    const page = createPage(templateId);
    setShowTemplates(false);
    router.push(`/app/p/${page.id}`);
  };

  return (
    <>
    <div onClick={onClose} aria-hidden className={`lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} />
    <aside className={`cad-sidebar fixed lg:static inset-y-0 left-0 z-50 w-[288px] max-w-[85vw] h-full border-r border-white/[0.05] flex flex-col shrink-0 select-none transition-transform duration-300 lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
      {/* Brand */}
      <div className="h-[72px] px-5 flex items-center justify-between">
        <Link href={appearance.defaultRoute || '/app'} className="flex items-center gap-3 group">
          {appearance.showBrandLogo !== false && (
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-white/[0.14] to-white/[0.03] flex items-center justify-center transition group-hover:bg-white/[0.1]">
              <CadenceLogo className="w-5 h-5 text-white" />
            </div>
          )}
          <div className="text-[17px] font-semibold tracking-tight text-white">Cadence</div>
        </Link>
        <button
          onClick={onOpenCommandPalette}
          title="Search (Cmd+K)"
          className="w-9 h-9 rounded-full bg-white/[0.05] hover:bg-white/[0.1] flex items-center justify-center text-zinc-400 hover:text-white transition"
        >
          <Search className="w-4 h-4" strokeWidth={2} />
        </button>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-6">
        {NAV_GROUPS.map((group) => {
          const items = customizing ? group.items : group.items.filter((i) => !hidden.includes(i.href));
          if (!items.length) return null;
          return (
            <div key={group.title}>
              <div className="cad-nav-group-title px-3 text-xs font-medium text-zinc-500 mb-1.5">{group.title}</div>
              <div className="space-y-0.5">
                {items.map((item) => {
                  const isHidden = hidden.includes(item.href);
                  return (
                    <NavLink
                      key={item.href}
                      href={item.href}
                      name={item.name}
                      color={item.color}
                      Icon={item.icon}
                      active={pathname === item.href}
                      dim={customizing && isHidden}
                      trailing={
                        customizing && item.href !== '/app' ? (
                          <button
                            onClick={() => toggleHidden(item.href)}
                            title={isHidden ? 'Show in sidebar' : 'Hide from sidebar'}
                            className="absolute right-2 p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.08]"
                          >
                            {isHidden ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        ) : null
                      }
                    />
                  );
                })}
              </div>
            </div>
          );
        })}

        {/* Custom pages */}
        <div>
          <div className="px-3 mb-1.5 flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500">My pages</span>
            <button
              onClick={() => setShowTemplates(true)}
              title="New page"
              className="p-1 rounded-md text-zinc-500 hover:text-white hover:bg-white/[0.06] transition"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="space-y-0.5">
            {pages.map((p) => (
              <NavLink
                key={p.id}
                href={`/app/p/${p.id}`}
                name={p.title || 'Untitled'}
                color={p.color}
                Icon={FileText}
                active={pathname === `/app/p/${p.id}`}
              />
            ))}
            <button
              onClick={() => setShowTemplates(true)}
              className="w-full flex items-center gap-3 px-2 py-1.5 rounded-2xl text-[14px] font-medium text-zinc-500 hover:text-zinc-200 hover:bg-white/[0.04] transition"
            >
              <span className="w-8 h-8 rounded-xl border border-dashed border-white/15 flex items-center justify-center">
                <Plus className="w-4 h-4" />
              </span>
              New page
            </button>
          </div>
        </div>
      </div>

      {/* Footer: account + settings menu */}
      <div ref={menuContainerRef} className="relative p-2 m-3 rounded-3xl bg-white/[0.03] border border-white/[0.05]">
        {menuOpen && (
          <div className="absolute bottom-full left-0 right-0 mb-2 p-2 rounded-2xl bg-[#111114] border border-white/[0.08] shadow-2xl space-y-0.5 z-30">
            <Link href="/app/profile" onClick={() => setMenuOpen(false)} className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[13px] text-zinc-300 hover:text-white hover:bg-white/[0.06]">
              <UserRound className="w-4 h-4 text-pink-400" /> Profile &amp; Friends
            </Link>
            {editingName !== null ? (
              <form
                onSubmit={async (e) => { e.preventDefault(); await setName(editingName); setEditingName(null); }}
                className="flex items-center gap-1.5 p-1.5 rounded-xl bg-white/[0.04]"
              >
                <input autoFocus value={editingName} onChange={(e) => setEditingName(e.target.value)} placeholder="First name" maxLength={40}
                  className="flex-1 min-w-0 bg-transparent px-1.5 text-[13px] text-white focus:outline-none" />
                <button type="submit" className="px-2.5 py-1 rounded-lg bg-white text-black text-xs font-semibold">Save</button>
              </form>
            ) : (
              <button onClick={() => setEditingName(user.name || '')} className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[13px] text-zinc-300 hover:text-white hover:bg-white/[0.06]">
                <UserRound className="w-4 h-4 text-zinc-500" /> {user.name ? 'Change first name' : 'Add your first name'}
              </button>
            )}
            <Link href="/app/settings" onClick={() => setMenuOpen(false)} className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[13px] text-zinc-300 hover:text-white hover:bg-white/[0.06]">
              <Settings className="w-4 h-4 text-zinc-500" /> Settings
            </Link>
            <Link href="/app/settings?tab=billing" onClick={() => setMenuOpen(false)} className="w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-xl text-[13px] text-zinc-300 hover:text-white hover:bg-white/[0.06]">
              <span className="flex items-center gap-2.5"><Crown className="w-4 h-4 text-amber-400" /> Plan &amp; Billing</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-amber-400/15 text-amber-300 border border-amber-400/25 font-medium">
                {billingStatus === 'trialing' ? `${trialDaysLeft}d trial` : planDef.name}
              </span>
            </Link>
            <button onClick={() => { setCustomizing((v) => !v); setMenuOpen(false); }} className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[13px] text-zinc-300 hover:text-white hover:bg-white/[0.06]">
              <SlidersHorizontal className="w-4 h-4 text-zinc-500" /> {customizing ? 'Done customizing sidebar' : 'Customize sidebar'}
            </button>
            <div className="px-2.5 py-2 rounded-xl flex items-center justify-between text-[13px] text-zinc-300">
              <span className="flex items-center gap-2.5"><Coins className="w-4 h-4 text-zinc-500" /> Currency</span>
              <select value={currency.code} onChange={(e) => setCurrencyCode(e.target.value)} className="bg-zinc-900 border border-white/10 rounded-lg px-2 py-0.5 text-xs text-zinc-200 focus:outline-none cursor-pointer">
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code} className="bg-zinc-900 text-white">{c.code} ({c.symbol})</option>
                ))}
              </select>
            </div>
            <button onClick={() => { onExportBackup(); setMenuOpen(false); }} className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[13px] text-zinc-300 hover:text-white hover:bg-white/[0.06]">
              <Download className="w-4 h-4 text-zinc-500" /> Export backup
            </button>
            <div className="h-px bg-white/[0.06] my-1" />
            <button onClick={() => signOut()} className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[13px] text-zinc-300 hover:text-rose-300 hover:bg-white/[0.06]">
              <LogOut className="w-4 h-4 text-zinc-500" /> Log out
            </button>
          </div>
        )}
        <button onClick={() => { setMenuOpen((v) => !v); setEditingName(null); }} className="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-2xl hover:bg-white/[0.04] transition text-left">
          <span
            className="avatar-fit w-9 h-9 rounded-full shrink-0 border border-white/15 overflow-hidden"
            style={profile ? (profile.useCustomPhoto && profile.avatarUrl ? undefined : bannerStyle(profile.avatar.banner)) : { background: 'var(--accent)' }}
          >
            {profile?.useCustomPhoto && profile.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={profile.avatarUrl} alt={profile.displayName} className="w-full h-full object-cover" />
            ) : profile ? (
              <Avatar {...profile.avatar} size={36} bg="transparent" />
            ) : (
              <span className="text-xs font-semibold text-black uppercase">{(user.name || userEmail).charAt(0)}</span>
            )}
          </span>
          <span className="flex-1 min-w-0">
            <span className="flex items-center gap-1.5">
              <span className="text-[13px] text-zinc-200 truncate">{user.name || displayName(user) || userEmail}</span>
              <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30 uppercase shrink-0">
                {billingStatus === 'trialing' ? `${trialDaysLeft}d` : planDef.name}
              </span>
            </span>
            {appearance.showSyncStatus !== false && (
              <span className="block text-[11px] text-zinc-500">
                {syncStatus === 'saving' ? 'Saving…' : syncStatus === 'offline' ? 'Offline, will retry' : 'All changes saved'}
              </span>
            )}
          </span>
          <Settings className="w-4 h-4 text-zinc-500 shrink-0" />
        </button>
      </div>

      {/* Template picker */}
      {showTemplates && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={() => setShowTemplates(false)}>
          <div
            className="w-full max-w-2xl rounded-[28px] bg-[#0c0c0f] border border-white/[0.08] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <div>
                <div className="text-lg font-semibold text-white">New page</div>
                <div className="text-sm text-zinc-500">Start from a template or a blank page.</div>
              </div>
              <button onClick={() => setShowTemplates(false)} className="p-2 rounded-full text-zinc-400 hover:text-white hover:bg-white/[0.06]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PAGE_TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => handleCreate(t.id)}
                  className="text-left p-4 rounded-2xl bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.06] hover:border-white/15 transition"
                >
                  <div className="text-sm font-semibold text-white">{t.name}</div>
                  <div className="text-xs text-zinc-500 mt-1">{t.description}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </aside>
    </>
  );
}
