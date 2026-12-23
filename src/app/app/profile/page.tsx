'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Camera,
  Check,
  Copy,
  Crown,
  Edit3,
  Flame,
  Globe,
  Heart,
  Link2,
  MapPin,
  Plus,
  Shield,
  Snowflake,
  Sparkles,
  Trash2,
  Trophy,
  Upload,
  UserPlus,
  Users,
  X,
  Briefcase,
  Award,
  Activity,
  Lock,
  Eye,
  BookOpen,
  Clock,
  Target,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';
import { useUser } from '@/context/UserContext';
import { usePlan } from '@/lib/billing';
import {
  AVATAR_RING_COLORS,
  BADGE_DEFINITIONS,
  PRESET_BANNERS,
  PRESET_CHALLENGES,
  PROFILE_EVENT,
  STATUS_MOODS,
  appendActivity,
  computeLocalActivity,
  isoDay,
  levelFromXp,
  loadActivityFeed,
  loadChallenges,
  loadFriends,
  loadProfile,
  loadStreakFreezes,
  resizeImageToDataUrl,
  saveChallenges,
  saveFriends,
  saveProfile,
  saveStreakFreezes,
  slugifyUsername,
  type ActivityEntry,
  type BadgeMetrics,
  type ChallengeCategory,
  type ChallengeItem,
  type FriendItem,
  type ProfileVisibility,
  type StatusMood,
  type StreakFreezeState,
  type UserProfile,
} from '@/lib/profile';

type ProfileTab = 'overview' | 'friends' | 'challenges' | 'badges' | 'edit';

interface OverviewCounts {
  todosCount: number;
  habitsCount: number;
  gymCount: number;
  studiesCount: number;
  booksCount: number;
  goalsCount: number;
  financeCount: number;
  totalXp: number;
}

const DEFAULT_COUNTS: OverviewCounts = {
  todosCount: 0,
  habitsCount: 0,
  gymCount: 0,
  studiesCount: 0,
  booksCount: 0,
  goalsCount: 0,
  financeCount: 0,
  totalXp: 0,
};

const CATEGORY_COLORS: Record<ChallengeCategory, string> = {
  habits: '#4ade80',
  study: '#a78bfa',
  fitness: '#fb7185',
  reading: '#f472b6',
  finance: '#34d399',
  mindset: '#fbbf24',
};

const FRIEND_COLORS = ['#818cf8', '#38bdf8', '#34d399', '#fbbf24', '#fb7185', '#f472b6', '#a78bfa'];

function relativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diffMs / 60000);
  if (min < 1) return 'just now';
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const days = Math.floor(hr / 24);
  return `${days}d ago`;
}

export default function ProfilePage() {
  const { user, setName } = useUser();
  const { planDef, status: billingStatus, trialDaysLeft } = usePlan();

  const [tab, setTab] = useState<ProfileTab>('overview');
  const [profile, setProfile] = useState<UserProfile>(() => loadProfile(user.name, user.email));
  const [draft, setDraft] = useState<UserProfile>(() => loadProfile(user.name, user.email));
  const [friends, setFriends] = useState<FriendItem[]>([]);
  const [challenges, setChallenges] = useState<ChallengeItem[]>([]);
  const [feed, setFeed] = useState<ActivityEntry[]>([]);
  const [freezes, setFreezes] = useState<StreakFreezeState>(() => loadStreakFreezes());
  const [counts, setCounts] = useState<OverviewCounts>(DEFAULT_COUNTS);
  const [toast, setToast] = useState('');
  const [hydrated, setHydrated] = useState(false);

  // Friends forms
  const [newFriendName, setNewFriendName] = useState('');
  const [newFriendUsername, setNewFriendUsername] = useState('');
  const [newFriendNote, setNewFriendNote] = useState('');

  // Challenge forms
  const [showCreateChallenge, setShowCreateChallenge] = useState(false);
  const [chTitle, setChTitle] = useState('');
  const [chDesc, setChDesc] = useState('');
  const [chCategory, setChCategory] = useState<ChallengeCategory>('habits');
  const [chTarget, setChTarget] = useState(14);
  const [chUnit, setChUnit] = useState('days');
  const [chDays, setChDays] = useState(14);
  const [chScope, setChScope] = useState<'solo' | 'friends'>('friends');

  // Inline edit challenge
  const [editingChId, setEditingChId] = useState<string | null>(null);
  const [editChTitle, setEditChTitle] = useState('');
  const [editChDesc, setEditChDesc] = useState('');
  const [editChTarget, setEditChTarget] = useState(10);
  const [editChUnit, setEditChUnit] = useState('days');
  const [editChScope, setEditChScope] = useState<'solo' | 'friends'>('friends');

  // Check-in modal/inline
  const [checkInChId, setCheckInChId] = useState<string | null>(null);
  const [checkInDelta, setCheckInDelta] = useState(1);
  const [checkInNote, setCheckInNote] = useState('');
  const [checkInSkipped, setCheckInSkipped] = useState(false);

  // Pinned goals draft text
  const [pinnedGoalsText, setPinnedGoalsText] = useState('');

  const bannerInputRef = useRef<HTMLInputElement | null>(null);
  const avatarInputRef = useRef<HTMLInputElement | null>(null);

  const flash = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2600);
  }, []);

  const reloadLocal = useCallback(() => {
    const p = loadProfile(user.name, user.email);
    setProfile(p);
    setDraft(p);
    setPinnedGoalsText(p.pinnedGoals.join('\n'));
    setFriends(loadFriends());
    setChallenges(loadChallenges());
    setFeed(loadActivityFeed());
    setFreezes(loadStreakFreezes());
  }, [user.name, user.email]);

  useEffect(() => {
    reloadLocal();
    setHydrated(true);
    fetch('/api/overview')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) {
          setCounts({
            todosCount: Number(data.todosCount) || 0,
            habitsCount: Number(data.habitsCount) || 0,
            gymCount: Number(data.gymCount) || 0,
            studiesCount: Number(data.studiesCount) || 0,
            booksCount: Number(data.booksCount) || 0,
            goalsCount: Number(data.goalsCount) || 0,
            financeCount: Number(data.financeCount) || 0,
            totalXp: Number(data.totalXp) || 0,
          });
        }
      })
      .catch(() => {});
  }, [reloadLocal]);

  useEffect(() => {
    const onChange = () => {
      setFriends(loadFriends());
      setChallenges(loadChallenges());
      setFeed(loadActivityFeed());
      setFreezes(loadStreakFreezes());
    };
    window.addEventListener(PROFILE_EVENT, onChange);
    return () => window.removeEventListener(PROFILE_EVENT, onChange);
  }, []);

  const activity = useMemo(
    () => (hydrated ? computeLocalActivity(challenges, freezes) : null),
    [hydrated, challenges, freezes]
  );

  const acceptedFriends = useMemo(() => friends.filter((f) => f.status === 'accepted'), [friends]);
  const pendingFriends = useMemo(() => friends.filter((f) => f.status === 'pending'), [friends]);
  const completedChallenges = useMemo(() => challenges.filter((c) => c.completed), [challenges]);

  const metrics: BadgeMetrics = useMemo(
    () => ({
      todosCount: counts.todosCount,
      habitsCount: counts.habitsCount,
      gymCount: counts.gymCount,
      studiesCount: Math.max(counts.studiesCount, activity?.studiesCount || 0),
      chaptersDone: activity?.chaptersDone || 0,
      booksCount: counts.booksCount,
      goalsCount: counts.goalsCount,
      financeCount: counts.financeCount,
      friendsCount: acceptedFriends.length,
      challengesCompleted: completedChallenges.length,
      currentStreak: activity?.currentStreak || 0,
      longestStreak: activity?.longestStreak || 0,
      focusHours: activity?.focusHours || 0,
    }),
    [counts, activity, acceptedFriends.length, completedChallenges.length]
  );

  const badgesWithState = useMemo(
    () =>
      BADGE_DEFINITIONS.map((b) => {
        const { current, target } = b.progress(metrics);
        const unlocked = current >= target;
        return { ...b, current: Math.min(current, target), rawCurrent: current, target, unlocked, pct: Math.min(100, Math.round((current / target) * 100)) };
      }),
    [metrics]
  );

  const unlockedXp = badgesWithState.filter((b) => b.unlocked).reduce((s, b) => s + b.xp, 0);
  const challengeXp = completedChallenges.reduce((s, c) => s + c.xpReward, 0);
  const checkInXp = challenges.reduce((s, c) => s + c.checkIns.filter((ci) => !ci.skipped).length * 25, 0);
  const totalXp = counts.totalXp + unlockedXp + challengeXp + checkInXp + (activity?.currentStreak || 0) * 30;
  const levelInfo = levelFromXp(totalXp);

  const weeklyUserXp = Math.max(
    150,
    (activity?.currentStreak || 0) * 45 +
      challenges.reduce((s, c) => s + c.checkIns.length * 60, 0) +
      Math.round((activity?.focusHours || 0) * 40) +
      (activity?.chaptersDone || 0) * 50
  );

  const leaderboard = useMemo(() => {
    const me = {
      id: 'me',
      name: profile.displayName || user.name || 'You',
      username: profile.username,
      avatarColor: profile.accentRing,
      avatarUrl: profile.avatarUrl,
      mood: profile.statusMood,
      streak: activity?.currentStreak || 0,
      weeklyXp: weeklyUserXp,
      level: levelInfo.level,
      isMe: true,
    };
    const others = acceptedFriends.map((f) => ({ ...f, avatarUrl: '', isMe: false }));
    return [me, ...others].sort((a, b) => b.weeklyXp - a.weeklyXp);
  }, [profile, user.name, activity?.currentStreak, weeklyUserXp, levelInfo.level, acceptedFriends]);

  const currentMoodMeta = STATUS_MOODS.find((m) => m.id === profile.statusMood) || STATUS_MOODS[0];

  const handleUploadBanner = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageToDataUrl(file, 1280, 420, 0.74);
      const next = { ...draft, bannerUrl: dataUrl };
      setDraft(next);
      setProfile(next);
      saveProfile(next);
      appendActivity('profile', 'Updated profile banner photo');
      flash('Banner photo updated');
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Could not upload banner');
    } finally {
      if (bannerInputRef.current) bannerInputRef.current.value = '';
    }
  };

  const handleUploadAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageToDataUrl(file, 256, 256, 0.8);
      const next = { ...draft, avatarUrl: dataUrl };
      setDraft(next);
      setProfile(next);
      saveProfile(next);
      appendActivity('profile', 'Updated profile avatar');
      flash('Avatar updated');
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Could not upload avatar');
    } finally {
      if (avatarInputRef.current) avatarInputRef.current.value = '';
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned: UserProfile = {
      ...draft,
      displayName: draft.displayName.trim() || user.name || 'Cadence Member',
      username: slugifyUsername(draft.username || draft.displayName),
      pinnedGoals: pinnedGoalsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 5),
    };
    saveProfile(cleaned);
    setProfile(cleaned);
    setDraft(cleaned);
    if (cleaned.displayName && cleaned.displayName !== user.name) {
      await setName(cleaned.displayName).catch(() => {});
    }
    appendActivity('profile', 'Saved profile details');
    flash('Profile saved & synced');
  };

  const handleQuickMood = (mood: StatusMood) => {
    const next = { ...profile, statusMood: mood };
    setProfile(next);
    setDraft(next);
    saveProfile(next);
    flash(`Status set to ${mood}`);
  };

  const handleUseStreakFreeze = () => {
    const today = isoDay();
    if (freezes.usedDates.includes(today)) {
      flash('Today is already protected with a Streak Freeze');
      return;
    }
    if (freezes.tokensLeft <= 0) {
      flash('No Streak Freeze tokens left this month');
      return;
    }
    const next: StreakFreezeState = {
      ...freezes,
      tokensLeft: freezes.tokensLeft - 1,
      usedDates: [...freezes.usedDates, today],
    };
    saveStreakFreezes(next);
    setFreezes(next);
    appendActivity('freeze', 'Used a forgiving Streak Freeze for today');
    flash('Streak Freeze applied — take your rest guilt-free');
  };

  const handleCopyInvite = async () => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const link = `${origin}/app/profile?ref=${profile.inviteCode}`;
    try {
      await navigator.clipboard.writeText(link);
      flash(`Copied invite link (${profile.inviteCode})`);
    } catch {
      flash(`Invite code: ${profile.inviteCode}`);
    }
  };

  const handleAddFriend = (e: React.FormEvent) => {
    e.preventDefault();
    const rawName = newFriendName.trim();
    const rawUser = slugifyUsername(newFriendUsername || rawName);
    if (!rawName && !newFriendUsername.trim()) return;
    if (friends.some((f) => f.username === rawUser)) {
      flash(`@${rawUser} is already in your circle`);
      return;
    }
    const item: FriendItem = {
      id: `fr_${Date.now()}`,
      name: rawName || rawUser,
      username: rawUser,
      avatarColor: FRIEND_COLORS[friends.length % FRIEND_COLORS.length],
      mood: 'Available',
      streak: Math.floor(Math.random() * 10) + 1,
      weeklyXp: Math.floor(Math.random() * 700) + 300,
      level: Math.floor(Math.random() * 4) + 2,
      status: 'accepted',
      kudos: 0,
      note: newFriendNote.trim() || undefined,
    };
    const next = [item, ...friends];
    setFriends(next);
    saveFriends(next);
    appendActivity('friend', `Added @${item.username} to Accountability Circle`);
    setNewFriendName('');
    setNewFriendUsername('');
    setNewFriendNote('');
    flash(`Added ${item.name} to your circle`);
  };

  const handleAcceptFriend = (id: string) => {
    const target = friends.find((f) => f.id === id);
    const next = friends.map((f) => (f.id === id ? { ...f, status: 'accepted' as const } : f));
    setFriends(next);
    saveFriends(next);
    if (target) appendActivity('friend', `Accepted friend request from ${target.name}`);
    flash('Friend request accepted');
  };

  const handleRemoveFriend = (id: string) => {
    const next = friends.filter((f) => f.id !== id);
    setFriends(next);
    saveFriends(next);
    flash('Removed from circle');
  };

  const handleCheerFriend = (id: string) => {
    const target = friends.find((f) => f.id === id);
    if (!target) return;
    const next = friends.map((f) =>
      f.id === id ? { ...f, kudos: f.kudos + 1, lastCheeredAt: new Date().toISOString() } : f
    );
    setFriends(next);
    saveFriends(next);
    appendActivity('kudos', `Cheered ${target.name} (+1 kudos)`);
    flash(`Sent a cheer to ${target.name} 🎉`);
  };

  const handleJoinPreset = (key: string) => {
    const p = PRESET_CHALLENGES.find((x) => x.key === key);
    if (!p) return;
    const ch: ChallengeItem = {
      id: `ch_${Date.now()}`,
      title: p.title,
      description: p.description,
      category: p.category,
      target: p.target,
      unit: p.unit,
      progress: 0,
      durationDays: p.durationDays,
      startDate: isoDay(),
      scope: p.scope,
      participants: p.scope === 'friends' ? ['You', ...acceptedFriends.slice(0, 2).map((f) => f.name)] : ['You'],
      xpReward: p.xpReward,
      checkIns: [],
      completed: false,
    };
    const next = [ch, ...challenges];
    setChallenges(next);
    saveChallenges(next);
    appendActivity('challenge', `Joined challenge: ${ch.title}`);
    flash(`Joined "${ch.title}"`);
  };

  const handleCreateChallenge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chTitle.trim()) return;
    const ch: ChallengeItem = {
      id: `ch_${Date.now()}`,
      title: chTitle.trim(),
      description: chDesc.trim() || 'Stay consistent one check-in at a time.',
      category: chCategory,
      target: Math.max(1, Number(chTarget) || 1),
      unit: chUnit.trim() || 'days',
      progress: 0,
      durationDays: Math.max(1, Number(chDays) || 7),
      startDate: isoDay(),
      scope: chScope,
      participants: chScope === 'friends' ? ['You', ...acceptedFriends.slice(0, 2).map((f) => f.name)] : ['You'],
      xpReward: Math.min(1000, Math.max(150, Math.round((Number(chTarget) || 1) * 25))),
      checkIns: [],
      completed: false,
    };
    const next = [ch, ...challenges];
    setChallenges(next);
    saveChallenges(next);
    appendActivity('challenge', `Created challenge: ${ch.title}`);
    setChTitle('');
    setChDesc('');
    setChTarget(14);
    setChUnit('days');
    setChDays(14);
    setShowCreateChallenge(false);
    flash(`Created "${ch.title}"`);
  };

  const startEditChallenge = (c: ChallengeItem) => {
    setEditingChId(c.id);
    setEditChTitle(c.title);
    setEditChDesc(c.description);
    setEditChTarget(c.target);
    setEditChUnit(c.unit);
    setEditChScope(c.scope);
  };

  const saveEditChallenge = (id: string) => {
    const next = challenges.map((c) => {
      if (c.id !== id) return c;
      const target = Math.max(1, Number(editChTarget) || 1);
      return {
        ...c,
        title: editChTitle.trim() || c.title,
        description: editChDesc.trim() || c.description,
        target,
        unit: editChUnit.trim() || c.unit,
        scope: editChScope,
        completed: c.progress >= target,
      };
    });
    setChallenges(next);
    saveChallenges(next);
    setEditingChId(null);
    flash('Challenge updated');
  };

  const handleDeleteChallenge = (id: string) => {
    const next = challenges.filter((c) => c.id !== id);
    setChallenges(next);
    saveChallenges(next);
    flash('Challenge removed');
  };

  const submitCheckIn = (c: ChallengeItem) => {
    const delta = checkInSkipped ? 0 : Math.max(1, Number(checkInDelta) || 1);
    const entry = {
      date: isoDay(),
      delta,
      note: checkInNote.trim() || undefined,
      skipped: checkInSkipped || undefined,
    };
    const next = challenges.map((item) => {
      if (item.id !== c.id) return item;
      const progress = Math.min(item.target, item.progress + delta);
      const completed = progress >= item.target;
      return {
        ...item,
        progress,
        completed,
        checkIns: [entry, ...item.checkIns],
      };
    });
    setChallenges(next);
    saveChallenges(next);
    if (checkInSkipped) {
      appendActivity('checkin', `Logged a rest note on "${c.title}"`);
      flash('Rest note saved — no guilt, see you tomorrow');
    } else {
      const updated = next.find((x) => x.id === c.id);
      if (updated?.completed && !c.completed) {
        appendActivity('badge', `Completed challenge "${c.title}" (+${c.xpReward} XP)`);
        flash(`Challenge completed! +${c.xpReward} XP 🏆`);
      } else {
        appendActivity('checkin', `Checked in +${delta} ${c.unit} on "${c.title}"`);
        flash(`Checked in +${delta} ${c.unit} (+25 XP)`);
      }
    }
    setCheckInChId(null);
    setCheckInDelta(1);
    setCheckInNote('');
    setCheckInSkipped(false);
  };

  const initials = (profile.displayName || user.name || user.email || 'C').charAt(0).toUpperCase();
  const bannerStyle: React.CSSProperties = profile.bannerUrl
    ? { backgroundImage: `url(${profile.bannerUrl})`, backgroundSize: 'cover', backgroundPosition: 'center' }
    : { background: profile.bannerGradient || PRESET_BANNERS[0].css };

  return (
    <div className="space-y-6 pb-16">
      {/* Hidden file inputs for quick click-to-upload */}
      <input ref={bannerInputRef} type="file" accept="image/*" className="hidden" onChange={handleUploadBanner} />
      <input ref={avatarInputRef} type="file" accept="image/*" className="hidden" onChange={handleUploadAvatar} />

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-2xl bg-emerald-500/20 border border-emerald-400/35 text-emerald-200 text-xs font-medium backdrop-blur-md shadow-2xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Hero Profile Card */}
      <div className="cad-card overflow-hidden p-0">
        {/* Banner */}
        <div className="relative h-44 sm:h-52 w-full" style={bannerStyle}>
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
          <div className="absolute top-3 right-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => bannerInputRef.current?.click()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/55 hover:bg-black/75 border border-white/15 text-xs font-medium text-white backdrop-blur-md transition"
            >
              <Camera className="w-3.5 h-3.5" /> Change banner
            </button>
          </div>
          <div className="absolute bottom-3 right-3 hidden sm:flex items-center gap-2">
            <Link
              href="/app/settings?tab=billing"
              className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-400/35 text-[11px] font-semibold text-amber-200 backdrop-blur-md hover:bg-amber-400/30 transition"
            >
              <Crown className="w-3 h-3" />
              {planDef.name}
              {billingStatus === 'trialing' ? ` · ${trialDaysLeft}d trial left` : ''}
            </Link>
            <span className="px-2.5 py-1 rounded-full bg-black/50 border border-white/15 text-[11px] text-zinc-200 backdrop-blur-md flex items-center gap-1">
              {profile.visibility === 'public' ? <Globe className="w-3 h-3" /> : profile.visibility === 'friends' ? <Users className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
              {profile.visibility === 'public' ? 'Public' : profile.visibility === 'friends' ? 'Friends only' : 'Private'}
            </span>
          </div>
        </div>

        {/* Profile Body */}
        <div className="px-5 sm:px-7 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12 sm:-mt-14 relative z-10">
            <div className="flex items-end gap-4">
              {/* Avatar */}
              <div className="relative group shrink-0">
                <div
                  className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl overflow-hidden flex items-center justify-center text-3xl font-bold text-white shadow-2xl bg-zinc-900"
                  style={{ border: `3px solid ${profile.accentRing || '#818cf8'}` }}
                >
                  {profile.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={profile.avatarUrl} alt={profile.displayName} className="w-full h-full object-cover" />
                  ) : (
                    <span>{initials}</span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => avatarInputRef.current?.click()}
                  title="Upload avatar photo"
                  className="absolute bottom-1 right-1 w-8 h-8 rounded-xl bg-black/75 border border-white/20 text-white flex items-center justify-center hover:bg-black transition"
                >
                  <Camera className="w-3.5 h-3.5" />
                </button>
                <span
                  className="absolute -top-2 -right-2 px-2 py-0.5 rounded-full text-[10px] font-bold text-black shadow-lg"
                  style={{ background: profile.accentRing || 'var(--accent)' }}
                >
                  Lv.{levelInfo.level}
                </span>
              </div>

              <div className="pb-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-bold text-white truncate">{profile.displayName}</h1>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-white/[0.08] border border-white/10 text-zinc-200 font-medium">
                    {currentMoodMeta.emoji} {profile.statusMood}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-zinc-400">@{profile.username} · Joined {profile.joinedAt}</p>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleUseStreakFreeze}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/30 text-xs font-medium text-sky-200 transition"
                title="Protect today's streak without guilt"
              >
                <Snowflake className="w-3.5 h-3.5" />
                Freeze ({freezes.tokensLeft})
              </button>
              <button
                type="button"
                onClick={handleCopyInvite}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs font-medium text-white transition"
              >
                <Copy className="w-3.5 h-3.5" />
                Invite Link
              </button>
              <button
                type="button"
                onClick={() => setTab('edit')}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-black hover:bg-zinc-200 text-xs font-semibold transition"
              >
                <Edit3 className="w-3.5 h-3.5" />
                Edit Profile
              </button>
            </div>
          </div>

          {/* Bio & Metadata */}
          <div className="mt-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <p className="text-sm text-zinc-200 leading-relaxed">{profile.bio}</p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-zinc-400">
                {profile.location && (
                  <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {profile.location}</span>
                )}
                {profile.role && (
                  <span className="flex items-center gap-1"><Briefcase className="w-3.5 h-3.5" /> {profile.role}</span>
                )}
                {profile.socials.github && (
                  <a href={profile.socials.github.startsWith('http') ? profile.socials.github : `https://github.com/${profile.socials.github}`} target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:text-white transition">
                    <Link2 className="w-3.5 h-3.5" /> GitHub
                  </a>
                )}
                {profile.socials.x && (
                  <a href={profile.socials.x.startsWith('http') ? profile.socials.x : `https://x.com/${profile.socials.x.replace(/^@/, '')}`} target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:text-white transition">
                    <Link2 className="w-3.5 h-3.5" /> X
                  </a>
                )}
                {profile.socials.instagram && (
                  <a href={profile.socials.instagram.startsWith('http') ? profile.socials.instagram : `https://instagram.com/${profile.socials.instagram.replace(/^@/, '')}`} target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:text-white transition">
                    <Link2 className="w-3.5 h-3.5" /> Instagram
                  </a>
                )}
                {profile.socials.linkedin && (
                  <a href={profile.socials.linkedin.startsWith('http') ? profile.socials.linkedin : `https://linkedin.com/in/${profile.socials.linkedin}`} target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:text-white transition">
                    <Link2 className="w-3.5 h-3.5" /> LinkedIn
                  </a>
                )}
                {profile.socials.website && (
                  <a href={profile.socials.website.startsWith('http') ? profile.socials.website : `https://${profile.socials.website}`} target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:text-white transition">
                    <Globe className="w-3.5 h-3.5" /> Website
                  </a>
                )}
              </div>
            </div>

            {/* Quick mood switcher */}
            <div className="flex flex-wrap items-center gap-1.5">
              {STATUS_MOODS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => handleQuickMood(m.id)}
                  title={m.desc}
                  className={`px-2.5 py-1 rounded-full text-[11px] border transition ${
                    profile.statusMood === m.id
                      ? 'bg-white text-black border-white font-semibold'
                      : 'bg-white/[0.04] text-zinc-400 border-white/[0.08] hover:text-white hover:border-white/20'
                  }`}
                >
                  {m.emoji} {m.id}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        <div className="cad-card p-4">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Current Streak</span>
            <Flame className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-white mt-1 tabular-nums">{activity?.currentStreak || 0}d</div>
          <div className="text-[11px] text-zinc-500">Best: {activity?.longestStreak || 0}d</div>
        </div>

        <div className="cad-card p-4 col-span-2 md:col-span-1 xl:col-span-2">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Level {levelInfo.level} · {totalXp.toLocaleString()} XP</span>
            <Sparkles className="w-4 h-4 text-violet-400" />
          </div>
          <div className="h-2.5 rounded-full bg-white/[0.08] overflow-hidden mt-3">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${levelInfo.pct}%`, background: profile.accentRing || 'var(--accent)' }}
            />
          </div>
          <div className="text-[11px] text-zinc-500 mt-1.5 tabular-nums">
            {levelInfo.currentXp} / {levelInfo.nextLevelXp} XP to Level {levelInfo.level + 1}
          </div>
        </div>

        <div className="cad-card p-4">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Study &amp; Focus</span>
            <Clock className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-2xl font-bold text-white mt-1 tabular-nums">{activity?.focusHours || 0}h</div>
          <div className="text-[11px] text-zinc-500">{activity?.chaptersDone || 0} chapters done</div>
        </div>

        <div className="cad-card p-4">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Friends Circle</span>
            <Users className="w-4 h-4 text-pink-400" />
          </div>
          <div className="text-2xl font-bold text-white mt-1 tabular-nums">{acceptedFriends.length}</div>
          <div className="text-[11px] text-zinc-500">
            {pendingFriends.length > 0 ? `${pendingFriends.length} pending invite` : 'Accountability ready'}
          </div>
        </div>

        <div className="cad-card p-4">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Challenges</span>
            <Trophy className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-white mt-1 tabular-nums">{challenges.length}</div>
          <div className="text-[11px] text-zinc-500">{completedChallenges.length} completed</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {(
          [
            { id: 'overview', label: 'Overview', icon: Activity },
            { id: 'friends', label: `Friends (${acceptedFriends.length})`, icon: Users },
            { id: 'challenges', label: `Challenges (${challenges.length})`, icon: Trophy },
            { id: 'badges', label: `Badges (${badgesWithState.filter((b) => b.unlocked).length}/${badgesWithState.length})`, icon: Award },
            { id: 'edit', label: 'Edit Profile', icon: Edit3 },
          ] as { id: ProfileTab; label: string; icon: React.ComponentType<{ className?: string }> }[]
        ).map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`shrink-0 flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium border transition ${
                active
                  ? 'bg-white text-black border-white font-semibold'
                  : 'bg-white/[0.04] text-zinc-400 border-white/[0.08] hover:text-white hover:bg-white/[0.08]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW */}
      {tab === 'overview' && (
        <div className="grid lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 space-y-5">
            {/* 12-Week Activity Heatmap */}
            <div className="cad-card p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold text-white">12-Week Consistency Heatmap</h2>
                  <p className="text-xs text-zinc-400">Powered by your real habits, focus sessions, and challenge check-ins. Frozen days protect your streak.</p>
                </div>
                <div className="flex items-center gap-1.5 text-[10px] text-zinc-500">
                  <span>Less</span>
                  <span className="w-3 h-3 rounded-sm bg-white/[0.06]" />
                  <span className="w-3 h-3 rounded-sm bg-emerald-500/35" />
                  <span className="w-3 h-3 rounded-sm bg-emerald-500/65" />
                  <span className="w-3 h-3 rounded-sm bg-emerald-400" />
                  <span>More</span>
                  <span className="w-3 h-3 rounded-sm bg-sky-400/70 ml-1" title="Streak Freeze" />
                  <span>Freeze</span>
                </div>
              </div>

              <div className="grid grid-cols-12 sm:grid-cols-[repeat(14,minmax(0,1fr))] gap-1.5">
                {(activity?.heatmap || []).map((cell) => {
                  const bg = cell.frozen
                    ? 'bg-sky-400/75 border-sky-300/40'
                    : cell.count === 0
                    ? 'bg-white/[0.05] border-white/[0.04]'
                    : cell.count === 1
                    ? 'bg-emerald-500/35 border-emerald-500/30'
                    : cell.count <= 3
                    ? 'bg-emerald-500/65 border-emerald-400/40'
                    : 'bg-emerald-400 border-emerald-300/60';
                  return (
                    <div
                      key={cell.date}
                      title={`${cell.date}: ${cell.frozen ? 'Streak Freeze used' : `${cell.count} actions`}`}
                      className={`aspect-square rounded-[5px] border ${bg} transition hover:scale-110`}
                    />
                  );
                })}
              </div>
            </div>

            {/* Pinned Goals & Top Study Subjects */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="cad-card p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                    <Target className="w-4 h-4 text-amber-400" /> Pinned Focus
                  </h3>
                  <button type="button" onClick={() => setTab('edit')} className="text-[11px] text-zinc-400 hover:text-white">
                    Edit
                  </button>
                </div>
                <ul className="space-y-2">
                  {profile.pinnedGoals.length ? (
                    profile.pinnedGoals.map((g, i) => (
                      <li key={i} className="text-xs text-zinc-200 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/[0.06]">
                        {g}
                      </li>
                    ))
                  ) : (
                    <li className="text-xs text-zinc-500">Pin your top 3 goals in Edit Profile.</li>
                  )}
                </ul>
              </div>

              <div className="cad-card p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-violet-400" /> Active Study Boards
                  </h3>
                  <Link href="/app/study" className="text-[11px] text-zinc-400 hover:text-white">Open →</Link>
                </div>
                <div className="space-y-2.5">
                  {(activity?.topSubjects || []).length ? (
                    activity!.topSubjects.map((s) => (
                      <div key={s.title} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-zinc-200 truncate">{s.title}</span>
                          <span className="text-zinc-400 tabular-nums">{s.progress}%</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
                          <div className="h-full rounded-full bg-violet-400" style={{ width: `${s.progress}%` }} />
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-zinc-500">Create a subject in Study to highlight your exam progress here.</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right column: Leaderboard preview + Activity Feed */}
          <div className="space-y-5">
            <div className="cad-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">Weekly Leaderboard</h3>
                <button type="button" onClick={() => setTab('friends')} className="text-[11px] text-zinc-400 hover:text-white">
                  See all →
                </button>
              </div>
              <div className="space-y-2">
                {leaderboard.slice(0, 4).map((entry, idx) => (
                  <div
                    key={entry.id}
                    className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border ${
                      entry.isMe ? 'bg-white/[0.08] border-white/20' : 'bg-white/[0.03] border-white/[0.05]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-xs font-bold text-zinc-400 w-4">{idx + 1}</span>
                      <span
                        className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold text-black shrink-0 overflow-hidden"
                        style={{ background: entry.avatarColor }}
                      >
                        {entry.avatarUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={entry.avatarUrl} alt={entry.name} className="w-full h-full object-cover" />
                        ) : (
                          entry.name.charAt(0).toUpperCase()
                        )}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-white truncate">{entry.isMe ? `${entry.name} (You)` : entry.name}</div>
                        <div className="text-[10px] text-zinc-500">🔥 {entry.streak}d · Lv.{entry.level}</div>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-emerald-300 tabular-nums shrink-0">{entry.weeklyXp} XP</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="cad-card p-5 space-y-3">
              <h3 className="text-sm font-semibold text-white">Recent Activity</h3>
              {feed.length ? (
                <div className="space-y-2.5">
                  {feed.slice(0, 6).map((item) => (
                    <div key={item.id} className="flex items-start justify-between gap-2 text-xs">
                      <span className="text-zinc-300 leading-snug">{item.text}</span>
                      <span className="text-[10px] text-zinc-500 shrink-0">{relativeTime(item.timestamp)}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-zinc-500">Check in on a challenge, cheer a friend, or use a Streak Freeze to populate your feed.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: FRIENDS */}
      {tab === 'friends' && (
        <div className="grid lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 space-y-5">
            {/* Add friend & Invite */}
            <div className="cad-card p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold text-white">Accountability Circle</h2>
                  <p className="text-xs text-zinc-400">Share streaks privately, send quick cheers, and stay consistent together.</p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyInvite}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/10 text-xs font-mono text-white transition"
                >
                  <Copy className="w-3.5 h-3.5" /> {profile.inviteCode}
                </button>
              </div>

              <form onSubmit={handleAddFriend} className="grid sm:grid-cols-4 gap-2">
                <input
                  value={newFriendName}
                  onChange={(e) => setNewFriendName(e.target.value)}
                  placeholder="Friend's name"
                  className="px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:outline-none focus:border-white/30"
                />
                <input
                  value={newFriendUsername}
                  onChange={(e) => setNewFriendUsername(e.target.value)}
                  placeholder="@username"
                  className="px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:outline-none focus:border-white/30"
                />
                <input
                  value={newFriendNote}
                  onChange={(e) => setNewFriendNote(e.target.value)}
                  placeholder="Goal / study note (optional)"
                  className="px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:outline-none focus:border-white/30"
                />
                <button
                  type="submit"
                  className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-white text-black text-xs font-semibold hover:bg-zinc-200 transition"
                >
                  <UserPlus className="w-3.5 h-3.5" /> Add friend
                </button>
              </form>
            </div>

            {/* Pending invites */}
            {pendingFriends.length > 0 && (
              <div className="cad-card p-5 space-y-3">
                <h3 className="text-sm font-semibold text-white">Pending Requests ({pendingFriends.length})</h3>
                <div className="space-y-2">
                  {pendingFriends.map((f) => (
                    <div key={f.id} className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-white/[0.04] border border-white/[0.07]">
                      <div className="flex items-center gap-3">
                        <span className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-black" style={{ background: f.avatarColor }}>
                          {f.name.charAt(0).toUpperCase()}
                        </span>
                        <div>
                          <div className="text-sm font-medium text-white">{f.name} <span className="text-xs text-zinc-500">@{f.username}</span></div>
                          <div className="text-xs text-zinc-400">{f.note || `🔥 ${f.streak}d streak`}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button type="button" onClick={() => handleAcceptFriend(f.id)} className="px-3 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-medium hover:bg-emerald-500/30 transition">
                          Accept
                        </button>
                        <button type="button" onClick={() => handleRemoveFriend(f.id)} className="px-3 py-1.5 rounded-lg bg-white/[0.05] text-zinc-400 text-xs hover:text-rose-300 transition">
                          Decline
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Accepted friends */}
            <div className="grid sm:grid-cols-2 gap-3">
              {acceptedFriends.map((f) => {
                const moodMeta = STATUS_MOODS.find((m) => m.id === f.mood);
                return (
                  <div key={f.id} className="cad-card p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-10 h-10 rounded-2xl flex items-center justify-center text-sm font-bold text-black shrink-0" style={{ background: f.avatarColor }}>
                          {f.name.charAt(0).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-white truncate">{f.name}</div>
                          <div className="text-xs text-zinc-500">@{f.username} · Lv.{f.level}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveFriend(f.id)}
                        title="Remove friend"
                        className="p-1.5 rounded-lg text-zinc-600 hover:text-rose-400 hover:bg-white/[0.05] transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="px-2 py-0.5 rounded-full bg-white/[0.06] text-zinc-300">{moodMeta?.emoji} {f.mood}</span>
                      <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300">🔥 {f.streak}d streak</span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300">{f.weeklyXp} XP</span>
                    </div>
                    {f.note && <p className="text-xs text-zinc-400">{f.note}</p>}
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] text-zinc-500">{f.kudos} cheers received</span>
                      <button
                        type="button"
                        onClick={() => handleCheerFriend(f.id)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-pink-500/15 hover:bg-pink-500/25 border border-pink-400/25 text-pink-200 text-xs font-medium transition"
                      >
                        <Heart className="w-3.5 h-3.5" /> Cheer / Nudge
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Full Weekly Leaderboard */}
          <div className="cad-card p-5 space-y-4 h-fit">
            <div>
              <h3 className="text-sm font-semibold text-white">Weekly XP Leaderboard</h3>
              <p className="text-xs text-zinc-400">Friendly motivation with your accountability circle.</p>
            </div>
            <div className="space-y-2">
              {leaderboard.map((entry, idx) => (
                <div
                  key={entry.id}
                  className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border ${
                    entry.isMe ? 'bg-white/[0.08] border-white/25' : 'bg-white/[0.03] border-white/[0.06]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className={`text-xs font-bold w-5 text-center ${idx === 0 ? 'text-amber-400' : idx === 1 ? 'text-zinc-300' : 'text-zinc-500'}`}>
                      {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : idx + 1}
                    </span>
                    <span className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-black shrink-0 overflow-hidden" style={{ background: entry.avatarColor }}>
                      {entry.avatarUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={entry.avatarUrl} alt={entry.name} className="w-full h-full object-cover" />
                      ) : (
                        entry.name.charAt(0).toUpperCase()
                      )}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white truncate">{entry.isMe ? `${entry.name} (You)` : entry.name}</div>
                      <div className="text-[10px] text-zinc-500">@{entry.username} · 🔥 {entry.streak}d</div>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-emerald-300 tabular-nums shrink-0">{entry.weeklyXp}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CHALLENGES */}
      {tab === 'challenges' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-white">Active &amp; Group Challenges</h2>
              <p className="text-xs text-zinc-400">One-tap check-ins with optional forgiving reflection notes. Edit any challenge inline anytime.</p>
            </div>
            <button
              type="button"
              onClick={() => setShowCreateChallenge((v) => !v)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-black text-xs font-semibold hover:bg-zinc-200 transition"
            >
              {showCreateChallenge ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
              {showCreateChallenge ? 'Cancel' : 'Create Challenge'}
            </button>
          </div>

          {showCreateChallenge && (
            <form onSubmit={handleCreateChallenge} className="cad-card p-5 space-y-3">
              <div className="text-sm font-semibold text-white">New custom challenge</div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <input
                  required
                  value={chTitle}
                  onChange={(e) => setChTitle(e.target.value)}
                  placeholder="Challenge title (e.g. Read 20 min daily)"
                  className="px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:outline-none focus:border-white/30"
                />
                <input
                  value={chDesc}
                  onChange={(e) => setChDesc(e.target.value)}
                  placeholder="Short description"
                  className="px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:outline-none focus:border-white/30"
                />
                <select
                  value={chCategory}
                  onChange={(e) => setChCategory(e.target.value as ChallengeCategory)}
                  className="px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:outline-none"
                >
                  <option value="habits" className="bg-zinc-900">Habits</option>
                  <option value="study" className="bg-zinc-900">Study</option>
                  <option value="fitness" className="bg-zinc-900">Fitness</option>
                  <option value="reading" className="bg-zinc-900">Reading</option>
                  <option value="finance" className="bg-zinc-900">Finance</option>
                  <option value="mindset" className="bg-zinc-900">Mindset</option>
                </select>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min={1}
                    value={chTarget}
                    onChange={(e) => setChTarget(Number(e.target.value))}
                    placeholder="Target"
                    className="w-24 px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:outline-none"
                  />
                  <input
                    value={chUnit}
                    onChange={(e) => setChUnit(e.target.value)}
                    placeholder="Unit (days, hrs...)"
                    className="flex-1 px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:outline-none"
                  />
                </div>
                <input
                  type="number"
                  min={1}
                  value={chDays}
                  onChange={(e) => setChDays(Number(e.target.value))}
                  placeholder="Duration (days)"
                  className="px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:outline-none"
                />
                <select
                  value={chScope}
                  onChange={(e) => setChScope(e.target.value as 'solo' | 'friends')}
                  className="px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:outline-none"
                >
                  <option value="friends" className="bg-zinc-900">Group (Friends)</option>
                  <option value="solo" className="bg-zinc-900">Solo</option>
                </select>
              </div>
              <div className="flex justify-end">
                <button type="submit" className="px-4 py-2 rounded-xl bg-white text-black text-xs font-semibold hover:bg-zinc-200 transition">
                  Launch challenge
                </button>
              </div>
            </form>
          )}

          {/* Active challenge cards */}
          <div className="grid md:grid-cols-2 gap-4">
            {challenges.map((c) => {
              const pct = Math.min(100, Math.round((c.progress / Math.max(1, c.target)) * 100));
              const accent = CATEGORY_COLORS[c.category] || '#818cf8';
              const isEditing = editingChId === c.id;
              const isCheckingIn = checkInChId === c.id;
              return (
                <div key={c.id} className="cad-card p-5 space-y-4">
                  {isEditing ? (
                    <div className="space-y-2.5">
                      <input
                        value={editChTitle}
                        onChange={(e) => setEditChTitle(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-sm text-white focus:outline-none"
                      />
                      <input
                        value={editChDesc}
                        onChange={(e) => setEditChDesc(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-xs text-zinc-200 focus:outline-none"
                      />
                      <div className="grid grid-cols-3 gap-2">
                        <input
                          type="number"
                          min={1}
                          value={editChTarget}
                          onChange={(e) => setEditChTarget(Number(e.target.value))}
                          className="px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-xs text-white"
                        />
                        <input
                          value={editChUnit}
                          onChange={(e) => setEditChUnit(e.target.value)}
                          className="px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-xs text-white"
                        />
                        <select
                          value={editChScope}
                          onChange={(e) => setEditChScope(e.target.value as 'solo' | 'friends')}
                          className="px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-xs text-white"
                        >
                          <option value="friends" className="bg-zinc-900">Friends</option>
                          <option value="solo" className="bg-zinc-900">Solo</option>
                        </select>
                      </div>
                      <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => setEditingChId(null)} className="px-3 py-1.5 rounded-lg bg-white/[0.06] text-xs text-zinc-300">Cancel</button>
                        <button type="button" onClick={() => saveEditChallenge(c.id)} className="px-3 py-1.5 rounded-lg bg-white text-black text-xs font-semibold">Save</button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full" style={{ background: `${accent}22`, color: accent }}>
                              {c.category}
                            </span>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/[0.06] text-zinc-300">
                              {c.scope === 'friends' ? 'Group' : 'Solo'} · {c.durationDays}d
                            </span>
                            {c.completed && (
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-semibold">
                                Completed 🏆
                              </span>
                            )}
                          </div>
                          <h3 className="text-base font-semibold text-white">{c.title}</h3>
                          <p className="text-xs text-zinc-400">{c.description}</p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button type="button" onClick={() => startEditChallenge(c)} title="Edit challenge" className="p-1.5 rounded-lg text-zinc-500 hover:text-white hover:bg-white/[0.06]">
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button type="button" onClick={() => handleDeleteChallenge(c.id)} title="Delete challenge" className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-white/[0.06]">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-zinc-300 font-medium tabular-nums">
                            {c.progress} / {c.target} {c.unit}
                          </span>
                          <span className="text-zinc-400 tabular-nums">{pct}% · +{c.xpReward} XP</span>
                        </div>
                        <div className="h-2 rounded-full bg-white/[0.08] overflow-hidden">
                          <div className="h-full rounded-full transition-all duration-300" style={{ width: `${pct}%`, background: accent }} />
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-400">
                        <span>{c.participants.join(', ')}</span>
                        {!c.completed && (
                          <button
                            type="button"
                            onClick={() => {
                              setCheckInChId(isCheckingIn ? null : c.id);
                              setCheckInDelta(1);
                              setCheckInNote('');
                              setCheckInSkipped(false);
                            }}
                            className="px-3 py-1.5 rounded-xl bg-white text-black text-xs font-semibold hover:bg-zinc-200 transition"
                          >
                            {isCheckingIn ? 'Close' : '+ Check in'}
                          </button>
                        )}
                      </div>

                      {isCheckingIn && (
                        <div className="p-3 rounded-xl bg-black/35 border border-white/10 space-y-2.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <label className="flex items-center gap-1.5 text-xs text-zinc-300">
                              <input
                                type="checkbox"
                                checked={checkInSkipped}
                                onChange={(e) => setCheckInSkipped(e.target.checked)}
                                className="rounded"
                              />
                              Log forgiving rest day (no penalty)
                            </label>
                            {!checkInSkipped && (
                              <input
                                type="number"
                                min={1}
                                value={checkInDelta}
                                onChange={(e) => setCheckInDelta(Number(e.target.value))}
                                className="w-20 px-2.5 py-1 rounded-lg bg-black/50 border border-white/15 text-xs text-white"
                              />
                            )}
                          </div>
                          <input
                            value={checkInNote}
                            onChange={(e) => setCheckInNote(e.target.value)}
                            placeholder={checkInSkipped ? 'Quick reflection note (e.g. exam recovery)...' : 'Optional note (what went well?)...'}
                            className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/10 text-xs text-white focus:outline-none"
                          />
                          <div className="flex justify-end">
                            <button
                              type="button"
                              onClick={() => submitCheckIn(c)}
                              className="px-3.5 py-1.5 rounded-lg bg-emerald-500 text-black text-xs font-semibold hover:bg-emerald-400 transition"
                            >
                              {checkInSkipped ? 'Save rest note' : `Log +${checkInDelta} ${c.unit}`}
                            </button>
                          </div>
                        </div>
                      )}

                      {c.checkIns.length > 0 && (
                        <div className="pt-1 border-t border-white/[0.06] space-y-1">
                          {c.checkIns.slice(0, 2).map((ci, idx) => (
                            <div key={idx} className="text-[11px] text-zinc-500 flex items-center justify-between gap-2">
                              <span className="truncate">
                                {ci.skipped ? '🌿 Rest note' : `+${ci.delta} ${c.unit}`}
                                {ci.note ? ` — ${ci.note}` : ''}
                              </span>
                              <span className="shrink-0">{ci.date}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>

          {/* Preset Challenges Catalog */}
          <div className="cad-card p-5 space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-white">Popular Challenges — 1-Click Join</h3>
              <p className="text-xs text-zinc-400">Pick a proven community template and start immediately.</p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {PRESET_CHALLENGES.map((p) => {
                const already = challenges.some((c) => c.title === p.title);
                const accent = CATEGORY_COLORS[p.category];
                return (
                  <div key={p.key} className="p-4 rounded-2xl bg-black/30 border border-white/[0.08] flex flex-col justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: accent }}>{p.category}</span>
                        <span className="text-[10px] text-zinc-400">+{p.xpReward} XP</span>
                      </div>
                      <div className="text-sm font-semibold text-white">{p.title}</div>
                      <p className="text-xs text-zinc-400">{p.description}</p>
                    </div>
                    <button
                      type="button"
                      disabled={already}
                      onClick={() => handleJoinPreset(p.key)}
                      className={`w-full py-2 rounded-xl text-xs font-semibold transition ${
                        already ? 'bg-white/[0.06] text-zinc-500 cursor-default' : 'bg-white/[0.1] hover:bg-white/[0.18] text-white'
                      }`}
                    >
                      {already ? 'Joined ✓' : 'Join challenge'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: BADGES & STATS */}
      {tab === 'badges' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Tasks tracked', val: metrics.todosCount },
              { label: 'Habits active', val: metrics.habitsCount },
              { label: 'Chapters done', val: metrics.chaptersDone },
              { label: 'Books shelved', val: metrics.booksCount },
              { label: 'Goals set', val: metrics.goalsCount },
              { label: 'Workouts logged', val: metrics.gymCount },
              { label: 'Finance entries', val: metrics.financeCount },
              { label: 'Badges unlocked', val: `${badgesWithState.filter((b) => b.unlocked).length}/${badgesWithState.length}` },
            ].map((s) => (
              <div key={s.label} className="cad-card p-4">
                <div className="text-xs text-zinc-400">{s.label}</div>
                <div className="text-2xl font-bold text-white mt-1 tabular-nums">{s.val}</div>
              </div>
            ))}
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {badgesWithState.map((b) => (
              <div
                key={b.id}
                className={`cad-card p-4 space-y-3 border transition ${
                  b.unlocked ? 'border-white/25' : 'opacity-70'
                }`}
                style={b.unlocked ? { boxShadow: `0 0 24px -10px ${b.color}66` } : undefined}
              >
                <div className="flex items-start justify-between">
                  <span
                    className="w-11 h-11 rounded-2xl flex items-center justify-center text-xl"
                    style={{ background: b.unlocked ? `${b.color}25` : 'rgba(255,255,255,0.05)' }}
                  >
                    {b.emoji}
                  </span>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${b.unlocked ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/[0.06] text-zinc-400'}`}>
                    {b.unlocked ? 'Unlocked' : `+${b.xp} XP`}
                  </span>
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">{b.title}</div>
                  <p className="text-xs text-zinc-400 mt-0.5">{b.desc}</p>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] text-zinc-400 tabular-nums">
                    <span>{b.rawCurrent} / {b.target}</span>
                    <span>{b.pct}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${b.pct}%`, background: b.unlocked ? '#34d399' : b.color }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: EDIT PROFILE */}
      {tab === 'edit' && (
        <form onSubmit={handleSaveProfile} className="grid lg:grid-cols-2 gap-5">
          {/* Banner & Avatar customization */}
          <div className="cad-card p-5 space-y-5">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <Camera className="w-4 h-4 text-pink-400" /> Banner &amp; Avatar Photos
            </h2>

            {/* Banner picker */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs text-zinc-300 font-medium">Banner photo or gradient</span>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => bannerInputRef.current?.click()} className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/[0.08] hover:bg-white/[0.14] text-[11px] text-white">
                    <Upload className="w-3 h-3" /> Upload
                  </button>
                  {draft.bannerUrl && (
                    <button type="button" onClick={() => setDraft({ ...draft, bannerUrl: '' })} className="text-[11px] text-rose-300 hover:underline">
                      Remove
                    </button>
                  )}
                </div>
              </div>
              <input
                value={draft.bannerUrl.startsWith('data:') ? '' : draft.bannerUrl}
                onChange={(e) => setDraft({ ...draft, bannerUrl: e.target.value })}
                placeholder="Or paste banner image URL (https://...)"
                className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:outline-none focus:border-white/30"
              />
              <div className="grid grid-cols-4 gap-2">
                {PRESET_BANNERS.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setDraft({ ...draft, bannerUrl: '', bannerGradient: b.css })}
                    title={b.label}
                    className={`h-10 rounded-xl border transition ${
                      !draft.bannerUrl && draft.bannerGradient === b.css ? 'border-white ring-2 ring-white/30' : 'border-white/10 hover:border-white/40'
                    }`}
                    style={{ background: b.css }}
                  />
                ))}
              </div>
            </div>

            {/* Avatar picker */}
            <div className="space-y-2.5 pt-2 border-t border-white/[0.06]">
              <div className="flex items-center justify-between">
                <span className="text-xs text-zinc-300 font-medium">Avatar photo &amp; ring color</span>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => avatarInputRef.current?.click()} className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/[0.08] hover:bg-white/[0.14] text-[11px] text-white">
                    <Upload className="w-3 h-3" /> Upload
                  </button>
                  {draft.avatarUrl && (
                    <button type="button" onClick={() => setDraft({ ...draft, avatarUrl: '' })} className="text-[11px] text-rose-300 hover:underline">
                      Remove
                    </button>
                  )}
                </div>
              </div>
              <input
                value={draft.avatarUrl.startsWith('data:') ? '' : draft.avatarUrl}
                onChange={(e) => setDraft({ ...draft, avatarUrl: e.target.value })}
                placeholder="Or paste avatar image URL (https://...)"
                className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:outline-none focus:border-white/30"
              />
              <div className="flex flex-wrap items-center gap-2">
                {AVATAR_RING_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setDraft({ ...draft, accentRing: c })}
                    className={`w-7 h-7 rounded-full border-2 transition ${draft.accentRing === c ? 'border-white scale-110' : 'border-transparent opacity-80 hover:opacity-100'}`}
                    style={{ background: c }}
                  />
                ))}
              </div>
            </div>

            {/* Privacy */}
            <div className="space-y-2.5 pt-2 border-t border-white/[0.06]">
              <h3 className="text-xs font-semibold text-white flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-emerald-400" /> Privacy &amp; Visibility
              </h3>
              <div className="grid grid-cols-3 gap-2">
                {(['public', 'friends', 'private'] as ProfileVisibility[]).map((vis) => (
                  <button
                    key={vis}
                    type="button"
                    onClick={() => setDraft({ ...draft, visibility: vis })}
                    className={`px-3 py-2 rounded-xl border text-xs capitalize flex items-center justify-center gap-1.5 transition ${
                      draft.visibility === vis ? 'bg-white text-black border-white font-semibold' : 'bg-black/30 text-zinc-400 border-white/10 hover:text-white'
                    }`}
                  >
                    {vis === 'public' ? <Eye className="w-3 h-3" /> : vis === 'friends' ? <Users className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                    {vis}
                  </button>
                ))}
              </div>
              <div className="space-y-2 pt-1">
                {[
                  { key: 'shareHabits' as const, label: 'Share habit heatmap with friends' },
                  { key: 'shareStudy' as const, label: 'Share study chapters progress' },
                  { key: 'shareStreak' as const, label: 'Show streak on weekly leaderboard' },
                ].map((opt) => (
                  <label key={opt.key} className="flex items-center justify-between text-xs text-zinc-300 cursor-pointer">
                    <span>{opt.label}</span>
                    <input
                      type="checkbox"
                      checked={draft[opt.key]}
                      onChange={(e) => setDraft({ ...draft, [opt.key]: e.target.checked })}
                      className="rounded"
                    />
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Identity & Social Links */}
          <div className="cad-card p-5 space-y-4">
            <h2 className="text-sm font-semibold text-white">Identity, Bio &amp; Social Links</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              <label className="space-y-1 text-xs">
                <span className="text-zinc-400">Display name</span>
                <input
                  value={draft.displayName}
                  onChange={(e) => setDraft({ ...draft, displayName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-white/30"
                />
              </label>
              <label className="space-y-1 text-xs">
                <span className="text-zinc-400">Username</span>
                <input
                  value={draft.username}
                  onChange={(e) => setDraft({ ...draft, username: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-white/30"
                />
              </label>
              <label className="space-y-1 text-xs">
                <span className="text-zinc-400">Location</span>
                <input
                  value={draft.location}
                  onChange={(e) => setDraft({ ...draft, location: e.target.value })}
                  placeholder="Algiers, Algeria"
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-white/30"
                />
              </label>
              <label className="space-y-1 text-xs">
                <span className="text-zinc-400">Role / University</span>
                <input
                  value={draft.role}
                  onChange={(e) => setDraft({ ...draft, role: e.target.value })}
                  placeholder="CS Student, USTHB"
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-white/30"
                />
              </label>
            </div>

            <label className="space-y-1 text-xs block">
              <span className="text-zinc-400">Bio</span>
              <textarea
                rows={3}
                value={draft.bio}
                onChange={(e) => setDraft({ ...draft, bio: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-white/30 resize-none"
              />
            </label>

            <label className="space-y-1 text-xs block">
              <span className="text-zinc-400">Pinned goals (one per line, up to 5)</span>
              <textarea
                rows={3}
                value={pinnedGoalsText}
                onChange={(e) => setPinnedGoalsText(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-white/30 resize-none"
              />
            </label>

            <div className="grid sm:grid-cols-2 gap-3 pt-1">
              {(['github', 'x', 'instagram', 'linkedin', 'website'] as const).map((k) => (
                <label key={k} className="space-y-1 text-xs">
                  <span className="text-zinc-400 capitalize">{k}</span>
                  <input
                    value={draft.socials[k]}
                    onChange={(e) => setDraft({ ...draft, socials: { ...draft.socials, [k]: e.target.value } })}
                    placeholder={k === 'website' ? 'https://yourdomain.com' : `@handle or URL`}
                    className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-white/30"
                  />
                </label>
              ))}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setDraft(profile);
                  setPinnedGoalsText(profile.pinnedGoals.join('\n'));
                  flash('Reverted unsaved changes');
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.06] text-xs text-zinc-300 hover:text-white transition"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
              <button
                type="submit"
                className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-white text-black text-xs font-semibold hover:bg-zinc-200 transition"
              >
                <Check className="w-3.5 h-3.5" /> Save Profile
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
