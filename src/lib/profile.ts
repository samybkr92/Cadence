'use client';

import { seedAvatar, type AvatarConfig } from '@/components/avatar/Avatar';
import { sanitizeAvatar } from '@/lib/sanitizeAvatar';

export type StatusMood = 'Deep Focus' | 'Exam Prep' | 'Building' | 'Rest Day' | 'Available';
export type ProfileVisibility = 'public' | 'friends' | 'private';
export type ChallengeCategory = 'habits' | 'study' | 'fitness' | 'reading' | 'finance' | 'mindset';

export interface SocialLinks {
  github: string;
  x: string;
  instagram: string;
  linkedin: string;
  website: string;
}

export interface UserProfile {
  displayName: string;
  username: string;
  bio: string;
  location: string;
  role: string;
  avatar: AvatarConfig;
  useCustomPhoto: boolean;
  useCustomBanner: boolean;
  bannerUrl: string;
  bannerGradient: string;
  avatarUrl: string;
  accentRing: string;
  statusMood: StatusMood;
  socials: SocialLinks;
  visibility: ProfileVisibility;
  shareHabits: boolean;
  shareStudy: boolean;
  shareStreak: boolean;
  inviteCode: string;
  joinedAt: string;
  pinnedGoals: string[];
}

export interface FriendItem {
  id: string;
  name: string;
  username: string;
  avatarColor: string;
  avatar?: AvatarConfig;
  mood: StatusMood;
  streak: number;
  weeklyXp: number;
  level: number;
  status: 'accepted' | 'pending';
  kudos: number;
  lastCheeredAt?: string;
  note?: string;
}

export interface ChallengeCheckIn {
  date: string;
  delta: number;
  note?: string;
  skipped?: boolean;
}

export interface ChallengeItem {
  id: string;
  title: string;
  description: string;
  category: ChallengeCategory;
  target: number;
  unit: string;
  progress: number;
  durationDays: number;
  startDate: string;
  scope: 'solo' | 'friends';
  participants: string[];
  xpReward: number;
  checkIns: ChallengeCheckIn[];
  completed: boolean;
}

export interface ActivityEntry {
  id: string;
  kind: 'checkin' | 'challenge' | 'kudos' | 'friend' | 'freeze' | 'badge' | 'profile';
  text: string;
  timestamp: string;
}

export interface StreakFreezeState {
  tokensLeft: number;
  usedDates: string[];
  lastRefillMonth: string;
}

export const PROFILE_KEY = 'cadence_profile_v1';
export const FRIENDS_KEY = 'cadence_friends_v1';
export const CHALLENGES_KEY = 'cadence_challenges_v1';
export const FEED_KEY = 'cadence_activity_feed_v1';
export const FREEZES_KEY = 'cadence_streak_freezes_v1';
export const PROFILE_EVENT = 'cadence:profile-change';

export type MoodIconId = 'target' | 'book-open' | 'hammer' | 'leaf' | 'sparkles';

export const STATUS_MOODS: { id: StatusMood; icon: MoodIconId; color: string; desc: string }[] = [
  { id: 'Deep Focus', icon: 'target', color: '#818cf8', desc: 'Heads down, no distractions' },
  { id: 'Exam Prep', icon: 'book-open', color: '#a78bfa', desc: 'Revising chapters & past papers' },
  { id: 'Building', icon: 'hammer', color: '#38bdf8', desc: 'Shipping projects & skills' },
  { id: 'Rest Day', icon: 'leaf', color: '#4ade80', desc: 'Recovering without guilt' },
  { id: 'Available', icon: 'sparkles', color: '#fbbf24', desc: 'Open for study sprints & challenges' },
];

export const PRESET_BANNERS: { id: string; label: string; css: string }[] = [
  { id: 'aurora', label: 'Midnight Aurora', css: 'linear-gradient(125deg, #0f172a 0%, #312e81 40%, #0ea5e9 100%)' },
  { id: 'sahara', label: 'Sahara Dusk', css: 'linear-gradient(125deg, #1c1917 0%, #7c2d12 45%, #f59e0b 100%)' },
  { id: 'algiers', label: 'Mediterranean Blue', css: 'linear-gradient(125deg, #082f49 0%, #0369a1 50%, #2dd4bf 100%)' },
  { id: 'emerald', label: 'Forest Pulse', css: 'linear-gradient(125deg, #052e16 0%, #065f46 50%, #34d399 100%)' },
  { id: 'nebula', label: 'Velvet Nebula', css: 'linear-gradient(125deg, #1e1b4b 0%, #701a75 50%, #f472b6 100%)' },
  { id: 'obsidian', label: 'Minimal Obsidian', css: 'linear-gradient(125deg, #09090b 0%, #18181b 55%, #3f3f46 100%)' },
  { id: 'sunset', label: 'Coral Horizon', css: 'linear-gradient(125deg, #4c0519 0%, #be123c 45%, #fb923c 100%)' },
  { id: 'arctic', label: 'Nordic Slate', css: 'linear-gradient(125deg, #0f172a 0%, #334155 50%, #94a3b8 100%)' },
];

export const AVATAR_RING_COLORS = [
  '#818cf8',
  '#38bdf8',
  '#34d399',
  '#fbbf24',
  '#fb7185',
  '#f472b6',
  '#a78bfa',
  '#ffffff',
];

export interface PresetChallengeDef {
  key: string;
  title: string;
  description: string;
  category: ChallengeCategory;
  target: number;
  unit: string;
  durationDays: number;
  scope: 'solo' | 'friends';
  xpReward: number;
}

export const PRESET_CHALLENGES: PresetChallengeDef[] = [
  {
    key: 'habit_30',
    title: '30-Day Habit Streak',
    description: 'Check in on your core daily habits for 30 days — streak freezes allowed.',
    category: 'habits',
    target: 30,
    unit: 'days',
    durationDays: 30,
    scope: 'friends',
    xpReward: 600,
  },
  {
    key: 'study_20h',
    title: '20h Study Sprint',
    description: 'Complete 20 focused hours across your exam subjects before deadline.',
    category: 'study',
    target: 20,
    unit: 'hours',
    durationDays: 14,
    scope: 'friends',
    xpReward: 500,
  },
  {
    key: 'workouts_12',
    title: '12 Workouts This Month',
    description: 'Hit the gym, run, or train at home 12 times this month.',
    category: 'fitness',
    target: 12,
    unit: 'sessions',
    durationDays: 30,
    scope: 'friends',
    xpReward: 450,
  },
  {
    key: 'reading_100',
    title: '100 Pages Reading',
    description: 'Read 100 pages of non-fiction, textbooks, or novels in 10 days.',
    category: 'reading',
    target: 100,
    unit: 'pages',
    durationDays: 10,
    scope: 'solo',
    xpReward: 300,
  },
  {
    key: 'no_spend',
    title: 'No-Spend Weekend',
    description: 'Skip impulse buys for 3 straight days and track every dinar saved.',
    category: 'finance',
    target: 3,
    unit: 'days',
    durationDays: 3,
    scope: 'solo',
    xpReward: 250,
  },
  {
    key: 'early_bird_7',
    title: '7-Day Early Bird',
    description: 'Start your first deep focus block before 9:00 AM for a full week.',
    category: 'mindset',
    target: 7,
    unit: 'mornings',
    durationDays: 7,
    scope: 'friends',
    xpReward: 350,
  },
];

export interface BadgeMetrics {
  todosCount: number;
  habitsCount: number;
  gymCount: number;
  studiesCount: number;
  chaptersDone: number;
  booksCount: number;
  goalsCount: number;
  financeCount: number;
  friendsCount: number;
  challengesCompleted: number;
  currentStreak: number;
  longestStreak: number;
  focusHours: number;
}

export type BadgeIconId =
  | 'rocket'
  | 'flame'
  | 'shield'
  | 'graduation-cap'
  | 'timer'
  | 'book-open'
  | 'dumbbell'
  | 'wallet'
  | 'target'
  | 'users'
  | 'trophy'
  | 'check-circle';

export interface BadgeDefinition {
  id: string;
  title: string;
  desc: string;
  icon: BadgeIconId;
  color: string;
  xp: number;
  progress: (m: BadgeMetrics) => { current: number; target: number };
}

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    id: 'first_step',
    title: 'First Step',
    desc: 'Create at least 1 task in Cadence.',
    icon: 'rocket',
    color: '#60a5fa',
    xp: 100,
    progress: (m) => ({ current: m.todosCount, target: 1 }),
  },
  {
    id: 'streak_7',
    title: '7-Day Momentum',
    desc: 'Reach a 7-day habit or check-in streak.',
    icon: 'flame',
    color: '#fb923c',
    xp: 250,
    progress: (m) => ({ current: Math.max(m.currentStreak, m.longestStreak), target: 7 }),
  },
  {
    id: 'streak_30',
    title: 'Iron Consistency',
    desc: 'Hold a 30-day streak (freezes count).',
    icon: 'shield',
    color: '#34d399',
    xp: 750,
    progress: (m) => ({ current: Math.max(m.currentStreak, m.longestStreak), target: 30 }),
  },
  {
    id: 'scholar',
    title: 'Chapter Crusher',
    desc: 'Finish 10 chapters across your Study boards.',
    icon: 'graduation-cap',
    color: '#a78bfa',
    xp: 400,
    progress: (m) => ({ current: m.chaptersDone, target: 10 }),
  },
  {
    id: 'deep_worker',
    title: 'Deep Worker',
    desc: 'Log 10 focused hours with the Focus timer.',
    icon: 'timer',
    color: '#818cf8',
    xp: 450,
    progress: (m) => ({ current: Math.floor(m.focusHours), target: 10 }),
  },
  {
    id: 'bookworm',
    title: 'Avid Reader',
    desc: 'Add 5 books to your Reading shelf.',
    icon: 'book-open',
    color: '#f472b6',
    xp: 250,
    progress: (m) => ({ current: m.booksCount, target: 5 }),
  },
  {
    id: 'athlete',
    title: 'Consistent Athlete',
    desc: 'Log 5 gym exercises or workout sessions.',
    icon: 'dumbbell',
    color: '#fb7185',
    xp: 300,
    progress: (m) => ({ current: m.gymCount, target: 5 }),
  },
  {
    id: 'money_wise',
    title: 'Budget Tracker',
    desc: 'Track 10 income or expense entries.',
    icon: 'wallet',
    color: '#10b981',
    xp: 250,
    progress: (m) => ({ current: m.financeCount, target: 10 }),
  },
  {
    id: 'goal_setter',
    title: 'Goal Architect',
    desc: 'Set 3 monthly goals.',
    icon: 'target',
    color: '#fbbf24',
    xp: 200,
    progress: (m) => ({ current: m.goalsCount, target: 3 }),
  },
  {
    id: 'circle_builder',
    title: 'Accountability Circle',
    desc: 'Connect with 3 friends on Cadence.',
    icon: 'users',
    color: '#38bdf8',
    xp: 300,
    progress: (m) => ({ current: m.friendsCount, target: 3 }),
  },
  {
    id: 'challenger',
    title: 'Challenge Finisher',
    desc: 'Complete a solo or group challenge.',
    icon: 'trophy',
    color: '#facc15',
    xp: 500,
    progress: (m) => ({ current: m.challengesCompleted, target: 1 }),
  },
  {
    id: 'organizer',
    title: 'Task Master',
    desc: 'Manage 20 tasks in your workspace.',
    icon: 'check-circle',
    color: '#2dd4bf',
    xp: 300,
    progress: (m) => ({ current: m.todosCount, target: 20 }),
  },
];

function makeInviteCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = 'CAD-';
  for (let i = 0; i < 6; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

export function slugifyUsername(name: string): string {
  const clean = (name || 'cadence_user')
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, '')
    .slice(0, 20);
  return clean || 'cadence_user';
}

export function isoDay(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function monthKey(d: Date = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function emitProfileEvent() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(PROFILE_EVENT));
  }
}

export function getDefaultProfile(name = '', email = ''): UserProfile {
  const baseName = name || (email ? email.split('@')[0] : 'Cadence Member');
  return {
    displayName: baseName,
    username: slugifyUsername(baseName),
    bio: 'Building calm, consistent days with Cadence.',
    location: 'Algeria',
    role: 'Student & Builder',
    avatar: seedAvatar(baseName),
    useCustomPhoto: false,
    useCustomBanner: false,
    bannerUrl: '',
    bannerGradient: PRESET_BANNERS[0].css,
    avatarUrl: '',
    accentRing: '#818cf8',
    statusMood: 'Deep Focus',
    socials: { github: '', x: '', instagram: '', linkedin: '', website: '' },
    visibility: 'friends',
    shareHabits: true,
    shareStudy: true,
    shareStreak: true,
    inviteCode: makeInviteCode(),
    joinedAt: isoDay(),
    pinnedGoals: ['Keep a steady daily rhythm', 'Finish key semester chapters'],
  };
}

export function loadProfile(fallbackName = '', fallbackEmail = ''): UserProfile {
  if (typeof window === 'undefined') return getDefaultProfile(fallbackName, fallbackEmail);
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<UserProfile>;
      const def = getDefaultProfile(fallbackName, fallbackEmail);
      const validAvatar = sanitizeAvatar(parsed.avatar) ?? def.avatar;
      return {
        ...def,
        ...parsed,
        avatar: validAvatar,
        useCustomPhoto: Boolean(parsed.useCustomPhoto && parsed.avatarUrl),
        useCustomBanner: Boolean(parsed.useCustomBanner && parsed.bannerUrl),
        socials: { ...def.socials, ...(parsed.socials || {}) },
        pinnedGoals: Array.isArray(parsed.pinnedGoals) ? parsed.pinnedGoals : def.pinnedGoals,
      };
    }
  } catch {}
  return getDefaultProfile(fallbackName, fallbackEmail);
}

export function saveProfile(profile: UserProfile): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    emitProfileEvent();
  } catch {}
}

export function loadFriends(): FriendItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(FRIENDS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  // Starter accountability circle so users see the leaderboard & cheer workflow right away
  return [
    {
      id: 'seed_amina',
      name: 'Amina Benali',
      username: 'amina_b',
      avatarColor: '#f472b6',
      mood: 'Exam Prep',
      streak: 14,
      weeklyXp: 1480,
      level: 6,
      status: 'accepted',
      kudos: 9,
      note: 'Medicine semester finals sprint',
    },
    {
      id: 'seed_youssef',
      name: 'Youssef Khelifi',
      username: 'youssef_dev',
      avatarColor: '#38bdf8',
      mood: 'Building',
      streak: 9,
      weeklyXp: 1120,
      level: 5,
      status: 'accepted',
      kudos: 5,
      note: 'CS + daily gym routine',
    },
    {
      id: 'seed_lina',
      name: 'Lina Mansouri',
      username: 'lina_reads',
      avatarColor: '#34d399',
      mood: 'Available',
      streak: 21,
      weeklyXp: 1690,
      level: 7,
      status: 'pending',
      kudos: 3,
      note: 'Sent you a study circle invite',
    },
  ];
}

export function saveFriends(friends: FriendItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(FRIENDS_KEY, JSON.stringify(friends));
    emitProfileEvent();
  } catch {}
}

export function loadChallenges(): ChallengeItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(CHALLENGES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  const start = isoDay();
  return [
    {
      id: 'seed_ch_study',
      title: '20h Study Sprint',
      description: 'Complete 20 focused hours across your exam subjects before deadline.',
      category: 'study',
      target: 20,
      unit: 'hours',
      progress: 6,
      durationDays: 14,
      startDate: start,
      scope: 'friends',
      participants: ['You', 'Amina Benali', 'Youssef Khelifi'],
      xpReward: 500,
      checkIns: [{ date: start, delta: 2, note: 'Finished 2 solid Pomodoro blocks' }],
      completed: false,
    },
  ];
}

export function saveChallenges(challenges: ChallengeItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(CHALLENGES_KEY, JSON.stringify(challenges));
    emitProfileEvent();
  } catch {}
}

export function loadActivityFeed(): ActivityEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(FEED_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return [];
}

export function appendActivity(kind: ActivityEntry['kind'], text: string): ActivityEntry[] {
  const prev = loadActivityFeed();
  const next: ActivityEntry[] = [
    { id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, kind, text, timestamp: new Date().toISOString() },
    ...prev,
  ].slice(0, 40);
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(FEED_KEY, JSON.stringify(next));
      emitProfileEvent();
    } catch {}
  }
  return next;
}

export function loadStreakFreezes(): StreakFreezeState {
  const currentMonth = monthKey();
  if (typeof window === 'undefined') {
    return { tokensLeft: 2, usedDates: [], lastRefillMonth: currentMonth };
  }
  try {
    const raw = localStorage.getItem(FREEZES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StreakFreezeState>;
      const usedDates = Array.isArray(parsed.usedDates) ? parsed.usedDates : [];
      if (parsed.lastRefillMonth !== currentMonth) {
        const refilled = { tokensLeft: 2, usedDates, lastRefillMonth: currentMonth };
        localStorage.setItem(FREEZES_KEY, JSON.stringify(refilled));
        return refilled;
      }
      return {
        tokensLeft: typeof parsed.tokensLeft === 'number' ? parsed.tokensLeft : 2,
        usedDates,
        lastRefillMonth: currentMonth,
      };
    }
  } catch {}
  return { tokensLeft: 2, usedDates: [], lastRefillMonth: currentMonth };
}

export function saveStreakFreezes(state: StreakFreezeState): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(FREEZES_KEY, JSON.stringify(state));
    emitProfileEvent();
  } catch {}
}

/** Compress uploaded banner/avatar photos client-side so they fit cleanly in localStorage & sync. */
export function resizeImageToDataUrl(
  file: File,
  maxWidth: number,
  maxHeight: number,
  quality = 0.76
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please select an image file.'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const ratio = Math.min(maxWidth / img.width, maxHeight / img.height, 1);
        const w = Math.max(1, Math.round(img.width * ratio));
        const h = Math.max(1, Math.round(img.height * ratio));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export interface LocalActivitySummary {
  heatmap: { date: string; count: number; frozen: boolean }[];
  currentStreak: number;
  longestStreak: number;
  chaptersDone: number;
  chaptersTotal: number;
  studiesCount: number;
  focusHours: number;
  topSubjects: { title: string; progress: number }[];
}

export function computeLocalActivity(
  challenges: ChallengeItem[],
  freezes: StreakFreezeState
): LocalActivitySummary {
  const days = 84; // 12 weeks
  const counts: Record<string, number> = {};
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const dates: string[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    dates.push(isoDay(d));
  }

  let chaptersDone = 0;
  let chaptersTotal = 0;
  let studiesCount = 0;
  let focusMinutes = 0;
  const topSubjects: { title: string; progress: number }[] = [];

  if (typeof window !== 'undefined') {
    // 1. Habits matrix across relevant months
    const monthsSeen = new Set<string>();
    for (const dStr of dates) {
      const [y, m] = dStr.split('-');
      monthsSeen.add(`${Number(y)}_${Number(m) - 1}`);
    }
    monthsSeen.forEach((ym) => {
      try {
        const raw = localStorage.getItem(`cadence_habits_matrix_${ym}`);
        if (!raw) return;
        const matrix = JSON.parse(raw) as Record<string, Record<string, boolean> | boolean[]>;
        const [yStr, mStr] = ym.split('_');
        const y = Number(yStr);
        const m = Number(mStr);
        Object.values(matrix || {}).forEach((row) => {
          if (!row) return;
          if (Array.isArray(row)) {
            row.forEach((done, idx) => {
              if (!done) return;
              const d = isoDay(new Date(y, m, idx + 1));
              counts[d] = (counts[d] || 0) + 1;
            });
          } else {
            Object.entries(row).forEach(([dayKey, done]) => {
              if (!done) return;
              const dayNum = Number(dayKey);
              if (Number.isFinite(dayNum) && dayNum > 0 && dayNum <= 31) {
                const d = isoDay(new Date(y, m, dayNum));
                counts[d] = (counts[d] || 0) + 1;
              }
            });
          }
        });
      } catch {}
    });

    // 2. Focus timer log
    try {
      const raw = localStorage.getItem('cadence_focus_log');
      if (raw) {
        const log = JSON.parse(raw) as Record<string, number>;
        Object.entries(log || {}).forEach(([k, mins]) => {
          const val = Number(mins) || 0;
          focusMinutes += val;
          if (val > 0 && /^\d{4}-\d{2}-\d{2}$/.test(k)) {
            counts[k] = (counts[k] || 0) + Math.max(1, Math.round(val / 25));
          }
        });
      }
    } catch {}

    // 3. Study subjects & chapters
    try {
      const raw = localStorage.getItem('cadence_study_subjects');
      if (raw) {
        const subjects = JSON.parse(raw) as Array<{
          title?: string;
          name?: string;
          chapters?: Array<{ done?: boolean; status?: string }>;
        }>;
        if (Array.isArray(subjects)) {
          studiesCount = subjects.length;
          subjects.forEach((s) => {
            const chs = Array.isArray(s.chapters) ? s.chapters : [];
            const done = chs.filter((c) => c.done || c.status === 'done' || c.status === 'completed').length;
            chaptersTotal += chs.length;
            chaptersDone += done;
            topSubjects.push({
              title: s.title || s.name || 'Untitled Subject',
              progress: chs.length ? Math.round((done / chs.length) * 100) : 0,
            });
          });
        }
      }
    } catch {}
  }

  // 4. Challenge check-ins
  challenges.forEach((c) => {
    c.checkIns.forEach((ci) => {
      if (ci.date && !ci.skipped) {
        counts[ci.date] = (counts[ci.date] || 0) + 1;
      }
    });
  });

  const frozenSet = new Set(freezes.usedDates);
  const heatmap = dates.map((date) => ({
    date,
    count: counts[date] || 0,
    frozen: frozenSet.has(date),
  }));

  // Forgiving streaks: a day counts if count > 0 OR frozen
  let longestStreak = 0;
  let running = 0;
  for (const cell of heatmap) {
    if (cell.count > 0 || cell.frozen) {
      running += 1;
      if (running > longestStreak) longestStreak = running;
    } else {
      running = 0;
    }
  }

  let currentStreak = 0;
  for (let i = heatmap.length - 1; i >= 0; i--) {
    const cell = heatmap[i];
    if (cell.count > 0 || cell.frozen) {
      currentStreak += 1;
    } else if (i === heatmap.length - 1) {
      // Allow today to still be in progress without zeroing out yesterday's streak
      continue;
    } else {
      break;
    }
  }

  return {
    heatmap,
    currentStreak,
    longestStreak,
    chaptersDone,
    chaptersTotal,
    studiesCount,
    focusHours: Math.round((focusMinutes / 60) * 10) / 10,
    topSubjects: topSubjects.slice(0, 4),
  };
}

export function levelFromXp(xp: number): { level: number; currentXp: number; nextLevelXp: number; pct: number } {
  const safe = Math.max(0, Math.floor(xp));
  const perLevel = 500;
  const level = Math.floor(safe / perLevel) + 1;
  const currentXp = safe % perLevel;
  return {
    level,
    currentXp,
    nextLevelXp: perLevel,
    pct: Math.min(100, Math.round((currentXp / perLevel) * 100)),
  };
}
