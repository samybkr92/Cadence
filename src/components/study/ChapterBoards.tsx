'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Plus,
  Trash2,
  Pencil,
  Check,
  X,
  Search,
  Kanban,
  List,
  RotateCw,
  SlidersHorizontal,
  ChevronDown,
  ChevronRight,
  Clock,
  CheckSquare,
  Calendar,
  Tag,
  Copy,
  Play,
  Pause,
  RotateCcw,
  FileText,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  Sparkles,
  CalendarPlus,
} from 'lucide-react';
import { daysUntil, localDateKey } from '@/lib/dates';
import { useAppearance, formatDatePref, confirmDeleteIfEnabled } from '@/lib/appearance';

export type ChapterStatus = 'not_started' | 'in_progress' | 'review' | 'done';
export type ChapterPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface SubTask {
  id: string;
  text: string;
  done: boolean;
}

export interface ChapterItem {
  id: string;
  name: string;
  status: ChapterStatus;
  priority: ChapterPriority;
  mastery: number; // 0..5 (0 = unrated, 1..5 = confidence)
  estMinutes: number;
  loggedMinutes: number;
  tags: string[];
  notes: string;
  checklist: SubTask[];
  reviewCount: number;
  nextReviewDate?: string; // YYYY-MM-DD
  dueDate?: string; // YYYY-MM-DD
}

export interface SubjectCourse {
  id: string;
  code: string;
  name: string;
  color: string;
  examDate?: string;
  professor?: string;
  credits?: number;
  collapsed?: boolean;
  chapters: ChapterItem[];
}

interface BoardPrefs {
  showReviewColumn: boolean;
  density: 'cozy' | 'compact';
  showPriority: boolean;
  showMastery: boolean;
  showTags: boolean;
  showTime: boolean;
  showChecklist: boolean;
  showReviewDate: boolean;
  colLabels: Record<ChapterStatus, string>;
}

const DEFAULT_PREFS: BoardPrefs = {
  showReviewColumn: true,
  density: 'cozy',
  showPriority: true,
  showMastery: true,
  showTags: true,
  showTime: true,
  showChecklist: true,
  showReviewDate: true,
  colLabels: {
    not_started: 'Not started',
    in_progress: 'In progress',
    review: 'Review',
    done: 'Done',
  },
};

const SUBJECT_COLORS = [
  '#a78bfa',
  '#60a5fa',
  '#38bdf8',
  '#2dd4bf',
  '#4ade80',
  '#facc15',
  '#fb923c',
  '#fb7185',
  '#f472b6',
  '#94a3b8',
];

const PRIORITY_META: Record<ChapterPriority, { label: string; color: string; rank: number; cls: string }> = {
  urgent: { label: 'Urgent', color: '#fb7185', rank: 4, cls: 'bg-rose-500/15 text-rose-300 border-rose-500/30' },
  high: { label: 'High', color: '#fb923c', rank: 3, cls: 'bg-orange-500/15 text-orange-300 border-orange-500/30' },
  medium: { label: 'Med', color: '#facc15', rank: 2, cls: 'bg-amber-500/10 text-amber-300 border-amber-500/20' },
  low: { label: 'Low', color: '#94a3b8', rank: 1, cls: 'bg-white/[0.04] text-zinc-400 border-white/10' },
};

const STATUS_STYLE: Record<ChapterStatus, { dot: string; pill: string; count: string; cardBorder: string }> = {
  not_started: { dot: 'bg-zinc-400', pill: 'bg-zinc-800/80 text-zinc-200 border border-white/10', count: 'text-zinc-400', cardBorder: 'border-white/[0.08] hover:border-white/20' },
  in_progress: { dot: 'bg-sky-400', pill: 'bg-sky-500/15 text-sky-300 border border-sky-500/25', count: 'text-sky-400/80', cardBorder: 'border-sky-500/20 hover:border-sky-400/40' },
  review: { dot: 'bg-amber-400', pill: 'bg-amber-500/15 text-amber-300 border border-amber-500/25', count: 'text-amber-400/80', cardBorder: 'border-amber-500/20 hover:border-amber-400/40' },
  done: { dot: 'bg-emerald-400', pill: 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/25', count: 'text-emerald-400/80', cardBorder: 'border-emerald-500/20 hover:border-emerald-400/40' },
};

const QUICK_TAGS = ['Lecture', 'Summary', 'Exercises', 'Flashcards', 'Exam', 'Lab'];
const SR_INTERVALS = [1, 3, 7, 14, 30, 60];

const STORAGE_KEY = 'cadence_study_subjects';
const PREFS_KEY = 'cadence_study_board_prefs';

const makeId = (p: string) => `${p}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;

function fmtMins(m: number): string {
  if (!m) return '0m';
  const h = Math.floor(m / 60);
  const rem = m % 60;
  return h ? `${h}h${rem ? ` ${rem}m` : ''}` : `${rem}m`;
}

function addDaysKey(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return localDateKey(d);
}

function isDueForReview(ch: ChapterItem): boolean {
  if (!ch.nextReviewDate || ch.status === 'not_started') return false;
  const diff = daysUntil(ch.nextReviewDate);
  return diff !== null && diff <= 0;
}

function normalizeChapter(raw: any, idx: number): ChapterItem {
  const status: ChapterStatus =
    raw?.status === 'in_progress' || raw?.status === 'review' || raw?.status === 'done'
      ? raw.status
      : 'not_started';
  const priority: ChapterPriority =
    raw?.priority === 'urgent' || raw?.priority === 'high' || raw?.priority === 'low'
      ? raw.priority
      : 'medium';
  return {
    id: String(raw?.id || `ch_${idx}_${Math.random().toString(36).slice(2, 6)}`),
    name: String(raw?.name || '').trim(),
    status,
    priority,
    mastery: Math.max(0, Math.min(5, Number(raw?.mastery) || (status === 'done' ? 4 : 0))),
    estMinutes: Math.max(0, Number(raw?.estMinutes) || 45),
    loggedMinutes: Math.max(0, Number(raw?.loggedMinutes) || 0),
    tags: Array.isArray(raw?.tags) ? raw.tags.map(String).filter(Boolean) : [],
    notes: typeof raw?.notes === 'string' ? raw.notes : '',
    checklist: Array.isArray(raw?.checklist)
      ? raw.checklist.map((t: any) => ({ id: String(t?.id || makeId('st')), text: String(t?.text || ''), done: Boolean(t?.done) })).filter((t: SubTask) => t.text)
      : [],
    reviewCount: Math.max(0, Number(raw?.reviewCount) || 0),
    nextReviewDate: typeof raw?.nextReviewDate === 'string' ? raw.nextReviewDate : undefined,
    dueDate: typeof raw?.dueDate === 'string' ? raw.dueDate : undefined,
  };
}

function normalizeSubject(raw: any, idx: number): SubjectCourse {
  const code = String(raw?.code || 'SUB').trim().toUpperCase();
  return {
    id: String(raw?.id || `sub_${code}_${idx}`),
    code,
    name: String(raw?.name || code).trim(),
    color: typeof raw?.color === 'string' && /^#[0-9a-f]{6}$/i.test(raw.color) ? raw.color : SUBJECT_COLORS[idx % SUBJECT_COLORS.length],
    examDate: typeof raw?.examDate === 'string' ? raw.examDate : '',
    professor: typeof raw?.professor === 'string' ? raw.professor : '',
    credits: raw?.credits ? Number(raw.credits) : undefined,
    collapsed: Boolean(raw?.collapsed),
    chapters: Array.isArray(raw?.chapters)
      ? raw.chapters.map(normalizeChapter).filter((ch: ChapterItem) => ch.name.length > 0)
      : [],
  };
}

/* ----------------------------------------------------- Chapter Timer Mini */
function ChapterFocusTimer({
  onLogMinutes,
}: {
  onLogMinutes: (mins: number) => void;
}) {
  const { appearance } = useAppearance();
  const defFocus = Math.max(5, Math.min(120, Number(appearance.focusMinutes) || 25));
  const defBreak = Math.max(2, Math.min(30, Number(appearance.breakMinutes) || 5));
  const [duration, setDuration] = useState(defFocus);
  const [left, setLeft] = useState(defFocus * 60);
  const [running, setRunning] = useState(false);
  const startedRef = useRef<number | null>(null);

  useEffect(() => {
    if (!running) {
      setDuration(defFocus);
      setLeft(defFocus * 60);
    }
  }, [defFocus]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => {
      setLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          onLogMinutes(duration);
          startedRef.current = null;
          return duration * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [running, duration, onLogMinutes]);

  const toggle = () => {
    if (running) {
      const elapsed = startedRef.current ? Math.max(1, Math.round((Date.now() - startedRef.current) / 60000)) : 0;
      if (elapsed > 0) onLogMinutes(elapsed);
      startedRef.current = null;
      setRunning(false);
    } else {
      startedRef.current = Date.now();
      setRunning(true);
    }
  };

  const reset = () => {
    startedRef.current = null;
    setRunning(false);
    setLeft(duration * 60);
  };

  const mm = String(Math.floor(left / 60)).padStart(2, '0');
  const ss = String(left % 60).padStart(2, '0');
  const presets = Array.from(new Set([defBreak, 15, defFocus, 50])).sort((a, b) => a - b);

  return (
    <div className="p-3.5 rounded-2xl bg-black/30 border border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <span className="text-xl font-semibold text-white tabular-nums">{mm}:{ss}</span>
        <div className="flex flex-wrap gap-1">
          {presets.map((m) => (
            <button
              type="button"
              key={m}
              onClick={() => {
                setRunning(false);
                startedRef.current = null;
                setDuration(m);
                setLeft(m * 60);
              }}
              className={`px-2 py-0.5 rounded-lg text-[11px] transition ${
                duration === m ? 'bg-white/15 text-white' : 'text-zinc-500 hover:text-white'
              }`}
            >
              {m === defBreak ? `Break ${m}m` : `${m}m`}
            </button>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={toggle}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white text-black text-xs font-semibold hover:bg-zinc-200 transition"
        >
          {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          {running ? 'Pause & Log' : 'Focus'}
        </button>
        <button
          type="button"
          onClick={reset}
          aria-label="Reset timer"
          className="p-1.5 rounded-full bg-white/[0.06] text-zinc-400 hover:text-white transition"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

/* ----------------------------------------------------- Main Component */
export function ChapterBoards({ openAddSignal = 0 }: { openAddSignal?: number }) {
  const { appearance } = useAppearance();
  const [hydrated, setHydrated] = useState(false);
  const [subjects, setSubjects] = useState<SubjectCourse[]>([]);
  const [prefs, setPrefs] = useState<BoardPrefs>(DEFAULT_PREFS);
  const [statusToast, setStatusToast] = useState('');

  // View & filters
  const [view, setView] = useState<'board' | 'table' | 'review'>('board');
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<'all' | ChapterPriority>('all');
  const [tagFilter, setTagFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'manual' | 'priority' | 'mastery' | 'time'>('manual');
  const [showPrefsPopover, setShowPrefsPopover] = useState(false);

  // Rapid inline chapter creation per `${subId}:${status}`
  const [addingKey, setAddingKey] = useState<string | null>(null);
  const [draftChapterName, setDraftChapterName] = useState('');
  const [editingTableChId, setEditingTableChId] = useState<string | null>(null);
  const [editingTableChDraft, setEditingTableChDraft] = useState('');

  // Drag & drop
  const [dragState, setDragState] = useState<{ subjectId: string; chapterId: string } | null>(null);
  const [dropKey, setDropKey] = useState<string | null>(null);

  // Modals / Drawers
  const [subjectModal, setSubjectModal] = useState<{
    mode: 'add' | 'edit';
    id?: string;
    code: string;
    name: string;
    color: string;
    examDate: string;
    professor: string;
    credits: string;
  } | null>(null);

  const [bulkModal, setBulkModal] = useState<{ subjectId: string; code: string; text: string } | null>(null);
  const [drawer, setDrawer] = useState<{ subjectId: string; chapterId: string } | null>(null);
  const [newSubtaskText, setNewSubtaskText] = useState('');
  const [editingSubtaskId, setEditingSubtaskId] = useState<string | null>(null);
  const [editingSubtaskText, setEditingSubtaskText] = useState('');
  const [newTagText, setNewTagText] = useState('');

  // Hydrate safely after mount
  useEffect(() => {
    try {
      const savedSubs = localStorage.getItem(STORAGE_KEY);
      if (savedSubs) {
        const parsed = JSON.parse(savedSubs);
        if (Array.isArray(parsed)) setSubjects(parsed.map(normalizeSubject));
      }
      const savedPrefs = localStorage.getItem(PREFS_KEY);
      if (savedPrefs) {
        setPrefs({ ...DEFAULT_PREFS, ...JSON.parse(savedPrefs), colLabels: { ...DEFAULT_PREFS.colLabels, ...(JSON.parse(savedPrefs)?.colLabels || {}) } });
      }
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (openAddSignal > 0) {
      setSubjectModal({
        mode: 'add',
        code: '',
        name: '',
        color: SUBJECT_COLORS[subjects.length % SUBJECT_COLORS.length],
        examDate: '',
        professor: '',
        credits: '',
      });
    }
  }, [openAddSignal]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (drawer) setDrawer(null);
        else if (subjectModal) setSubjectModal(null);
        else if (bulkModal) setBulkModal(null);
        else if (showPrefsPopover) setShowPrefsPopover(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawer, subjectModal, bulkModal, showPrefsPopover]);

  const updateSubjects = (updater: (prev: SubjectCourse[]) => SubjectCourse[]) => {
    setSubjects((prev) => {
      const next = updater(prev);
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  };

  const updatePrefs = (patch: Partial<BoardPrefs>) => {
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      try { localStorage.setItem(PREFS_KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  };

  const updateChapter = (subId: string, chapId: string, patch: Partial<ChapterItem>) => {
    updateSubjects((prev) =>
      prev.map((s) =>
        s.id === subId
          ? { ...s, chapters: s.chapters.map((c) => (c.id === chapId ? { ...c, ...patch } : c)) }
          : s
      )
    );
  };

  const moveChapter = (subId: string, chapId: string, newStatus: ChapterStatus) => {
    updateSubjects((prev) =>
      prev.map((s) => {
        if (s.id !== subId) return s;
        return {
          ...s,
          chapters: s.chapters.map((c) => {
            if (c.id !== chapId) return c;
            const nextReviewDate =
              newStatus === 'review' && !c.nextReviewDate
                ? localDateKey()
                : newStatus === 'done' && !c.nextReviewDate
                ? addDaysKey(SR_INTERVALS[Math.min(c.reviewCount, SR_INTERVALS.length - 1)])
                : c.nextReviewDate;
            const mastery = newStatus === 'done' && c.mastery === 0 ? 4 : c.mastery;
            return { ...c, status: newStatus, nextReviewDate, mastery };
          }),
        };
      })
    );
  };

  const markReviewed = (subId: string, ch: ChapterItem) => {
    const nextCount = ch.reviewCount + 1;
    const intervalDays = SR_INTERVALS[Math.min(nextCount - 1, SR_INTERVALS.length - 1)];
    updateChapter(subId, ch.id, {
      reviewCount: nextCount,
      nextReviewDate: addDaysKey(intervalDays),
      status: ch.status === 'review' ? 'done' : ch.status,
      mastery: Math.min(5, Math.max(ch.mastery, Math.min(5, 2 + nextCount))),
    });
  };

  const deleteChapter = (subId: string, chapId: string) => {
    const ch = subjects.find((s) => s.id === subId)?.chapters.find((c) => c.id === chapId);
    if (!confirmDeleteIfEnabled(ch?.name || 'chapter', appearance.confirmDelete)) return;
    if (drawer?.subjectId === subId && drawer?.chapterId === chapId) setDrawer(null);
    updateSubjects((prev) =>
      prev.map((s) => (s.id === subId ? { ...s, chapters: s.chapters.filter((c) => c.id !== chapId) } : s))
    );
  };

  const duplicateChapter = (subId: string, ch: ChapterItem) => {
    const copy: ChapterItem = { ...ch, id: makeId('ch'), name: `${ch.name} (copy)`, checklist: ch.checklist.map((t) => ({ ...t, id: makeId('st') })) };
    updateSubjects((prev) =>
      prev.map((s) => (s.id === subId ? { ...s, chapters: [...s.chapters, copy] } : s))
    );
  };

  const addChapter = (subId: string, name: string, status: ChapterStatus) => {
    const clean = name.trim();
    if (!clean) return;
    const ch: ChapterItem = {
      id: makeId('ch'),
      name: clean,
      status,
      priority: 'medium',
      mastery: 0,
      estMinutes: 45,
      loggedMinutes: 0,
      tags: [],
      notes: '',
      checklist: [],
      reviewCount: 0,
    };
    updateSubjects((prev) => prev.map((s) => (s.id === subId ? { ...s, chapters: [...s.chapters, ch] } : s)));
  };

  const handleBulkAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bulkModal) return;
    const lines = bulkModal.text
      .split(/\r?\n/)
      .map((l) => l.replace(/^[\s\-*•\d.)]+/, '').trim())
      .filter(Boolean);
    if (!lines.length) return;
    const newChapters: ChapterItem[] = lines.map((name) => ({
      id: makeId('ch'),
      name,
      status: 'not_started',
      priority: 'medium',
      mastery: 0,
      estMinutes: 45,
      loggedMinutes: 0,
      tags: [],
      notes: '',
      checklist: [],
      reviewCount: 0,
    }));
    updateSubjects((prev) =>
      prev.map((s) => (s.id === bulkModal.subjectId ? { ...s, chapters: [...s.chapters, ...newChapters] } : s))
    );
    setBulkModal(null);
  };

  const handleSaveSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectModal) return;
    const code = subjectModal.code.trim().toUpperCase();
    if (!code) return;
    const payload = {
      code,
      name: subjectModal.name.trim() || code,
      color: subjectModal.color,
      examDate: subjectModal.examDate,
      professor: subjectModal.professor.trim(),
      credits: subjectModal.credits ? Number(subjectModal.credits) : undefined,
    };
    if (subjectModal.mode === 'add') {
      updateSubjects((prev) => [...prev, { id: makeId('sub'), ...payload, chapters: [] }]);
    } else if (subjectModal.id) {
      updateSubjects((prev) => prev.map((s) => (s.id === subjectModal.id ? { ...s, ...payload } : s)));
    }
    setSubjectModal(null);
  };

  const moveSubject = (id: string, dir: -1 | 1) => {
    updateSubjects((prev) => {
      const i = prev.findIndex((s) => s.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= prev.length) return prev;
      const copy = [...prev];
      [copy[i], copy[j]] = [copy[j], copy[i]];
      return copy;
    });
  };

  const flashToast = (msg: string) => {
    setStatusToast(msg);
    setTimeout(() => setStatusToast(''), 2600);
  };

  const autoPlanReviews = () => {
    let scheduled = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    updateSubjects((prev) =>
      prev.map((sub) => {
        const pending = sub.chapters
          .filter((c) => c.status !== 'done')
          .sort((a, b) => {
            const prDiff = PRIORITY_META[b.priority].rank - PRIORITY_META[a.priority].rank;
            if (prDiff !== 0) return prDiff;
            return a.mastery - b.mastery;
          });
        if (!pending.length) return sub;
        const examDaysRaw = sub.examDate ? daysUntil(sub.examDate) : null;
        const spanDays = examDaysRaw && examDaysRaw > 2 ? Math.max(1, examDaysRaw - 1) : Math.max(7, pending.length);
        const step = Math.max(1, Math.floor(spanDays / Math.max(1, pending.length)));
        const dateById = new Map<string, string>();
        pending.forEach((ch, idx) => {
          const d = new Date(today);
          d.setDate(today.getDate() + Math.min(spanDays, idx * step));
          dateById.set(ch.id, localDateKey(d));
          scheduled += 1;
        });
        return {
          ...sub,
          chapters: sub.chapters.map((ch) =>
            dateById.has(ch.id) ? { ...ch, nextReviewDate: dateById.get(ch.id)! } : ch
          ),
        };
      })
    );
    flashToast(scheduled > 0 ? `Scheduled ${scheduled} chapter review${scheduled === 1 ? '' : 's'}` : 'All chapters done!');
  };

  const columns: ChapterStatus[] = useMemo(
    () => (prefs.showReviewColumn ? ['not_started', 'in_progress', 'review', 'done'] : ['not_started', 'in_progress', 'done']),
    [prefs.showReviewColumn]
  );

  // Derived stats
  const allChaptersFlat = useMemo(
    () => subjects.flatMap((s) => s.chapters.map((ch) => ({ sub: s, ch }))),
    [subjects]
  );

  const allTags = useMemo(() => {
    const set = new Set<string>(QUICK_TAGS);
    allChaptersFlat.forEach(({ ch }) => ch.tags.forEach((t) => set.add(t)));
    return Array.from(set);
  }, [allChaptersFlat]);

  const totalChapters = allChaptersFlat.length;
  const doneChapters = allChaptersFlat.filter(({ ch }) => ch.status === 'done').length;
  const completionPct = totalChapters ? Math.round((doneChapters / totalChapters) * 100) : 0;
  const remainingMins = allChaptersFlat
    .filter(({ ch }) => ch.status !== 'done')
    .reduce((sum, { ch }) => sum + Math.max(0, ch.estMinutes - ch.loggedMinutes), 0);
  const rated = allChaptersFlat.filter(({ ch }) => ch.mastery > 0);
  const avgMastery = rated.length ? (rated.reduce((s, { ch }) => s + ch.mastery, 0) / rated.length).toFixed(1) : '—';
  const reviewDueList = allChaptersFlat.filter(({ ch }) => isDueForReview(ch) || ch.status === 'review');

  const nearestExam = useMemo(() => {
    const upcoming = subjects
      .filter((s) => s.examDate)
      .map((s) => ({ sub: s, days: daysUntil(s.examDate!) }))
      .filter((x): x is { sub: SubjectCourse; days: number } => x.days !== null && x.days >= 0)
      .sort((a, b) => a.days - b.days);
    return upcoming[0] || null;
  }, [subjects]);

  const filterAndSort = (chapters: ChapterItem[]): ChapterItem[] => {
    const q = search.trim().toLowerCase();
    const list = chapters.filter((ch) => {
      if (q && !ch.name.toLowerCase().includes(q) && !ch.tags.some((t) => t.toLowerCase().includes(q))) return false;
      if (priorityFilter !== 'all' && ch.priority !== priorityFilter) return false;
      if (tagFilter !== 'all' && !ch.tags.includes(tagFilter)) return false;
      return true;
    });
    if (sortBy === 'priority') return [...list].sort((a, b) => PRIORITY_META[b.priority].rank - PRIORITY_META[a.priority].rank);
    if (sortBy === 'mastery') return [...list].sort((a, b) => a.mastery - b.mastery);
    if (sortBy === 'time') return [...list].sort((a, b) => b.estMinutes - a.estMinutes);
    return list;
  };

  const activeDrawerData = useMemo(() => {
    if (!drawer) return null;
    const sub = subjects.find((s) => s.id === drawer.subjectId);
    const ch = sub?.chapters.find((c) => c.id === drawer.chapterId);
    if (!sub || !ch) return null;
    return { sub, ch };
  }, [drawer, subjects]);

  const renderChapterCard = (sub: SubjectCourse, ch: ChapterItem, colIdx: number) => {
    const prevCol = colIdx > 0 ? columns[colIdx - 1] : null;
    const nextCol = colIdx < columns.length - 1 ? columns[colIdx + 1] : null;
    const reviewDue = isDueForReview(ch);
    const checkDone = ch.checklist.filter((t) => t.done).length;
    const pMeta = PRIORITY_META[ch.priority];

    return (
      <div
        key={ch.id}
        draggable
        onDragStart={() => setDragState({ subjectId: sub.id, chapterId: ch.id })}
        onDragEnd={() => {
          setDragState(null);
          setDropKey(null);
        }}
        onClick={() => setDrawer({ subjectId: sub.id, chapterId: ch.id })}
        className={`group rounded-2xl bg-[#16161d] border transition cursor-pointer flex flex-col gap-2 ${
          STATUS_STYLE[ch.status].cardBorder
        } ${prefs.density === 'compact' ? 'p-2.5' : 'p-3.5'} ${
          dragState?.chapterId === ch.id ? 'opacity-40' : ''
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <span
            className={`text-[13px] font-medium leading-snug break-words flex-1 ${
              ch.status === 'done' ? 'text-zinc-500 line-through' : 'text-zinc-100'
            }`}
          >
            {ch.name}
          </span>
          <div
            className="flex items-center gap-0.5 shrink-0 opacity-0 group-hover:opacity-100 [@media(hover:none)]:opacity-100 transition"
            onClick={(e) => e.stopPropagation()}
          >
            {prevCol && (
              <button
                type="button"
                onClick={() => moveChapter(sub.id, ch.id, prevCol)}
                title={`Move to ${prefs.colLabels[prevCol]}`}
                className="p-1 rounded-lg text-zinc-500 hover:text-white hover:bg-white/[0.08]"
              >
                <ArrowLeft className="w-3 h-3" />
              </button>
            )}
            {nextCol && (
              <button
                type="button"
                onClick={() => moveChapter(sub.id, ch.id, nextCol)}
                title={`Move to ${prefs.colLabels[nextCol]}`}
                className="p-1 rounded-lg text-zinc-500 hover:text-emerald-400 hover:bg-white/[0.08]"
              >
                {nextCol === 'done' ? <Check className="w-3 h-3" /> : <ArrowRight className="w-3 h-3" />}
              </button>
            )}
          </div>
        </div>

        {/* Metadata pills */}
        {(prefs.showPriority || prefs.showTime || prefs.showChecklist || prefs.showTags || prefs.showMastery || prefs.showReviewDate) && (
          <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
            {prefs.showPriority && ch.priority !== 'medium' && (
              <span className={`px-1.5 py-0.5 rounded-md border font-medium ${pMeta.cls}`}>
                {pMeta.label}
              </span>
            )}
            {prefs.showTime && ch.estMinutes > 0 && (
              <span className="px-1.5 py-0.5 rounded-md bg-white/[0.04] text-zinc-400 flex items-center gap-1 tabular-nums">
                <Clock className="w-2.5 h-2.5" />
                {ch.loggedMinutes > 0 ? `${fmtMins(ch.loggedMinutes)}/${fmtMins(ch.estMinutes)}` : fmtMins(ch.estMinutes)}
              </span>
            )}
            {prefs.showChecklist && ch.checklist.length > 0 && (
              <span className="px-1.5 py-0.5 rounded-md bg-white/[0.04] text-zinc-400 flex items-center gap-1 tabular-nums">
                <CheckSquare className="w-2.5 h-2.5" />
                {checkDone}/{ch.checklist.length}
              </span>
            )}
            {prefs.showReviewDate && reviewDue && (
              <span className="px-1.5 py-0.5 rounded-md bg-amber-500/15 text-amber-300 border border-amber-500/25 flex items-center gap-1">
                <RotateCw className="w-2.5 h-2.5" /> Review
              </span>
            )}
            {prefs.showTags &&
              ch.tags.slice(0, 2).map((t) => (
                <span key={t} className="px-1.5 py-0.5 rounded-md bg-white/[0.05] text-zinc-300">
                  {t}
                </span>
              ))}
            {prefs.showMastery && ch.mastery > 0 && (
              <span className="ml-auto flex items-center gap-0.5" title={`Mastery ${ch.mastery}/5`}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <span
                    key={n}
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ background: n <= ch.mastery ? sub.color : 'rgba(255,255,255,0.12)' }}
                  />
                ))}
              </span>
            )}
          </div>
        )}
      </div>
    );
  };

  if (!hydrated) {
    return <div className="h-64 rounded-2xl bg-white/[0.02] border border-white/[0.06] animate-pulse" />;
  }

  return (
    <div className="space-y-5">
      {/* Top KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="cad-card p-4" style={{ background: 'linear-gradient(160deg, rgba(167,139,250,0.16), rgba(167,139,250,0.03) 70%)', borderColor: 'rgba(167,139,250,0.22)' }}>
          <div className="text-xs text-zinc-400">Overall progress</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-semibold text-white tabular-nums">{completionPct}%</span>
            <span className="text-xs text-zinc-500 tabular-nums">{doneChapters}/{totalChapters} chapters</span>
          </div>
          <div className="mt-2 h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
            <div className="h-full rounded-full bg-[#a78bfa] transition-all" style={{ width: `${completionPct}%` }} />
          </div>
        </div>

        <div className="cad-card p-4" style={{ background: 'linear-gradient(160deg, rgba(56,189,248,0.16), rgba(56,189,248,0.03) 70%)', borderColor: 'rgba(56,189,248,0.22)' }}>
          <div className="text-xs text-zinc-400">Avg. mastery</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-semibold text-white tabular-nums">{avgMastery}</span>
            <span className="text-xs text-zinc-500">/ 5 confidence</span>
          </div>
          <div className="mt-2 text-[11px] text-zinc-500">{rated.length} chapter{rated.length === 1 ? '' : 's'} rated</div>
        </div>

        <div className="cad-card p-4" style={{ background: 'linear-gradient(160deg, rgba(52,211,153,0.16), rgba(52,211,153,0.03) 70%)', borderColor: 'rgba(52,211,153,0.22)' }}>
          <div className="text-xs text-zinc-400">Time remaining</div>
          <div className="mt-1 text-2xl font-semibold text-white tabular-nums">{fmtMins(remainingMins)}</div>
          <div className="mt-2 text-[11px] text-zinc-500">{subjects.length} subject{subjects.length === 1 ? '' : 's'} tracked</div>
        </div>

        <button
          type="button"
          onClick={() => setView('review')}
          className="cad-card p-4 text-left hover:-translate-y-0.5 transition"
          style={{ background: 'linear-gradient(160deg, rgba(251,191,36,0.16), rgba(251,191,36,0.03) 70%)', borderColor: 'rgba(251,191,36,0.22)' }}
        >
          <div className="text-xs text-zinc-400">{nearestExam ? `Next exam · ${nearestExam.sub.code}` : 'Review queue'}</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-semibold text-amber-300 tabular-nums">
              {nearestExam ? `${nearestExam.days}d` : reviewDueList.length}
            </span>
            <span className="text-xs text-zinc-500">
              {nearestExam ? (nearestExam.days === 0 ? 'today' : 'remaining') : 'due to review'}
            </span>
          </div>
          <div className="mt-2 text-[11px] text-amber-300/80">{reviewDueList.length} ready for spaced review →</div>
        </button>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-2.5 p-2.5 rounded-2xl bg-white/[0.03] border border-white/[0.07]">
        {/* Views */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-black/30 shrink-0">
          {([
            ['board', 'Board', Kanban],
            ['table', 'Table', List],
            ['review', `Review (${reviewDueList.length})`, RotateCw],
          ] as const).map(([id, label, Icon]) => (
            <button
              type="button"
              key={id}
              onClick={() => setView(id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                view === id ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative flex-1 min-w-[160px]">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search chapters or tags..."
            className="w-full pl-8 pr-3 py-2 rounded-xl bg-black/30 border border-white/[0.06] text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-white/25"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-1.5">
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as any)}
            aria-label="Filter by priority"
            className="px-2.5 py-2 rounded-xl bg-black/30 border border-white/[0.06] text-xs text-zinc-300 focus:outline-none"
          >
            <option value="all" className="bg-zinc-900">All priorities</option>
            <option value="urgent" className="bg-zinc-900">Urgent</option>
            <option value="high" className="bg-zinc-900">High</option>
            <option value="medium" className="bg-zinc-900">Medium</option>
            <option value="low" className="bg-zinc-900">Low</option>
          </select>

          <select
            value={tagFilter}
            onChange={(e) => setTagFilter(e.target.value)}
            aria-label="Filter by tag"
            className="px-2.5 py-2 rounded-xl bg-black/30 border border-white/[0.06] text-xs text-zinc-300 focus:outline-none"
          >
            <option value="all" className="bg-zinc-900">All tags</option>
            {allTags.map((t) => (
              <option key={t} value={t} className="bg-zinc-900">{t}</option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            aria-label="Sort chapters"
            className="px-2.5 py-2 rounded-xl bg-black/30 border border-white/[0.06] text-xs text-zinc-300 focus:outline-none"
          >
            <option value="manual" className="bg-zinc-900">Manual order</option>
            <option value="priority" className="bg-zinc-900">By priority</option>
            <option value="mastery" className="bg-zinc-900">Weakest first</option>
            <option value="time" className="bg-zinc-900">Longest first</option>
          </select>

          {/* Board Customize button */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowPrefsPopover((v) => !v)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition ${
                showPrefsPopover ? 'bg-white/15 border-white/30 text-white' : 'bg-black/30 border-white/[0.06] text-zinc-300 hover:text-white'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Board Options</span>
            </button>

            {showPrefsPopover && (
              <div className="absolute right-0 mt-2 w-72 z-30 rounded-2xl bg-[#111117] border border-white/15 p-4 shadow-2xl space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white">Customize Board</span>
                  <button type="button" onClick={() => setShowPrefsPopover(false)} className="text-zinc-500 hover:text-white">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div>
                  <div className="text-[11px] text-zinc-400 mb-1.5">Card density</div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(['cozy', 'compact'] as const).map((d) => (
                      <button
                        type="button"
                        key={d}
                        onClick={() => updatePrefs({ density: d })}
                        className={`py-1.5 rounded-lg border capitalize ${
                          prefs.density === d ? 'border-white/40 bg-white/10 text-white' : 'border-white/10 text-zinc-400'
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-zinc-300">Show &ldquo;Review&rdquo; 4th column</span>
                  <input
                    type="checkbox"
                    checked={prefs.showReviewColumn}
                    onChange={(e) => updatePrefs({ showReviewColumn: e.target.checked })}
                  />
                </label>

                <div className="pt-2 border-t border-white/[0.06] space-y-1.5">
                  <div className="text-[11px] text-zinc-400 mb-1">Show on cards</div>
                  {([
                    ['showPriority', 'Priority badge'],
                    ['showMastery', 'Mastery confidence dots'],
                    ['showTags', 'Tags'],
                    ['showTime', 'Time estimate & logged'],
                    ['showChecklist', 'Checklist counter'],
                    ['showReviewDate', 'Review cue'],
                  ] as const).map(([key, label]) => (
                    <label key={key} className="flex items-center justify-between cursor-pointer py-0.5">
                      <span className="text-zinc-300">{label}</span>
                      <input
                        type="checkbox"
                        checked={prefs[key]}
                        onChange={(e) => updatePrefs({ [key]: e.target.checked })}
                      />
                    </label>
                  ))}
                </div>

                <div className="pt-2 border-t border-white/[0.06] space-y-1.5">
                  <div className="text-[11px] text-zinc-400 mb-1">Rename columns</div>
                  {(['not_started', 'in_progress', 'review', 'done'] as ChapterStatus[]).map((col) => (
                    <input
                      key={col}
                      value={prefs.colLabels[col]}
                      onChange={(e) =>
                        updatePrefs({ colLabels: { ...prefs.colLabels, [col]: e.target.value } })
                      }
                      className="w-full px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/10 text-xs text-white focus:outline-none focus:border-white/30"
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {subjects.length > 0 && (
            <button
              type="button"
              onClick={autoPlanReviews}
              title="Automatically schedule review dates before each exam"
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/25 text-xs text-amber-300 transition"
            >
              <CalendarPlus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Auto-plan</span>
            </button>
          )}

          <button
            type="button"
            onClick={() =>
              setSubjectModal({
                mode: 'add',
                code: '',
                name: '',
                color: SUBJECT_COLORS[subjects.length % SUBJECT_COLORS.length],
                examDate: '',
                professor: '',
                credits: '',
              })
            }
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white text-black text-xs font-semibold hover:bg-zinc-200 transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Subject</span>
          </button>
        </div>
      </div>

      {statusToast && (
        <div className="px-4 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/25 text-xs text-emerald-300 w-fit">
          {statusToast}
        </div>
      )}

      {/* Empty State */}
      {subjects.length === 0 ? (
        <div className="cad-card py-16 px-6 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-white/[0.06] mx-auto flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-[#a78bfa]" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">Build your first subject board</h3>
            <p className="text-sm text-zinc-500 mt-1 max-w-md mx-auto">
              Track chapters with mastery ratings, checklists, built-in study timers, and spaced repetition review schedules.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() =>
                setSubjectModal({
                  mode: 'add',
                  code: '',
                  name: '',
                  color: SUBJECT_COLORS[0],
                  examDate: '',
                  professor: '',
                  credits: '',
                })
              }
              className="px-5 py-2.5 rounded-full bg-white text-black text-sm font-semibold hover:bg-zinc-200 transition"
            >
              + Add Subject
            </button>
          </div>
        </div>
      ) : view === 'review' ? (
        /* SPACED REPETITION REVIEW QUEUE */
        <div className="cad-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-white flex items-center gap-2">
                <RotateCw className="w-4 h-4 text-amber-400" />
                Spaced repetition review queue
              </h3>
              <p className="text-xs text-zinc-500 mt-0.5">
                Intervals grow automatically each time you review: 1d → 3d → 7d → 14d → 30d.
              </p>
            </div>
          </div>
          {reviewDueList.length === 0 ? (
            <div className="py-12 text-center text-sm text-zinc-500">
              All caught up. Chapters marked for Review or with an upcoming review date appear here automatically.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {reviewDueList.map(({ sub, ch }) => (
                <div
                  key={ch.id}
                  onClick={() => setDrawer({ subjectId: sub.id, chapterId: ch.id })}
                  className="p-4 rounded-2xl bg-[#16161d] border border-white/[0.08] hover:border-white/20 transition cursor-pointer flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold" style={{ background: `${sub.color}26`, color: sub.color }}>
                        {sub.code}
                      </span>
                      <span className="text-[11px] text-zinc-500 tabular-nums">Reviewed {ch.reviewCount}×</span>
                    </div>
                    <div className="text-sm font-medium text-white">{ch.name}</div>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/[0.06]" onClick={(e) => e.stopPropagation()}>
                    <span className="text-[11px] text-amber-300">
                      {ch.nextReviewDate ? (daysUntil(ch.nextReviewDate)! <= 0 ? 'Due now' : `In ${daysUntil(ch.nextReviewDate)}d`) : 'Needs review'}
                    </span>
                    <button
                      type="button"
                      onClick={() => markReviewed(sub.id, ch)}
                      className="px-3 py-1 rounded-full bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-xs font-medium transition"
                    >
                      ✓ Reviewed
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : view === 'table' ? (
        /* TABLE / SYLLABUS VIEW */
        <div className="cad-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/[0.08] text-zinc-400">
                  <th className="py-3 px-4 font-medium">Subject</th>
                  <th className="py-3 px-4 font-medium">Chapter</th>
                  <th className="py-3 px-3 font-medium">Status</th>
                  <th className="py-3 px-3 font-medium">Priority</th>
                  <th className="py-3 px-3 font-medium">Mastery</th>
                  <th className="py-3 px-3 font-medium">Time</th>
                  <th className="py-3 px-3 font-medium">Next review</th>
                  <th className="py-3 px-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {subjects.flatMap((sub) =>
                  filterAndSort(sub.chapters).map((ch) => (
                    <tr
                      key={ch.id}
                      onClick={() => setDrawer({ subjectId: sub.id, chapterId: ch.id })}
                      className="hover:bg-white/[0.03] cursor-pointer transition"
                    >
                      <td className="py-2.5 px-4 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold" style={{ background: `${sub.color}22`, color: sub.color }}>
                          {sub.code}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 text-zinc-100 font-medium" onClick={(e) => editingTableChId === ch.id ? e.stopPropagation() : undefined}>
                        {editingTableChId === ch.id ? (
                          <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                            <input
                              autoFocus
                              value={editingTableChDraft}
                              onChange={(e) => setEditingTableChDraft(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' && editingTableChDraft.trim()) {
                                  updateChapter(sub.id, ch.id, { name: editingTableChDraft.trim() });
                                  setEditingTableChId(null);
                                }
                                if (e.key === 'Escape') setEditingTableChId(null);
                              }}
                              className="flex-1 min-w-[140px] px-2 py-1 rounded-lg bg-black/50 border border-white/20 text-xs text-white focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                if (editingTableChDraft.trim()) {
                                  updateChapter(sub.id, ch.id, { name: editingTableChDraft.trim() });
                                }
                                setEditingTableChId(null);
                              }}
                              className="p-1 text-emerald-400 hover:text-emerald-300"
                              title="Save"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingTableChId(null)}
                              className="p-1 text-zinc-500 hover:text-white"
                              title="Cancel"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          ch.name
                        )}
                      </td>
                      <td className="py-2.5 px-3" onClick={(e) => e.stopPropagation()}>
                        <select
                          value={ch.status}
                          onChange={(e) => moveChapter(sub.id, ch.id, e.target.value as ChapterStatus)}
                          className={`px-2 py-1 rounded-lg text-[11px] focus:outline-none ${STATUS_STYLE[ch.status].pill}`}
                        >
                          {(['not_started', 'in_progress', 'review', 'done'] as ChapterStatus[]).map((st) => (
                            <option key={st} value={st} className="bg-zinc-900 text-white">
                              {prefs.colLabels[st]}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-2.5 px-3" onClick={(e) => e.stopPropagation()}>
                        <select
                          value={ch.priority}
                          onChange={(e) => updateChapter(sub.id, ch.id, { priority: e.target.value as ChapterPriority })}
                          className={`px-2 py-1 rounded-lg text-[11px] border focus:outline-none ${PRIORITY_META[ch.priority].cls}`}
                        >
                          {(['low', 'medium', 'high', 'urgent'] as ChapterPriority[]).map((p) => (
                            <option key={p} value={p} className="bg-zinc-900 text-white">
                              {PRIORITY_META[p].label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <span key={n} className="w-2 h-2 rounded-full" style={{ background: n <= ch.mastery ? sub.color : 'rgba(255,255,255,0.12)' }} />
                          ))}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-zinc-400 tabular-nums whitespace-nowrap">
                        {fmtMins(ch.loggedMinutes)} / {fmtMins(ch.estMinutes)}
                      </td>
                      <td className="py-2.5 px-3 text-zinc-400 tabular-nums whitespace-nowrap">
                        {ch.nextReviewDate ? formatDatePref(ch.nextReviewDate, appearance.dateFormat) : '—'}
                      </td>
                      <td className="py-2.5 px-3 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingTableChId(ch.id);
                              setEditingTableChDraft(ch.name);
                            }}
                            className="p-1 text-zinc-500 hover:text-white"
                            title="Rename chapter"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteChapter(sub.id, ch.id)}
                            className="p-1 text-zinc-500 hover:text-rose-400"
                            title="Delete chapter"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* KANBAN BOARD VIEW */
        subjects.map((sub, sIdx) => {
          const total = sub.chapters.length;
          const doneCount = sub.chapters.filter((c) => c.status === 'done').length;
          const pct = total ? Math.round((doneCount / total) * 100) : 0;
          const examDays = sub.examDate ? daysUntil(sub.examDate) : null;
          const subRemain = sub.chapters
            .filter((c) => c.status !== 'done')
            .reduce((sum, c) => sum + Math.max(0, c.estMinutes - c.loggedMinutes), 0);

          return (
            <section
              key={sub.id}
              className="cad-card p-5 space-y-4"
              style={{
                background: `linear-gradient(160deg, ${sub.color}16, rgba(16,16,22,0.85) 55%)`,
                borderColor: `${sub.color}30`,
              }}
            >
              {/* Subject Header */}
              <div className="space-y-3 pb-3 border-b border-white/[0.07]">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <button
                      type="button"
                      onClick={() =>
                        updateSubjects((prev) =>
                          prev.map((s) => (s.id === sub.id ? { ...s, collapsed: !s.collapsed } : s))
                        )
                      }
                      aria-label={sub.collapsed ? 'Expand subject' : 'Collapse subject'}
                      className="mt-1 p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.08] transition"
                    >
                      {sub.collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: sub.color }} />
                        <h3 className="text-lg sm:text-xl font-semibold text-white tracking-tight">{sub.code}</h3>
                        {sub.credits && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] bg-white/[0.06] text-zinc-300 tabular-nums">
                            {sub.credits} cr
                          </span>
                        )}
                        {examDays !== null && (
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] border ${
                              examDays < 0
                                ? 'bg-zinc-800/70 text-zinc-500 border-white/5'
                                : examDays <= 7
                                ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                                : examDays <= 21
                                ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                                : 'bg-white/[0.05] text-zinc-300 border-white/10'
                            }`}
                          >
                            {examDays < 0 ? 'Exam passed' : examDays === 0 ? 'Exam today' : `Exam in ${examDays}d`}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        {sub.name}
                        {sub.professor ? ` · ${sub.professor}` : ''}
                        {subRemain > 0 ? ` · ${fmtMins(subRemain)} left` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-xs text-zinc-300 tabular-nums mr-1">
                      {doneCount}/{total} · <strong style={{ color: sub.color }}>{pct}%</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => setBulkModal({ subjectId: sub.id, code: sub.code, text: '' })}
                      title="Bulk add / paste chapters"
                      className="px-2.5 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-[11px] text-zinc-300 hover:text-white transition flex items-center gap-1"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Bulk add</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => moveSubject(sub.id, -1)}
                      disabled={sIdx === 0}
                      title="Move up"
                      className="p-1.5 rounded-lg text-zinc-500 hover:text-white disabled:opacity-25 transition"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveSubject(sub.id, 1)}
                      disabled={sIdx === subjects.length - 1}
                      title="Move down"
                      className="p-1.5 rounded-lg text-zinc-500 hover:text-white disabled:opacity-25 transition"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setSubjectModal({
                          mode: 'edit',
                          id: sub.id,
                          code: sub.code,
                          name: sub.name,
                          color: sub.color,
                          examDate: sub.examDate || '',
                          professor: sub.professor || '',
                          credits: sub.credits ? String(sub.credits) : '',
                        })
                      }
                      title="Edit subject"
                      className="p-1.5 rounded-lg text-zinc-500 hover:text-white transition"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (confirmDeleteIfEnabled(sub.name || sub.code, appearance.confirmDelete)) {
                          updateSubjects((prev) => prev.filter((s) => s.id !== sub.id));
                        }
                      }}
                      title="Delete subject"
                      className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {total > 0 && (
                  <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${pct}%`, background: sub.color }}
                    />
                  </div>
                )}
              </div>

              {/* Kanban Columns */}
              {!sub.collapsed && (
                <div className={`grid grid-cols-1 md:grid-cols-2 ${columns.length === 4 ? 'xl:grid-cols-4' : 'lg:grid-cols-3'} gap-3`}>
                  {columns.map((colId, colIdx) => {
                    const colChapters = filterAndSort(sub.chapters.filter((c) => c.status === colId));
                    const key = `${sub.id}:${colId}`;
                    const isAdding = addingKey === key;
                    const isDrop = dropKey === key && dragState?.subjectId === sub.id;
                    const st = STATUS_STYLE[colId];

                    return (
                      <div
                        key={colId}
                        onDragOver={(e) => {
                          if (dragState?.subjectId === sub.id) {
                            e.preventDefault();
                            if (dropKey !== key) setDropKey(key);
                          }
                        }}
                        onDragLeave={() => { if (dropKey === key) setDropKey(null); }}
                        onDrop={(e) => {
                          e.preventDefault();
                          if (dragState && dragState.subjectId === sub.id) {
                            moveChapter(sub.id, dragState.chapterId, colId);
                          }
                          setDragState(null);
                          setDropKey(null);
                        }}
                        className={`rounded-2xl p-3 flex flex-col justify-between gap-2.5 min-h-[168px] border transition ${
                          isDrop ? 'bg-white/[0.07] border-white/40' : 'bg-black/20 border-white/[0.05]'
                        }`}
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between pb-1.5 border-b border-white/[0.05]">
                            <span className={`px-2 py-0.5 rounded-full text-xs flex items-center gap-1.5 ${st.pill}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                              <span>{prefs.colLabels[colId]}</span>
                              <span className={`${st.count} tabular-nums`}>{colChapters.length}</span>
                            </span>
                          </div>

                          <div className="space-y-2">
                            {colChapters.map((ch) => renderChapterCard(sub, ch, colIdx))}
                          </div>
                        </div>

                        {isAdding ? (
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              addChapter(sub.id, draftChapterName, colId);
                              setDraftChapterName('');
                            }}
                            className="space-y-1.5"
                          >
                            <input
                              autoFocus
                              value={draftChapterName}
                              onChange={(e) => setDraftChapterName(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Escape') {
                                  setAddingKey(null);
                                  setDraftChapterName('');
                                }
                              }}
                              placeholder="Chapter title (Enter to add)"
                              className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/20 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-white/40"
                            />
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => { setAddingKey(null); setDraftChapterName(''); }}
                                className="px-2.5 py-1 rounded-lg text-[11px] text-zinc-400 hover:text-white"
                              >
                                Done
                              </button>
                              <button
                                type="submit"
                                disabled={!draftChapterName.trim()}
                                className="px-3 py-1 rounded-full bg-white text-black text-[11px] font-semibold disabled:opacity-40"
                              >
                                Add
                              </button>
                            </div>
                          </form>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setAddingKey(key);
                              setDraftChapterName('');
                            }}
                            className="w-full py-1.5 rounded-xl border border-dashed border-white/10 hover:border-white/25 text-xs text-zinc-500 hover:text-zinc-200 transition"
                          >
                            + New Chapter
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })
      )}

      {/* ---------------- Chapter Detail Drawer ---------------- */}
      {activeDrawerData && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-[2px]" onClick={() => setDrawer(null)}>
          <aside
            className="w-full max-w-lg h-full overflow-y-auto bg-[#0d0d13] border-l border-white/[0.1] p-6 space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <span
                  className="inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold mb-2"
                  style={{ background: `${activeDrawerData.sub.color}26`, color: activeDrawerData.sub.color }}
                >
                  {activeDrawerData.sub.code} · {activeDrawerData.sub.name}
                </span>
                <input
                  value={activeDrawerData.ch.name}
                  onChange={(e) => updateChapter(activeDrawerData.sub.id, activeDrawerData.ch.id, { name: e.target.value })}
                  className="w-full bg-transparent border-none p-0 text-xl font-semibold text-white focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => setDrawer(null)}
                aria-label="Close drawer"
                className="p-2 rounded-full text-zinc-400 hover:text-white hover:bg-white/[0.08]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Built-in Study Timer */}
            <ChapterFocusTimer
              onLogMinutes={(mins) =>
                updateChapter(activeDrawerData.sub.id, activeDrawerData.ch.id, {
                  loggedMinutes: activeDrawerData.ch.loggedMinutes + mins,
                })
              }
            />

            {/* Status Switcher */}
            <div>
              <div className="text-xs text-zinc-400 mb-1.5">Status</div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {(['not_started', 'in_progress', 'review', 'done'] as ChapterStatus[]).map((st) => (
                  <button
                    type="button"
                    key={st}
                    onClick={() => moveChapter(activeDrawerData.sub.id, activeDrawerData.ch.id, st)}
                    className={`py-2 px-2 rounded-xl text-xs font-medium border transition ${
                      activeDrawerData.ch.status === st
                        ? STATUS_STYLE[st].pill
                        : 'border-white/[0.06] bg-white/[0.02] text-zinc-400 hover:text-white'
                    }`}
                  >
                    {prefs.colLabels[st]}
                  </button>
                ))}
              </div>
            </div>

            {/* Priority & Confidence */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="text-xs text-zinc-400 mb-1.5">Priority</div>
                <div className="grid grid-cols-4 gap-1">
                  {(['low', 'medium', 'high', 'urgent'] as ChapterPriority[]).map((p) => (
                    <button
                      type="button"
                      key={p}
                      onClick={() => updateChapter(activeDrawerData.sub.id, activeDrawerData.ch.id, { priority: p })}
                      className={`py-1.5 rounded-lg text-[11px] border transition ${
                        activeDrawerData.ch.priority === p
                          ? PRIORITY_META[p].cls
                          : 'border-white/[0.06] text-zinc-500 hover:text-white'
                      }`}
                    >
                      {PRIORITY_META[p].label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <div className="text-xs text-zinc-400 mb-1.5">Mastery / Confidence ({activeDrawerData.ch.mastery}/5)</div>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      type="button"
                      key={n}
                      onClick={() => updateChapter(activeDrawerData.sub.id, activeDrawerData.ch.id, { mastery: n })}
                      className="flex-1 py-1.5 rounded-lg text-xs font-semibold border transition"
                      style={
                        n <= activeDrawerData.ch.mastery
                          ? { background: `${activeDrawerData.sub.color}30`, borderColor: `${activeDrawerData.sub.color}70`, color: '#fff' }
                          : { borderColor: 'rgba(255,255,255,0.08)', color: '#71717a' }
                      }
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Time & Review Schedule */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <label className="space-y-1 block">
                <span className="text-zinc-400">Est. minutes</span>
                <input
                  type="number"
                  min="0"
                  step="5"
                  value={activeDrawerData.ch.estMinutes}
                  onChange={(e) =>
                    updateChapter(activeDrawerData.sub.id, activeDrawerData.ch.id, {
                      estMinutes: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none"
                />
              </label>
              <label className="space-y-1 block">
                <span className="text-zinc-400">Logged minutes</span>
                <input
                  type="number"
                  min="0"
                  step="5"
                  value={activeDrawerData.ch.loggedMinutes}
                  onChange={(e) =>
                    updateChapter(activeDrawerData.sub.id, activeDrawerData.ch.id, {
                      loggedMinutes: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none"
                />
              </label>
            </div>

            {/* Spaced Repetition */}
            <div className="p-3.5 rounded-2xl bg-amber-500/[0.06] border border-amber-500/20 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div>
                <div className="font-semibold text-amber-300 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  Next review: {activeDrawerData.ch.nextReviewDate ? formatDatePref(activeDrawerData.ch.nextReviewDate, appearance.dateFormat) : 'Not scheduled'}
                </div>
                <div className="text-zinc-400 mt-0.5">Completed {activeDrawerData.ch.reviewCount} review{activeDrawerData.ch.reviewCount === 1 ? '' : 's'}</div>
              </div>
              <button
                type="button"
                onClick={() => markReviewed(activeDrawerData.sub.id, activeDrawerData.ch)}
                className="px-3.5 py-1.5 rounded-full bg-amber-400 text-black font-semibold hover:bg-amber-300 transition"
              >
                Mark reviewed
              </button>
            </div>

            {/* Tags */}
            <div className="space-y-2">
              <div className="text-xs text-zinc-400 flex items-center gap-1.5"><Tag className="w-3.5 h-3.5" /> Tags</div>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_TAGS.map((t) => {
                  const on = activeDrawerData.ch.tags.includes(t);
                  return (
                    <button
                      type="button"
                      key={t}
                      onClick={() =>
                        updateChapter(activeDrawerData.sub.id, activeDrawerData.ch.id, {
                          tags: on ? activeDrawerData.ch.tags.filter((x) => x !== t) : [...activeDrawerData.ch.tags, t],
                        })
                      }
                      className={`px-2.5 py-1 rounded-full text-[11px] border transition ${
                        on ? 'bg-white text-black border-transparent font-medium' : 'bg-white/[0.03] border-white/10 text-zinc-400 hover:text-white'
                      }`}
                    >
                      {t}
                    </button>
                  );
                })}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const t = newTagText.trim();
                  if (!t || activeDrawerData.ch.tags.includes(t)) return;
                  updateChapter(activeDrawerData.sub.id, activeDrawerData.ch.id, { tags: [...activeDrawerData.ch.tags, t] });
                  setNewTagText('');
                }}
                className="flex gap-2"
              >
                <input
                  value={newTagText}
                  onChange={(e) => setNewTagText(e.target.value)}
                  placeholder="Add custom tag..."
                  className="flex-1 px-3 py-1.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:outline-none"
                />
                <button type="submit" className="px-3 py-1.5 rounded-xl bg-white/[0.08] text-xs text-white hover:bg-white/[0.15]">
                  Add
                </button>
              </form>
            </div>

            {/* Checklist */}
            <div className="space-y-2">
              <div className="text-xs text-zinc-400 flex items-center justify-between">
                <span className="flex items-center gap-1.5"><CheckSquare className="w-3.5 h-3.5" /> Checklist</span>
                <span className="tabular-nums">{activeDrawerData.ch.checklist.filter((x) => x.done).length}/{activeDrawerData.ch.checklist.length}</span>
              </div>
              <div className="space-y-1.5">
                {activeDrawerData.ch.checklist.map((item) => {
                  const isEditingSub = editingSubtaskId === item.id;
                  return (
                    <div key={item.id} className="flex items-center gap-2 group px-2 py-1 rounded-lg hover:bg-white/[0.03]">
                      <input
                        type="checkbox"
                        checked={item.done}
                        onChange={() =>
                          updateChapter(activeDrawerData.sub.id, activeDrawerData.ch.id, {
                            checklist: activeDrawerData.ch.checklist.map((x) => (x.id === item.id ? { ...x, done: !x.done } : x)),
                          })
                        }
                      />
                      {isEditingSub ? (
                        <div className="flex-1 flex items-center gap-1">
                          <input
                            autoFocus
                            value={editingSubtaskText}
                            onChange={(e) => setEditingSubtaskText(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && editingSubtaskText.trim()) {
                                updateChapter(activeDrawerData.sub.id, activeDrawerData.ch.id, {
                                  checklist: activeDrawerData.ch.checklist.map((x) =>
                                    x.id === item.id ? { ...x, text: editingSubtaskText.trim() } : x
                                  ),
                                });
                                setEditingSubtaskId(null);
                              }
                              if (e.key === 'Escape') setEditingSubtaskId(null);
                            }}
                            className="flex-1 px-2 py-0.5 rounded bg-black/50 border border-white/20 text-xs text-white focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (editingSubtaskText.trim()) {
                                updateChapter(activeDrawerData.sub.id, activeDrawerData.ch.id, {
                                  checklist: activeDrawerData.ch.checklist.map((x) =>
                                    x.id === item.id ? { ...x, text: editingSubtaskText.trim() } : x
                                  ),
                                });
                              }
                              setEditingSubtaskId(null);
                            }}
                            className="text-emerald-400 hover:text-emerald-300"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <>
                          <span
                            onClick={() => {
                              setEditingSubtaskId(item.id);
                              setEditingSubtaskText(item.text);
                            }}
                            title="Click to edit"
                            className={`flex-1 text-xs cursor-text ${item.done ? 'line-through text-zinc-500' : 'text-zinc-200'}`}
                          >
                            {item.text}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingSubtaskId(item.id);
                              setEditingSubtaskText(item.text);
                            }}
                            className="opacity-0 group-hover:opacity-100 [@media(hover:none)]:opacity-100 text-zinc-500 hover:text-white"
                            title="Edit item"
                          >
                            <Pencil className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateChapter(activeDrawerData.sub.id, activeDrawerData.ch.id, {
                                checklist: activeDrawerData.ch.checklist.filter((x) => x.id !== item.id),
                              })
                            }
                            className="opacity-0 group-hover:opacity-100 [@media(hover:none)]:opacity-100 text-zinc-500 hover:text-rose-400"
                            title="Delete item"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const txt = newSubtaskText.trim();
                  if (!txt) return;
                  updateChapter(activeDrawerData.sub.id, activeDrawerData.ch.id, {
                    checklist: [...activeDrawerData.ch.checklist, { id: makeId('st'), text: txt, done: false }],
                  });
                  setNewSubtaskText('');
                }}
                className="flex gap-2"
              >
                <input
                  value={newSubtaskText}
                  onChange={(e) => setNewSubtaskText(e.target.value)}
                  placeholder="Add subtask (e.g. Solve exercises)..."
                  className="flex-1 px-3 py-1.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:outline-none"
                />
                <button type="submit" className="px-3 py-1.5 rounded-xl bg-white/[0.08] text-xs text-white hover:bg-white/[0.15]">
                  Add
                </button>
              </form>
            </div>

            {/* Notes */}
            <div className="space-y-1.5">
              <div className="text-xs text-zinc-400">Notes & key formulas</div>
              <textarea
                rows={4}
                value={activeDrawerData.ch.notes}
                onChange={(e) => updateChapter(activeDrawerData.sub.id, activeDrawerData.ch.id, { notes: e.target.value })}
                placeholder="Write key points, tricky proofs, or page references..."
                className="w-full px-3.5 py-2.5 rounded-2xl bg-black/40 border border-white/10 text-xs text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-white/30"
              />
            </div>

            {/* Footer actions */}
            <div className="pt-3 border-t border-white/[0.08] flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => duplicateChapter(activeDrawerData.sub.id, activeDrawerData.ch)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-xs text-zinc-300 transition"
              >
                <Copy className="w-3.5 h-3.5" /> Duplicate
              </button>
              <button
                type="button"
                onClick={() => deleteChapter(activeDrawerData.sub.id, activeDrawerData.ch.id)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-xs text-rose-300 transition"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete chapter
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* ---------------- Subject Add / Edit Modal ---------------- */}
      {subjectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm" onClick={() => setSubjectModal(null)}>
          <div
            className="w-full max-w-md rounded-[28px] bg-[#0d0d13] border border-white/[0.12] p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">
                {subjectModal.mode === 'add' ? 'Add Subject Board' : 'Edit Subject'}
              </h3>
              <button type="button" onClick={() => setSubjectModal(null)} className="p-2 rounded-full text-zinc-400 hover:text-white hover:bg-white/[0.06]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveSubject} className="space-y-3 text-xs">
              <div className="grid grid-cols-3 gap-2.5">
                <label className="col-span-2 block">
                  <span className="text-zinc-400 font-medium">Subject Code</span>
                  <input
                    autoFocus
                    required
                    value={subjectModal.code}
                    onChange={(e) => setSubjectModal({ ...subjectModal, code: e.target.value })}
                    placeholder="MATH101"
                    className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-sm text-white focus:outline-none focus:border-white/30"
                  />
                </label>
                <label className="block">
                  <span className="text-zinc-400 font-medium">Credits</span>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    value={subjectModal.credits}
                    onChange={(e) => setSubjectModal({ ...subjectModal, credits: e.target.value })}
                    placeholder="3"
                    className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-sm text-white focus:outline-none focus:border-white/30"
                  />
                </label>
              </div>
              <label className="block">
                <span className="text-zinc-400 font-medium">Course Title</span>
                <input
                  value={subjectModal.name}
                  onChange={(e) => setSubjectModal({ ...subjectModal, name: e.target.value })}
                  placeholder="Linear Algebra"
                  className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-sm text-white focus:outline-none focus:border-white/30"
                />
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <label className="block">
                  <span className="text-zinc-400 font-medium">Exam Date</span>
                  <input
                    type="date"
                    value={subjectModal.examDate}
                    onChange={(e) => setSubjectModal({ ...subjectModal, examDate: e.target.value })}
                    className="mt-1.5 w-full px-3 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white [color-scheme:dark] focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-zinc-400 font-medium">Professor (opt.)</span>
                  <input
                    value={subjectModal.professor}
                    onChange={(e) => setSubjectModal({ ...subjectModal, professor: e.target.value })}
                    placeholder="Dr. Smith"
                    className="mt-1.5 w-full px-3 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:outline-none"
                  />
                </label>
              </div>

              <div>
                <span className="text-zinc-400 font-medium block mb-2">Board Accent Color</span>
                <div className="flex flex-wrap gap-2">
                  {SUBJECT_COLORS.map((c) => (
                    <button
                      type="button"
                      key={c}
                      onClick={() => setSubjectModal({ ...subjectModal, color: c })}
                      className={`w-7 h-7 rounded-full transition ${
                        subjectModal.color === c ? 'ring-2 ring-white ring-offset-2 ring-offset-[#0d0d13]' : 'opacity-70 hover:opacity-100'
                      }`}
                      style={{ background: c }}
                    />
                  ))}
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setSubjectModal(null)} className="px-4 py-2 rounded-full text-zinc-400 hover:text-white">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!subjectModal.code.trim()}
                  className="px-5 py-2 rounded-full bg-white text-black font-semibold disabled:opacity-40 hover:bg-zinc-200 transition"
                >
                  {subjectModal.mode === 'add' ? 'Create Board' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ---------------- Bulk Paste Modal ---------------- */}
      {bulkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm" onClick={() => setBulkModal(null)}>
          <div
            className="w-full max-w-md rounded-[28px] bg-[#0d0d13] border border-white/[0.12] p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-white">Bulk add chapters</h3>
                <p className="text-xs text-zinc-500">Paste your syllabus into {bulkModal.code} (one chapter per line).</p>
              </div>
              <button type="button" onClick={() => setBulkModal(null)} className="p-2 rounded-full text-zinc-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleBulkAdd} className="space-y-3">
              <textarea
                autoFocus
                rows={7}
                value={bulkModal.text}
                onChange={(e) => setBulkModal({ ...bulkModal, text: e.target.value })}
                placeholder={`1. Introduction & Vectors\n2. Matrix Operations\n3. Eigenvalues & Eigenvectors\n4. Orthogonality`}
                className="w-full px-4 py-3 rounded-2xl bg-black/40 border border-white/10 text-xs text-white placeholder:text-zinc-600 focus:outline-none focus:border-white/30"
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setBulkModal(null)} className="px-4 py-2 rounded-full text-xs text-zinc-400 hover:text-white">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!bulkModal.text.trim()}
                  className="px-5 py-2 rounded-full bg-white text-black text-xs font-semibold disabled:opacity-40 hover:bg-zinc-200 transition"
                >
                  Add Chapters
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
