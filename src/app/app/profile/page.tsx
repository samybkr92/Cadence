'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  Award,
  BookOpen,
  Briefcase,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  Crown,
  Dumbbell,
  Edit3,
  Eye,
  Flame,
  Globe,
  GraduationCap,
  Hammer,
  Heart,
  Leaf,
  Link2,
  Lock,
  MapPin,
  Plus,
  Rocket,
  RotateCcw,
  Shield,
  Snowflake,
  Sparkles,
  Target,
  Timer,
  Trash2,
  Trophy,
  Upload,
  UserPlus,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useUser } from '@/context/UserContext';
import { usePlan } from '@/lib/billing';
import { Avatar, seedAvatar, type AvatarConfig } from '@/components/avatar/Avatar';
import { bannerStyle as patternBannerStyle } from '@/components/avatar/banner';
import { AvatarComposer } from '@/components/profile/AvatarComposer';
import { sanitizeAvatar } from '@/lib/sanitizeAvatar';
import '@/components/profile/avatar-composer.css';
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
  type BadgeIconId,
  type BadgeMetrics,
  type ChallengeCategory,
  type ChallengeItem,
  type FriendItem,
  type MoodIconId,
  type ProfileVisibility,
  type StatusMood,
  type StreakFreezeState,
  type UserProfile,
} from '@/lib/profile';

type ProfileTab = 'overview' | 'character' | 'friends' | 'challenges' | 'badges' | 'edit';
type ChallengeFilter = 'active' | 'completed' | 'discover';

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

const MOOD_ICONS: Record<MoodIconId, React.ComponentType<{ className?: string }>> = {
  target: Target,
  'book-open': BookOpen,
  hammer: Hammer,
  leaf: Leaf,
  sparkles: Sparkles,
};

const BADGE_ICONS: Record<BadgeIconId, React.ComponentType<{ className?: string }>> = {
  rocket: Rocket,
  flame: Flame,
  shield: Shield,
  'graduation-cap': GraduationCap,
  timer: Timer,
  'book-open': BookOpen,
  dumbbell: Dumbbell,
  wallet: Wallet,
  target: Target,
  users: Users,
  trophy: Trophy,
  'check-circle': CheckCircle2,
};

function relativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diffMs / 60000);
  if (min < 1) return 'just now';
  if (min < 60) return `${min}m`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h`;
  return `${Math.floor(hr / 24)}d`;
}

function getInitials(name: string): string {
  const parts = (name || 'C').trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return parts[0].slice(0, 1).toUpperCase();
}

export default function ProfilePage() {
  const { user, setName } = useUser();
  const { planDef, status: billingStatus, trialDaysLeft } = usePlan();

  const [tab, setTab] = useState<ProfileTab>('overview');
  const [challengeFilter, setChallengeFilter] = useState<ChallengeFilter>('active');
  const [profile, setProfile] = useState<UserProfile>(() => loadProfile(user.name, user.email));
  const [draft, setDraft] = useState<UserProfile>(() => loadProfile(user.name, user.email));
  const [avatarDraft, setAvatarDraft] = useState<AvatarConfig>(() => loadProfile(user.name, user.email).avatar);
  const [friends, setFriends] = useState<FriendItem[]>([]);
  const [challenges, setChallenges] = useState<ChallengeItem[]>([]);
  const [feed, setFeed] = useState<ActivityEntry[]>([]);
  const [freezes, setFreezes] = useState<StreakFreezeState>(() => loadStreakFreezes());
  const [counts, setCounts] = useState<OverviewCounts>(DEFAULT_COUNTS);
  const [toast, setToast] = useState('');
  const [hydrated, setHydrated] = useState(false);

  // Popovers & collapsible panels
  const [moodMenuOpen, setMoodMenuOpen] = useState(false);
  const [showAddFriend, setShowAddFriend] = useState(false);
  const [showCreateChallenge, setShowCreateChallenge] = useState(false);
  const moodMenuRef = useRef<HTMLDivElement | null>(null);

  // Friends forms
  const [newFriendName, setNewFriendName] = useState('');
  const [newFriendUsername, setNewFriendUsername] = useState('');
  const [newFriendNote, setNewFriendNote] = useState('');

  // Challenge forms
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

  // Check-in inline
  const [checkInChId, setCheckInChId] = useState<string | null>(null);
  const [checkInDelta, setCheckInDelta] = useState(1);
  const [checkInNote, setCheckInNote] = useState('');
  const [checkInSkipped, setCheckInSkipped] = useState(false);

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
    setAvatarDraft(p.avatar);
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

  useEffect(() => {
    if (!moodMenuOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (moodMenuRef.current && !moodMenuRef.current.contains(e.target as Node)) {
        setMoodMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMoodMenuOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onKey);
    };
  }, [moodMenuOpen]);

  const activity = useMemo(
    () => (hydrated ? computeLocalActivity(challenges, freezes) : null),
    [hydrated, challenges, freezes]
  );

  // Organize 84 days into 12 columns of 7 days (GitHub-style grid)
  const heatmapColumns = useMemo(() => {
    const cells = activity?.heatmap || [];
    const cols: typeof cells[] = [];
    for (let i = 0; i < cells.length; i += 7) {
      cols.push(cells.slice(i, i + 7));
    }
    return cols;
  }, [activity?.heatmap]);

  const activeDaysCount = useMemo(
    () => (activity?.heatmap || []).filter((c) => c.count > 0 || c.frozen).length,
    [activity?.heatmap]
  );

  const acceptedFriends = useMemo(() => friends.filter((f) => f.status === 'accepted'), [friends]);
  const pendingFriends = useMemo(() => friends.filter((f) => f.status === 'pending'), [friends]);
  const activeChallenges = useMemo(() => challenges.filter((c) => !c.completed), [challenges]);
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
        return {
          ...b,
          current: Math.min(current, target),
          rawCurrent: current,
          target,
          unlocked,
          pct: Math.min(100, Math.round((current / target) * 100)),
        };
      }),
    [metrics]
  );

  const unlockedBadgesCount = badgesWithState.filter((b) => b.unlocked).length;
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
      avatarUrl: profile.useCustomPhoto ? profile.avatarUrl : '',
      avatar: profile.avatar,
      mood: profile.statusMood,
      streak: activity?.currentStreak || 0,
      weeklyXp: weeklyUserXp,
      level: levelInfo.level,
      isMe: true,
    };
    const others = acceptedFriends.map((f) => ({
      ...f,
      avatarUrl: '',
      avatar: f.avatar ?? seedAvatar(f.name || f.username),
      isMe: false,
    }));
    return [me, ...others].sort((a, b) => b.weeklyXp - a.weeklyXp);
  }, [profile, user.name, activity?.currentStreak, weeklyUserXp, levelInfo.level, acceptedFriends]);

  const avatarDirty = JSON.stringify(avatarDraft) !== JSON.stringify(profile.avatar);

  const handleSaveCharacter = () => {
    const clean = sanitizeAvatar(avatarDraft);
    if (!clean) {
      flash('Invalid character configuration');
      return;
    }
    const next: UserProfile = {
      ...profile,
      avatar: clean,
      useCustomPhoto: false,
      useCustomBanner: false,
    };
    saveProfile(next);
    setProfile(next);
    setDraft(next);
    setAvatarDraft(clean);
    appendActivity('profile', 'Updated character & banner');
    flash('Character saved');
  };

  const currentMoodMeta = STATUS_MOODS.find((m) => m.id === profile.statusMood) || STATUS_MOODS[0];
  const CurrentMoodIcon = MOOD_ICONS[currentMoodMeta.icon];

  const handleUploadBanner = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageToDataUrl(file, 1280, 420, 0.74);
      const next = { ...draft, bannerUrl: dataUrl, useCustomBanner: true };
      setDraft(next);
      setProfile(next);
      saveProfile(next);
      appendActivity('profile', 'Updated custom banner image');
      flash('Custom banner uploaded');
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
      const next = { ...draft, avatarUrl: dataUrl, useCustomPhoto: true };
      setDraft(next);
      setProfile(next);
      saveProfile(next);
      appendActivity('profile', 'Updated custom profile photo');
      flash('Custom photo uploaded');
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Could not upload photo');
    } finally {
      if (avatarInputRef.current) avatarInputRef.current.value = '';
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanAvatar = sanitizeAvatar(avatarDraft) ?? profile.avatar;
    const cleaned: UserProfile = {
      ...draft,
      avatar: cleanAvatar,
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
    setAvatarDraft(cleanAvatar);
    if (cleaned.displayName && cleaned.displayName !== user.name) {
      await setName(cleaned.displayName).catch(() => {});
    }
    appendActivity('profile', 'Updated profile details');
    flash('Profile saved');
  };

  const handleQuickMood = (mood: StatusMood) => {
    const next = { ...profile, statusMood: mood };
    setProfile(next);
    setDraft(next);
    saveProfile(next);
    setMoodMenuOpen(false);
    flash(`Status set to ${mood}`);
  };

  const handleUseStreakFreeze = () => {
    const today = isoDay();
    if (freezes.usedDates.includes(today)) {
      flash('Today is already protected with a freeze');
      return;
    }
    if (freezes.tokensLeft <= 0) {
      flash('No freeze tokens remaining this month');
      return;
    }
    const next: StreakFreezeState = {
      ...freezes,
      tokensLeft: freezes.tokensLeft - 1,
      usedDates: [...freezes.usedDates, today],
    };
    saveStreakFreezes(next);
    setFreezes(next);
    appendActivity('freeze', 'Used a Streak Freeze for today');
    flash('Streak Freeze applied for today');
  };

  const handleCopyInvite = async () => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const link = `${origin}/app/profile?ref=${profile.inviteCode}`;
    try {
      await navigator.clipboard.writeText(link);
      flash(`Invite link copied (${profile.inviteCode})`);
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
    appendActivity('friend', `Added @${item.username} to circle`);
    setNewFriendName('');
    setNewFriendUsername('');
    setNewFriendNote('');
    setShowAddFriend(false);
    flash(`Added ${item.name} to your circle`);
  };

  const handleAcceptFriend = (id: string) => {
    const target = friends.find((f) => f.id === id);
    const next = friends.map((f) => (f.id === id ? { ...f, status: 'accepted' as const } : f));
    setFriends(next);
    saveFriends(next);
    if (target) appendActivity('friend', `Connected with ${target.name}`);
    flash('Request accepted');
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
    appendActivity('kudos', `Cheered ${target.name}`);
    flash(`Sent a cheer to ${target.name}`);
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
    appendActivity('challenge', `Joined "${ch.title}"`);
    setChallengeFilter('active');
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
    appendActivity('challenge', `Created "${ch.title}"`);
    setChTitle('');
    setChDesc('');
    setChTarget(14);
    setChUnit('days');
    setChDays(14);
    setShowCreateChallenge(false);
    setChallengeFilter('active');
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
      appendActivity('checkin', `Logged rest day on "${c.title}"`);
      flash('Rest note saved');
    } else {
      const updated = next.find((x) => x.id === c.id);
      if (updated?.completed && !c.completed) {
        appendActivity('badge', `Completed "${c.title}" (+${c.xpReward} XP)`);
        flash(`Challenge completed (+${c.xpReward} XP)`);
      } else {
        appendActivity('checkin', `Logged +${delta} ${c.unit} on "${c.title}"`);
        flash(`Logged +${delta} ${c.unit} (+25 XP)`);
      }
    }
    setCheckInChId(null);
    setCheckInDelta(1);
    setCheckInNote('');
    setCheckInSkipped(false);
  };

  const socialLinks = [
    profile.socials.github && { label: 'GitHub', href: profile.socials.github.startsWith('http') ? profile.socials.github : `https://github.com/${profile.socials.github}` },
    profile.socials.x && { label: 'X', href: profile.socials.x.startsWith('http') ? profile.socials.x : `https://x.com/${profile.socials.x.replace(/^@/, '')}` },
    profile.socials.instagram && { label: 'Instagram', href: profile.socials.instagram.startsWith('http') ? profile.socials.instagram : `https://instagram.com/${profile.socials.instagram.replace(/^@/, '')}` },
    profile.socials.linkedin && { label: 'LinkedIn', href: profile.socials.linkedin.startsWith('http') ? profile.socials.linkedin : `https://linkedin.com/in/${profile.socials.linkedin}` },
    profile.socials.website && { label: 'Website', href: profile.socials.website.startsWith('http') ? profile.socials.website : `https://${profile.socials.website}` },
  ].filter(Boolean) as { label: string; href: string }[];

  const activeAvatar = tab === 'character' ? avatarDraft : profile.avatar;
  const bannerStyle = (src: UserProfile, avOverride?: AvatarConfig): React.CSSProperties =>
    src.useCustomBanner && src.bannerUrl
      ? { backgroundImage: `url(${src.bannerUrl})`, backgroundSize: 'cover', backgroundPosition: 'center' }
      : patternBannerStyle((avOverride ?? src.avatar).banner);

  const visibleChallenges = challengeFilter === 'completed' ? completedChallenges : activeChallenges;

  const isTodayFrozen = freezes.usedDates.includes(isoDay());

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-16">
      <input ref={bannerInputRef} type="file" accept="image/*" className="hidden" onChange={handleUploadBanner} />
      <input ref={avatarInputRef} type="file" accept="image/*" className="hidden" onChange={handleUploadAvatar} />

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-xl bg-zinc-900/95 border border-white/15 text-zinc-100 text-xs font-medium backdrop-blur-md shadow-2xl flex items-center gap-2">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Hero Profile Header */}
      <section className="cad-card overflow-hidden p-0">
        {/* Banner */}
        <div className="relative h-40 sm:h-48 w-full group" style={bannerStyle(profile, activeAvatar)}>
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-transparent" />
          <button
            type="button"
            onClick={() => setTab('character')}
            className="absolute top-3.5 right-3.5 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black/50 hover:bg-black/75 border border-white/15 text-xs font-medium text-white backdrop-blur-md transition opacity-90 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100"
          >
            <Sparkles className="w-3.5 h-3.5" /> Customize look
          </button>
        </div>

        {/* Identity Area */}
        <div className="px-5 sm:px-8 pb-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 -mt-14 relative z-10">
            <div className="flex items-end gap-4 min-w-0">
              <div className="relative group/avatar shrink-0">
                <button
                  type="button"
                  onClick={() => setTab('character')}
                  title="Customize your character"
                  className="avatar-fit w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden shadow-2xl block border-4 border-[#101014] transition hover:scale-[1.03]"
                  style={profile.useCustomPhoto && profile.avatarUrl ? undefined : patternBannerStyle(activeAvatar.banner)}
                >
                  {profile.useCustomPhoto && profile.avatarUrl && tab !== 'character' ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={profile.avatarUrl} alt={profile.displayName} className="w-full h-full object-cover" />
                  ) : (
                    <Avatar {...activeAvatar} size={108} bg="transparent" title={profile.displayName} />
                  )}
                </button>
                <span
                  className="pointer-events-none absolute inset-0 rounded-full bg-black/45 opacity-0 group-hover/avatar:opacity-100 flex items-center justify-center text-white transition"
                >
                  <Camera className="w-5 h-5" />
                </span>
              </div>

              <div className="pb-0.5 min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-white truncate">
                    {profile.displayName}
                  </h1>

                  {/* Compact Mood Dropdown */}
                  <div ref={moodMenuRef} className="relative">
                    <button
                      type="button"
                      onClick={() => setMoodMenuOpen((v) => !v)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.06] hover:bg-white/[0.11] border border-white/[0.1] text-[11px] font-medium text-zinc-200 transition"
                    >
                      <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: currentMoodMeta.color }} />
                      <CurrentMoodIcon className="w-3 h-3 text-zinc-300" />
                      <span>{profile.statusMood}</span>
                      <ChevronDown className="w-3 h-3 text-zinc-500" />
                    </button>

                    {moodMenuOpen && (
                      <div className="absolute left-0 top-full mt-2 w-56 rounded-xl bg-[#111114] border border-white/[0.1] shadow-2xl p-1.5 z-40 space-y-0.5">
                        {STATUS_MOODS.map((m) => {
                          const Icon = MOOD_ICONS[m.icon];
                          const active = profile.statusMood === m.id;
                          return (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => handleQuickMood(m.id)}
                              className={`w-full flex items-start gap-2.5 px-2.5 py-2 rounded-lg text-left transition ${
                                active ? 'bg-white/[0.1] text-white' : 'text-zinc-300 hover:bg-white/[0.05]'
                              }`}
                            >
                              <Icon className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                              <div className="min-w-0 flex-1">
                                <div className="text-xs font-medium flex items-center justify-between">
                                  <span>{m.id}</span>
                                  {active && <Check className="w-3 h-3 text-emerald-400" />}
                                </div>
                                <div className="text-[10px] text-zinc-500 truncate">{m.desc}</div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-zinc-400">
                  <span>@{profile.username}</span>
                  <span className="text-zinc-600">·</span>
                  <span className="inline-flex items-center gap-1">
                    {profile.visibility === 'public' ? <Globe className="w-3 h-3" /> : profile.visibility === 'friends' ? <Users className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                    {profile.visibility === 'public' ? 'Public' : profile.visibility === 'friends' ? 'Friends' : 'Private'}
                  </span>
                  <span className="text-zinc-600">·</span>
                  <Link href="/app/settings?tab=billing" className="inline-flex items-center gap-1 text-amber-300/90 hover:text-amber-200 transition">
                    <Crown className="w-3 h-3" />
                    {planDef.name}
                    {billingStatus === 'trialing' ? ` (${trialDaysLeft}d trial)` : ''}
                  </Link>
                </div>
              </div>
            </div>

            {/* Primary Actions (clean, minimal) */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopyInvite}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/[0.08] text-xs font-medium text-zinc-200 transition"
              >
                <Copy className="w-3.5 h-3.5" /> Invite
              </button>
              <button
                type="button"
                onClick={() => setTab('character')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-black hover:bg-zinc-200 text-xs font-semibold transition"
              >
                <Sparkles className="w-3.5 h-3.5" /> Character
              </button>
            </div>
          </div>

          {/* Bio & quiet metadata */}
          <div className="mt-5 space-y-2.5 max-w-2xl">
            {profile.bio && <p className="text-sm text-zinc-300 leading-relaxed">{profile.bio}</p>}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-zinc-400">
              {profile.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-zinc-500" /> {profile.location}
                </span>
              )}
              {profile.role && (
                <span className="inline-flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-zinc-500" /> {profile.role}
                </span>
              )}
              {socialLinks.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:text-white transition"
                >
                  <Link2 className="w-3.5 h-3.5 text-zinc-500" /> {s.label}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Underline Tab Bar integrated inside Hero footer */}
        <div className="border-t border-white/[0.06] px-5 sm:px-8 flex items-center gap-6 overflow-x-auto">
          {(
            [
              { id: 'overview', label: 'Overview', icon: Activity },
              { id: 'character', label: 'Character', icon: Sparkles },
              { id: 'friends', label: 'Friends', count: acceptedFriends.length, icon: Users },
              { id: 'challenges', label: 'Challenges', count: activeChallenges.length, icon: Trophy },
              { id: 'badges', label: 'Badges', count: unlockedBadgesCount, icon: Award },
              { id: 'edit', label: 'Edit profile', icon: Edit3 },
            ] as { id: ProfileTab; label: string; count?: number; icon: React.ComponentType<{ className?: string }> }[]
          ).map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`relative shrink-0 py-3.5 text-xs font-medium inline-flex items-center gap-2 transition ${
                  active ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
                {typeof t.count === 'number' && (
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full tabular-nums ${active ? 'bg-white/[0.14] text-white' : 'bg-white/[0.06] text-zinc-400'}`}>
                    {t.count}
                  </span>
                )}
                {active && (
                  <span
                    className="absolute bottom-0 left-0 right-0 h-[2px] rounded-full"
                    style={{ background: profile.accentRing || 'var(--accent)' }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Balanced 4-Column Stat Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="cad-card p-4 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Streak</span>
            <button
              type="button"
              onClick={handleUseStreakFreeze}
              disabled={isTodayFrozen || freezes.tokensLeft <= 0}
              title="Protect today's streak with a forgiving freeze token"
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium border transition ${
                isTodayFrozen
                  ? 'bg-sky-500/15 border-sky-400/25 text-sky-300'
                  : 'bg-white/[0.04] hover:bg-sky-500/15 border-white/[0.08] text-zinc-300 hover:text-sky-200 disabled:opacity-40'
              }`}
            >
              <Snowflake className="w-3 h-3" />
              {isTodayFrozen ? 'Frozen' : `Freeze (${freezes.tokensLeft})`}
            </button>
          </div>
          <div>
            <div className="text-2xl font-semibold text-white tabular-nums">{activity?.currentStreak || 0} days</div>
            <div className="text-[11px] text-zinc-500 mt-0.5">Longest: {activity?.longestStreak || 0} days</div>
          </div>
        </div>

        <div className="cad-card p-4 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Level {levelInfo.level}</span>
            <span className="tabular-nums text-[11px] text-zinc-500">{totalXp.toLocaleString()} XP</span>
          </div>
          <div>
            <div className="h-2 rounded-full bg-white/[0.08] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${levelInfo.pct}%`, background: profile.accentRing || 'var(--accent)' }}
              />
            </div>
            <div className="text-[11px] text-zinc-500 mt-2 tabular-nums">
              {levelInfo.currentXp} / {levelInfo.nextLevelXp} XP to Lv.{levelInfo.level + 1}
            </div>
          </div>
        </div>

        <div className="cad-card p-4 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Study &amp; Focus</span>
            <Clock className="w-3.5 h-3.5 text-zinc-500" />
          </div>
          <div>
            <div className="text-2xl font-semibold text-white tabular-nums">{activity?.focusHours || 0}h</div>
            <div className="text-[11px] text-zinc-500 mt-0.5">{activity?.chaptersDone || 0} chapters finished</div>
          </div>
        </div>

        <div className="cad-card p-4 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Community</span>
            <Users className="w-3.5 h-3.5 text-zinc-500" />
          </div>
          <div>
            <div className="text-2xl font-semibold text-white tabular-nums">{acceptedFriends.length} friends</div>
            <div className="text-[11px] text-zinc-500 mt-0.5">
              {activeChallenges.length} active · {completedChallenges.length} completed
            </div>
          </div>
        </div>
      </div>

      {/* TAB: CHARACTER & BANNER CUSTOMIZATION */}
      {tab === 'character' && (
        <section className="cad-card p-5 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-white">Character &amp; banner</h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Choose hair, headwear or hijab, expression, accessories, jewellery or facial hair, outfit, colours, and patterned banner.
              </p>
            </div>
            {(profile.useCustomPhoto || profile.useCustomBanner) && (
              <span className="text-[11px] px-2.5 py-1 rounded-full bg-white/[0.06] border border-white/[0.08] text-zinc-300">
                Saving switches back from custom photo
              </span>
            )}
          </div>

          <AvatarComposer value={avatarDraft} onChange={setAvatarDraft} />

          <div className="pt-4 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-zinc-400">
              {avatarDirty ? 'Unsaved changes — your hero banner previews live above.' : 'Character saved to your profile.'}
            </span>
            <div className="flex items-center gap-2">
              {avatarDirty && (
                <button
                  type="button"
                  onClick={() => setAvatarDraft(profile.avatar)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/[0.06] hover:bg-white/[0.11] text-xs text-zinc-300 transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Revert
                </button>
              )}
              <button
                type="button"
                onClick={handleSaveCharacter}
                disabled={!avatarDirty && !profile.useCustomPhoto && !profile.useCustomBanner}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-white text-black hover:bg-zinc-200 disabled:opacity-45 disabled:cursor-not-allowed text-xs font-semibold transition"
              >
                <Check className="w-3.5 h-3.5" /> Save character
              </button>
            </div>
          </div>
        </section>
      )}

      {/* TAB 1: OVERVIEW */}
      {tab === 'overview' && (
        <div className="grid lg:grid-cols-3 gap-5 items-start">
          <div className="lg:col-span-2 space-y-5">
            {/* Proper 7x12 GitHub-style Contribution Heatmap */}
            <div className="cad-card p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold text-white">Activity heatmap</h2>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    {activeDaysCount} active days in the last 12 weeks
                  </p>
                </div>
                <div className="flex items-center gap-1.5 text-[10px] text-zinc-500">
                  <span>Less</span>
                  <span className="w-2.5 h-2.5 rounded-[3px] bg-white/[0.06]" />
                  <span className="w-2.5 h-2.5 rounded-[3px] bg-emerald-500/35" />
                  <span className="w-2.5 h-2.5 rounded-[3px] bg-emerald-500/65" />
                  <span className="w-2.5 h-2.5 rounded-[3px] bg-emerald-400" />
                  <span>More</span>
                  <span className="w-2.5 h-2.5 rounded-[3px] bg-sky-400/75 ml-1.5" />
                  <span>Freeze</span>
                </div>
              </div>

              <div className="overflow-x-auto pb-1">
                <div className="inline-flex gap-2 min-w-full">
                  <div className="flex flex-col justify-between text-[10px] text-zinc-600 pr-1 py-0.5 select-none">
                    <span>Mon</span>
                    <span>Wed</span>
                    <span>Fri</span>
                  </div>
                  <div className="flex-1 grid grid-cols-12 gap-1.5 min-w-[360px]">
                    {heatmapColumns.map((col, ci) => (
                      <div key={ci} className="grid grid-rows-7 gap-1.5">
                        {col.map((cell) => {
                          const bg = cell.frozen
                            ? 'bg-sky-400/75'
                            : cell.count === 0
                            ? 'bg-white/[0.05]'
                            : cell.count === 1
                            ? 'bg-emerald-500/35'
                            : cell.count <= 3
                            ? 'bg-emerald-500/65'
                            : 'bg-emerald-400';
                          return (
                            <div
                              key={cell.date}
                              title={`${cell.date}: ${cell.frozen ? 'Streak Freeze' : `${cell.count} actions`}`}
                              className={`aspect-square w-full max-w-[20px] rounded-[4px] ${bg} transition hover:ring-1 hover:ring-white/40`}
                            />
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Pinned Focus + Study Progress */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="cad-card p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white">Pinned focus</h3>
                  <button type="button" onClick={() => setTab('edit')} className="text-[11px] text-zinc-400 hover:text-white transition">
                    Edit
                  </button>
                </div>
                {profile.pinnedGoals.length ? (
                  <ul className="divide-y divide-white/[0.06]">
                    {profile.pinnedGoals.map((g, i) => (
                      <li key={i} className="py-2.5 first:pt-0 last:pb-0 text-xs text-zinc-200 flex items-start gap-2.5">
                        <span className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" style={{ background: profile.accentRing || 'var(--accent)' }} />
                        <span>{g}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-zinc-500">Pin your top priorities from Edit profile.</p>
                )}
              </div>

              <div className="cad-card p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white">Study progress</h3>
                  <Link href="/app/study" className="text-[11px] text-zinc-400 hover:text-white transition">
                    Open Study
                  </Link>
                </div>
                {(activity?.topSubjects || []).length ? (
                  <div className="space-y-3">
                    {activity!.topSubjects.map((s) => (
                      <div key={s.title} className="space-y-1.5">
                        <div className="flex justify-between text-xs gap-2">
                          <span className="text-zinc-200 truncate">{s.title}</span>
                          <span className="text-zinc-400 tabular-nums shrink-0">{s.progress}%</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
                          <div className="h-full rounded-full bg-violet-400" style={{ width: `${s.progress}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-zinc-500">Add a subject board in Study to track chapter progress here.</p>
                )}
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-5">
            <div className="cad-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">Weekly leaderboard</h3>
                <button type="button" onClick={() => setTab('friends')} className="text-[11px] text-zinc-400 hover:text-white transition">
                  View all
                </button>
              </div>
              <div className="divide-y divide-white/[0.06]">
                {leaderboard.slice(0, 4).map((entry, idx) => (
                  <div key={entry.id} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-xs font-medium text-zinc-500 w-4 tabular-nums">{idx + 1}</span>
                      <span
                        className="avatar-fit w-8 h-8 rounded-full shrink-0 border border-white/10 overflow-hidden"
                        style={entry.avatarUrl ? undefined : patternBannerStyle(entry.avatar.banner)}
                      >
                        {entry.avatarUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={entry.avatarUrl} alt={entry.name} className="w-full h-full object-cover" />
                        ) : (
                          <Avatar {...entry.avatar} size={32} bg="transparent" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-white truncate">
                          {entry.name}
                          {entry.isMe && <span className="text-zinc-500 font-normal"> (you)</span>}
                        </div>
                        <div className="text-[10px] text-zinc-500 tabular-nums">{entry.streak}d streak · Lv.{entry.level}</div>
                      </div>
                    </div>
                    <span className="text-xs font-medium text-zinc-200 tabular-nums shrink-0">{entry.weeklyXp} XP</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="cad-card p-5 space-y-3">
              <h3 className="text-sm font-semibold text-white">Recent activity</h3>
              {feed.length ? (
                <div className="space-y-3">
                  {feed.slice(0, 6).map((item) => (
                    <div key={item.id} className="flex items-start justify-between gap-3 text-xs">
                      <div className="flex items-start gap-2 min-w-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-zinc-500 mt-1.5 shrink-0" />
                        <span className="text-zinc-300 leading-snug">{item.text}</span>
                      </div>
                      <span className="text-[10px] text-zinc-500 shrink-0 tabular-nums">{relativeTime(item.timestamp)}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-zinc-500">Check in on a challenge or cheer a friend to start your timeline.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: FRIENDS */}
      {tab === 'friends' && (
        <div className="grid lg:grid-cols-3 gap-5 items-start">
          <div className="lg:col-span-2 space-y-4">
            {/* Calm Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-white">Accountability circle</h2>
                <p className="text-xs text-zinc-400">Share streaks privately and send quick encouragement.</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyInvite}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-xs font-mono text-zinc-200 transition"
                >
                  <Copy className="w-3 h-3" /> {profile.inviteCode}
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddFriend((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white text-black text-xs font-semibold hover:bg-zinc-200 transition"
                >
                  {showAddFriend ? <X className="w-3.5 h-3.5" /> : <UserPlus className="w-3.5 h-3.5" />}
                  {showAddFriend ? 'Cancel' : 'Add friend'}
                </button>
              </div>
            </div>

            {showAddFriend && (
              <form onSubmit={handleAddFriend} className="cad-card p-4 grid sm:grid-cols-4 gap-2.5">
                <input
                  required
                  value={newFriendName}
                  onChange={(e) => setNewFriendName(e.target.value)}
                  placeholder="Full name"
                  className="px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-xs text-white focus:outline-none focus:border-white/30"
                />
                <input
                  value={newFriendUsername}
                  onChange={(e) => setNewFriendUsername(e.target.value)}
                  placeholder="@username"
                  className="px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-xs text-white focus:outline-none focus:border-white/30"
                />
                <input
                  value={newFriendNote}
                  onChange={(e) => setNewFriendNote(e.target.value)}
                  placeholder="Note (optional)"
                  className="px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-xs text-white focus:outline-none focus:border-white/30"
                />
                <button type="submit" className="px-3.5 py-2 rounded-lg bg-white text-black text-xs font-semibold hover:bg-zinc-200 transition">
                  Add to circle
                </button>
              </form>
            )}

            {/* Pending invites */}
            {pendingFriends.length > 0 && (
              <div className="cad-card p-4 space-y-3">
                <div className="text-xs font-semibold text-zinc-300">Pending requests ({pendingFriends.length})</div>
                <div className="divide-y divide-white/[0.06]">
                  {pendingFriends.map((f) => {
                    const fav = f.avatar ?? seedAvatar(f.name || f.username);
                    return (
                    <div key={f.id} className="py-2.5 first:pt-0 last:pb-0 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="avatar-fit w-9 h-9 rounded-full shrink-0 border border-white/10 overflow-hidden" style={patternBannerStyle(fav.banner)}>
                          <Avatar {...fav} size={36} bg="transparent" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-white truncate">
                            {f.name} <span className="text-zinc-500 font-normal">@{f.username}</span>
                          </div>
                          <div className="text-[11px] text-zinc-400 truncate">{f.note || `${f.streak}d streak`}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button type="button" onClick={() => handleAcceptFriend(f.id)} className="px-3 py-1 rounded-lg bg-white text-black text-xs font-semibold hover:bg-zinc-200 transition">
                          Accept
                        </button>
                        <button type="button" onClick={() => handleRemoveFriend(f.id)} className="px-3 py-1 rounded-lg bg-white/[0.06] text-zinc-300 text-xs hover:text-rose-300 transition">
                          Decline
                        </button>
                      </div>
                    </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Friends grid */}
            <div className="grid sm:grid-cols-2 gap-3.5">
              {acceptedFriends.map((f) => {
                const moodMeta = STATUS_MOODS.find((m) => m.id === f.mood);
                const fav = f.avatar ?? seedAvatar(f.name || f.username);
                return (
                  <div key={f.id} className="cad-card p-4 flex flex-col justify-between gap-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="avatar-fit w-11 h-11 rounded-full shrink-0 border border-white/10 overflow-hidden" style={patternBannerStyle(fav.banner)}>
                          <Avatar {...fav} size={44} bg="transparent" />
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

                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-400">
                        <span className="inline-flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full" style={{ background: moodMeta?.color || '#a1a1aa' }} />
                          {f.mood}
                        </span>
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Flame className="w-3 h-3 text-amber-400" /> {f.streak}d
                        </span>
                        <span className="tabular-nums">{f.weeklyXp} XP</span>
                      </div>
                      {f.note && <p className="text-xs text-zinc-500 truncate">{f.note}</p>}
                    </div>

                    <div className="pt-2.5 border-t border-white/[0.06] flex items-center justify-between">
                      <span className="text-[11px] text-zinc-500 tabular-nums">{f.kudos} cheers</span>
                      <button
                        type="button"
                        onClick={() => handleCheerFriend(f.id)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-zinc-200 text-xs font-medium transition"
                      >
                        <Heart className="w-3 h-3" /> Cheer
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Full Weekly Leaderboard */}
          <div className="cad-card p-5 space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-white">Weekly XP ranking</h3>
              <p className="text-xs text-zinc-400 mt-0.5">Resets every Monday.</p>
            </div>
            <div className="divide-y divide-white/[0.06]">
              {leaderboard.map((entry, idx) => (
                <div key={entry.id} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className={`text-xs font-semibold w-5 tabular-nums ${idx === 0 ? 'text-white' : 'text-zinc-500'}`}>
                      {idx + 1}
                    </span>
                    <span
                      className="avatar-fit w-8 h-8 rounded-full shrink-0 border border-white/10 overflow-hidden"
                      style={entry.avatarUrl ? undefined : patternBannerStyle(entry.avatar.banner)}
                    >
                      {entry.avatarUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={entry.avatarUrl} alt={entry.name} className="w-full h-full object-cover" />
                      ) : (
                        <Avatar {...entry.avatar} size={32} bg="transparent" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-white truncate">
                        {entry.name}
                        {entry.isMe && <span className="text-zinc-500 font-normal"> (you)</span>}
                      </div>
                      <div className="text-[10px] text-zinc-500 tabular-nums">{entry.streak}d streak</div>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-zinc-200 tabular-nums shrink-0">{entry.weeklyXp}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CHALLENGES */}
      {tab === 'challenges' && (
        <div className="space-y-4">
          {/* Clean Filter & Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center p-1 rounded-xl bg-white/[0.04] border border-white/[0.07] text-xs">
              {(
                [
                  { id: 'active', label: `Active (${activeChallenges.length})` },
                  { id: 'completed', label: `Completed (${completedChallenges.length})` },
                  { id: 'discover', label: 'Discover' },
                ] as { id: ChallengeFilter; label: string }[]
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setChallengeFilter(f.id)}
                  className={`px-3 py-1.5 rounded-lg transition ${
                    challengeFilter === f.id ? 'bg-white text-black font-semibold' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowCreateChallenge((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white text-black text-xs font-semibold hover:bg-zinc-200 transition"
            >
              {showCreateChallenge ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
              {showCreateChallenge ? 'Cancel' : 'New challenge'}
            </button>
          </div>

          {showCreateChallenge && (
            <form onSubmit={handleCreateChallenge} className="cad-card p-5 space-y-3">
              <div className="text-sm font-semibold text-white">Create challenge</div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <input
                  required
                  value={chTitle}
                  onChange={(e) => setChTitle(e.target.value)}
                  placeholder="Title (e.g. Read 20 min daily)"
                  className="px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-xs text-white focus:outline-none focus:border-white/30"
                />
                <input
                  value={chDesc}
                  onChange={(e) => setChDesc(e.target.value)}
                  placeholder="Short description"
                  className="px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-xs text-white focus:outline-none focus:border-white/30"
                />
                <select
                  value={chCategory}
                  onChange={(e) => setChCategory(e.target.value as ChallengeCategory)}
                  className="px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-xs text-white focus:outline-none"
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
                    className="w-24 px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-xs text-white focus:outline-none"
                  />
                  <input
                    value={chUnit}
                    onChange={(e) => setChUnit(e.target.value)}
                    placeholder="Unit"
                    className="flex-1 px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-xs text-white focus:outline-none"
                  />
                </div>
                <input
                  type="number"
                  min={1}
                  value={chDays}
                  onChange={(e) => setChDays(Number(e.target.value))}
                  placeholder="Duration (days)"
                  className="px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-xs text-white focus:outline-none"
                />
                <select
                  value={chScope}
                  onChange={(e) => setChScope(e.target.value as 'solo' | 'friends')}
                  className="px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-xs text-white focus:outline-none"
                >
                  <option value="friends" className="bg-zinc-900">Group (Friends)</option>
                  <option value="solo" className="bg-zinc-900">Solo</option>
                </select>
              </div>
              <div className="flex justify-end">
                <button type="submit" className="px-4 py-2 rounded-lg bg-white text-black text-xs font-semibold hover:bg-zinc-200 transition">
                  Launch
                </button>
              </div>
            </form>
          )}

          {challengeFilter === 'discover' ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {PRESET_CHALLENGES.map((p) => {
                const already = challenges.some((c) => c.title === p.title);
                const accent = CATEGORY_COLORS[p.category];
                return (
                  <div key={p.key} className="cad-card p-5 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="inline-flex items-center gap-1.5 text-zinc-300 capitalize">
                          <span className="w-1.5 h-1.5 rounded-full" style={{ background: accent }} />
                          {p.category}
                        </span>
                        <span className="text-zinc-500 tabular-nums">+{p.xpReward} XP</span>
                      </div>
                      <h3 className="text-sm font-semibold text-white">{p.title}</h3>
                      <p className="text-xs text-zinc-400 leading-relaxed">{p.description}</p>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-white/[0.06]">
                      <span className="text-[11px] text-zinc-500 tabular-nums">{p.durationDays} days · {p.scope}</span>
                      <button
                        type="button"
                        disabled={already}
                        onClick={() => handleJoinPreset(p.key)}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                          already ? 'bg-white/[0.06] text-zinc-500 cursor-default' : 'bg-white text-black hover:bg-zinc-200'
                        }`}
                      >
                        {already ? (<><Check className="w-3 h-3" /> Joined</>) : 'Join'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : visibleChallenges.length === 0 ? (
            <div className="cad-card p-10 text-center space-y-3">
              <p className="text-sm text-zinc-300 font-medium">
                {challengeFilter === 'completed' ? 'No completed challenges yet.' : 'No active challenges right now.'}
              </p>
              <button
                type="button"
                onClick={() => setChallengeFilter('discover')}
                className="px-4 py-2 rounded-lg bg-white text-black text-xs font-semibold hover:bg-zinc-200 transition"
              >
                Browse challenge templates
              </button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {visibleChallenges.map((c) => {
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
                          className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-sm text-white focus:outline-none"
                        />
                        <input
                          value={editChDesc}
                          onChange={(e) => setEditChDesc(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-xs text-zinc-200 focus:outline-none"
                        />
                        <div className="grid grid-cols-3 gap-2">
                          <input
                            type="number"
                            min={1}
                            value={editChTarget}
                            onChange={(e) => setEditChTarget(Number(e.target.value))}
                            className="px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-xs text-white"
                          />
                          <input
                            value={editChUnit}
                            onChange={(e) => setEditChUnit(e.target.value)}
                            className="px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-xs text-white"
                          />
                          <select
                            value={editChScope}
                            onChange={(e) => setEditChScope(e.target.value as 'solo' | 'friends')}
                            className="px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-xs text-white"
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
                          <div className="space-y-1 min-w-0">
                            <div className="flex items-center gap-2 text-[11px] text-zinc-400">
                              <span className="inline-flex items-center gap-1.5 capitalize">
                                <span className="w-1.5 h-1.5 rounded-full" style={{ background: accent }} />
                                {c.category}
                              </span>
                              <span className="text-zinc-600">·</span>
                              <span>{c.scope === 'friends' ? `${c.participants.length} people` : 'Solo'}</span>
                              <span className="text-zinc-600">·</span>
                              <span className="tabular-nums">+{c.xpReward} XP</span>
                            </div>
                            <h3 className="text-base font-semibold text-white truncate">{c.title}</h3>
                            <p className="text-xs text-zinc-400">{c.description}</p>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button type="button" onClick={() => startEditChallenge(c)} title="Edit" className="p-1.5 rounded-lg text-zinc-500 hover:text-white hover:bg-white/[0.06] transition">
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button type="button" onClick={() => handleDeleteChallenge(c.id)} title="Delete" className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-white/[0.06] transition">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs tabular-nums">
                            <span className="text-zinc-200 font-medium">{c.progress} / {c.target} {c.unit}</span>
                            <span className="text-zinc-500">{pct}%</span>
                          </div>
                          <div className="h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
                            <div className="h-full rounded-full transition-all duration-300" style={{ width: `${pct}%`, background: accent }} />
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-1">
                          <span className="text-[11px] text-zinc-500 truncate">
                            {c.checkIns[0]
                              ? c.checkIns[0].skipped
                                ? `Rest note · ${c.checkIns[0].date}`
                                : `Last: +${c.checkIns[0].delta} ${c.unit} · ${c.checkIns[0].date}`
                              : `Started ${c.startDate}`}
                          </span>
                          {!c.completed ? (
                            <button
                              type="button"
                              onClick={() => {
                                setCheckInChId(isCheckingIn ? null : c.id);
                                setCheckInDelta(1);
                                setCheckInNote('');
                                setCheckInSkipped(false);
                              }}
                              className="px-3 py-1.5 rounded-lg bg-white text-black text-xs font-semibold hover:bg-zinc-200 transition shrink-0"
                            >
                              {isCheckingIn ? 'Close' : 'Check in'}
                            </button>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400 shrink-0">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Completed
                            </span>
                          )}
                        </div>

                        {isCheckingIn && (
                          <div className="p-3 rounded-xl bg-black/30 border border-white/[0.08] space-y-2.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={checkInSkipped}
                                  onChange={(e) => setCheckInSkipped(e.target.checked)}
                                  className="rounded"
                                />
                                Rest day (no penalty)
                              </label>
                              {!checkInSkipped && (
                                <input
                                  type="number"
                                  min={1}
                                  value={checkInDelta}
                                  onChange={(e) => setCheckInDelta(Number(e.target.value))}
                                  className="w-20 px-2.5 py-1 rounded-lg bg-black/50 border border-white/15 text-xs text-white tabular-nums"
                                />
                              )}
                            </div>
                            <input
                              value={checkInNote}
                              onChange={(e) => setCheckInNote(e.target.value)}
                              placeholder={checkInSkipped ? 'Short reflection note...' : 'Optional progress note...'}
                              className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/10 text-xs text-white focus:outline-none"
                            />
                            <div className="flex justify-end">
                              <button
                                type="button"
                                onClick={() => submitCheckIn(c)}
                                className="px-3.5 py-1.5 rounded-lg bg-white text-black text-xs font-semibold hover:bg-zinc-200 transition"
                              >
                                {checkInSkipped ? 'Save rest note' : `Log +${checkInDelta} ${c.unit}`}
                              </button>
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: BADGES */}
      {tab === 'badges' && (
        <div className="space-y-4">
          <div className="cad-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-semibold text-white">Achievements</h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                {unlockedBadgesCount} of {badgesWithState.length} unlocked across your workspace
              </p>
            </div>
            <div className="flex items-center gap-6 text-xs">
              <div>
                <div className="text-zinc-500">Tasks</div>
                <div className="text-white font-semibold tabular-nums mt-0.5">{metrics.todosCount}</div>
              </div>
              <div>
                <div className="text-zinc-500">Chapters</div>
                <div className="text-white font-semibold tabular-nums mt-0.5">{metrics.chaptersDone}</div>
              </div>
              <div>
                <div className="text-zinc-500">Workouts</div>
                <div className="text-white font-semibold tabular-nums mt-0.5">{metrics.gymCount}</div>
              </div>
              <div>
                <div className="text-zinc-500">Books</div>
                <div className="text-white font-semibold tabular-nums mt-0.5">{metrics.booksCount}</div>
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {badgesWithState.map((b) => {
              const Icon = BADGE_ICONS[b.icon];
              return (
                <div
                  key={b.id}
                  className={`cad-card p-4 flex flex-col justify-between gap-3.5 ${b.unlocked ? 'border-white/20' : 'opacity-65'}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <span
                      className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                      style={{
                        background: b.unlocked ? `${b.color}20` : 'rgba(255,255,255,0.05)',
                        color: b.unlocked ? b.color : '#71717a',
                      }}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-white/[0.06] text-zinc-300 tabular-nums">
                      {b.unlocked ? 'Unlocked' : `+${b.xp} XP`}
                    </span>
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-white">{b.title}</div>
                    <p className="text-xs text-zinc-400 mt-0.5">{b.desc}</p>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] text-zinc-500 tabular-nums">
                      <span>{b.rawCurrent} / {b.target}</span>
                      <span>{b.pct}%</span>
                    </div>
                    <div className="h-1 rounded-full bg-white/[0.08] overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${b.pct}%`, background: b.unlocked ? '#34d399' : b.color }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 5: EDIT PROFILE */}
      {tab === 'edit' && (
        <form onSubmit={handleSaveProfile} className="max-w-4xl space-y-5">
          {/* Live Preview */}
          <div className="cad-card overflow-hidden p-0">
            <div className="h-28 w-full" style={bannerStyle(draft, avatarDraft)} />
            <div className="px-5 pb-4 flex items-end justify-between gap-3.5 -mt-8 relative z-10">
              <div className="flex items-end gap-3.5 min-w-0">
                <div
                  className="avatar-fit w-16 h-16 rounded-full overflow-hidden shadow-xl shrink-0 border-2 border-[#101014]"
                  style={draft.useCustomPhoto && draft.avatarUrl ? undefined : patternBannerStyle(avatarDraft.banner)}
                >
                  {draft.useCustomPhoto && draft.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={draft.avatarUrl} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <Avatar {...avatarDraft} size={64} bg="transparent" />
                  )}
                </div>
                <div className="min-w-0 pb-0.5">
                  <div className="text-sm font-semibold text-white truncate">{draft.displayName || 'Your name'}</div>
                  <div className="text-xs text-zinc-400 truncate">@{slugifyUsername(draft.username || draft.displayName)} · Live preview</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setTab('character')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.08] hover:bg-white/[0.14] text-xs font-medium text-white shrink-0 transition"
              >
                <Sparkles className="w-3.5 h-3.5" /> Open Character Studio
              </button>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-5">
            {/* Visuals */}
            <div className="cad-card p-5 space-y-5">
              <h2 className="text-sm font-semibold text-white">Optional custom media</h2>
              <p className="text-xs text-zinc-400 -mt-3">
                By default your profile uses your customizable character and patterned banner. Upload a photo here to override either one.
              </p>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-300 font-medium">Banner source</span>
                  <div className="inline-flex p-0.5 rounded-lg bg-white/[0.04] border border-white/[0.08]">
                    <button
                      type="button"
                      onClick={() => setDraft({ ...draft, useCustomBanner: false })}
                      className={`px-2.5 py-1 rounded-md text-[11px] transition ${!draft.useCustomBanner ? 'bg-white text-black font-semibold' : 'text-zinc-400 hover:text-white'}`}
                    >
                      Pattern
                    </button>
                    <button
                      type="button"
                      onClick={() => setDraft({ ...draft, useCustomBanner: true })}
                      className={`px-2.5 py-1 rounded-md text-[11px] transition ${draft.useCustomBanner ? 'bg-white text-black font-semibold' : 'text-zinc-400 hover:text-white'}`}
                    >
                      Photo
                    </button>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    value={draft.bannerUrl.startsWith('data:') ? '' : draft.bannerUrl}
                    onChange={(e) => setDraft({ ...draft, bannerUrl: e.target.value, useCustomBanner: Boolean(e.target.value) })}
                    placeholder="Paste cover image URL (https://...)"
                    className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-xs text-white focus:outline-none focus:border-white/30"
                  />
                  <button type="button" onClick={() => bannerInputRef.current?.click()} className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-white/[0.08] hover:bg-white/[0.14] text-xs text-white shrink-0">
                    <Upload className="w-3.5 h-3.5" /> Upload
                  </button>
                </div>
                {draft.bannerUrl && (
                  <button type="button" onClick={() => setDraft({ ...draft, bannerUrl: '', useCustomBanner: false })} className="text-[11px] text-zinc-400 hover:text-rose-300">
                    Remove uploaded cover
                  </button>
                )}
              </div>

              <div className="space-y-2.5 pt-4 border-t border-white/[0.06]">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-300 font-medium">Avatar source</span>
                  <div className="inline-flex p-0.5 rounded-lg bg-white/[0.04] border border-white/[0.08]">
                    <button
                      type="button"
                      onClick={() => setDraft({ ...draft, useCustomPhoto: false })}
                      className={`px-2.5 py-1 rounded-md text-[11px] transition ${!draft.useCustomPhoto ? 'bg-white text-black font-semibold' : 'text-zinc-400 hover:text-white'}`}
                    >
                      Character
                    </button>
                    <button
                      type="button"
                      onClick={() => setDraft({ ...draft, useCustomPhoto: true })}
                      className={`px-2.5 py-1 rounded-md text-[11px] transition ${draft.useCustomPhoto ? 'bg-white text-black font-semibold' : 'text-zinc-400 hover:text-white'}`}
                    >
                      Photo
                    </button>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    value={draft.avatarUrl.startsWith('data:') ? '' : draft.avatarUrl}
                    onChange={(e) => setDraft({ ...draft, avatarUrl: e.target.value, useCustomPhoto: Boolean(e.target.value) })}
                    placeholder="Paste avatar URL (https://...)"
                    className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-xs text-white focus:outline-none focus:border-white/30"
                  />
                  <button type="button" onClick={() => avatarInputRef.current?.click()} className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-white/[0.08] hover:bg-white/[0.14] text-xs text-white shrink-0">
                    <Upload className="w-3.5 h-3.5" /> Upload
                  </button>
                </div>
                {draft.avatarUrl && (
                  <button type="button" onClick={() => setDraft({ ...draft, avatarUrl: '', useCustomPhoto: false })} className="text-[11px] text-zinc-400 hover:text-rose-300">
                    Remove uploaded photo
                  </button>
                )}

                <div className="pt-2">
                  <span className="text-[11px] text-zinc-500 block mb-2">Profile accent color</span>
                  <div className="flex flex-wrap items-center gap-2">
                    {AVATAR_RING_COLORS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setDraft({ ...draft, accentRing: c })}
                        className={`w-6 h-6 rounded-full border-2 transition ${draft.accentRing === c ? 'border-white scale-110' : 'border-transparent opacity-75 hover:opacity-100'}`}
                        style={{ background: c }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-white/[0.06]">
                <h3 className="text-xs font-semibold text-white">Privacy</h3>
                <div className="grid grid-cols-3 gap-2">
                  {(['public', 'friends', 'private'] as ProfileVisibility[]).map((vis) => (
                    <button
                      key={vis}
                      type="button"
                      onClick={() => setDraft({ ...draft, visibility: vis })}
                      className={`px-3 py-2 rounded-lg border text-xs capitalize flex items-center justify-center gap-1.5 transition ${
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
                    { key: 'shareHabits' as const, label: 'Share activity heatmap with friends' },
                    { key: 'shareStudy' as const, label: 'Share study progress' },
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

            {/* Identity */}
            <div className="cad-card p-5 space-y-4">
              <h2 className="text-sm font-semibold text-white">Identity &amp; links</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                <label className="space-y-1 text-xs">
                  <span className="text-zinc-400">Display name</span>
                  <input
                    value={draft.displayName}
                    onChange={(e) => setDraft({ ...draft, displayName: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-white focus:outline-none focus:border-white/30"
                  />
                </label>
                <label className="space-y-1 text-xs">
                  <span className="text-zinc-400">Username</span>
                  <input
                    value={draft.username}
                    onChange={(e) => setDraft({ ...draft, username: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-white focus:outline-none focus:border-white/30"
                  />
                </label>
                <label className="space-y-1 text-xs">
                  <span className="text-zinc-400">Location</span>
                  <input
                    value={draft.location}
                    onChange={(e) => setDraft({ ...draft, location: e.target.value })}
                    placeholder="Algiers, Algeria"
                    className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-white focus:outline-none focus:border-white/30"
                  />
                </label>
                <label className="space-y-1 text-xs">
                  <span className="text-zinc-400">Role / university</span>
                  <input
                    value={draft.role}
                    onChange={(e) => setDraft({ ...draft, role: e.target.value })}
                    placeholder="CS Student, USTHB"
                    className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-white focus:outline-none focus:border-white/30"
                  />
                </label>
              </div>

              <label className="space-y-1 text-xs block">
                <span className="text-zinc-400">Bio</span>
                <textarea
                  rows={3}
                  value={draft.bio}
                  onChange={(e) => setDraft({ ...draft, bio: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-white focus:outline-none focus:border-white/30 resize-none"
                />
              </label>

              <label className="space-y-1 text-xs block">
                <span className="text-zinc-400">Pinned focus (one per line, max 5)</span>
                <textarea
                  rows={3}
                  value={pinnedGoalsText}
                  onChange={(e) => setPinnedGoalsText(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-white focus:outline-none focus:border-white/30 resize-none"
                />
              </label>

              <div className="grid sm:grid-cols-2 gap-3 pt-1">
                {(['github', 'x', 'instagram', 'linkedin', 'website'] as const).map((k) => (
                  <label key={k} className="space-y-1 text-xs">
                    <span className="text-zinc-400 capitalize">{k}</span>
                    <input
                      value={draft.socials[k]}
                      onChange={(e) => setDraft({ ...draft, socials: { ...draft.socials, [k]: e.target.value } })}
                      placeholder={k === 'website' ? 'https://yourdomain.com' : '@handle or URL'}
                      className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-white focus:outline-none focus:border-white/30"
                    />
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setDraft(profile);
                setPinnedGoalsText(profile.pinnedGoals.join('\n'));
                flash('Changes reverted');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/[0.06] text-xs text-zinc-300 hover:text-white transition"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-white text-black text-xs font-semibold hover:bg-zinc-200 transition"
            >
              <Check className="w-3.5 h-3.5" /> Save changes
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
