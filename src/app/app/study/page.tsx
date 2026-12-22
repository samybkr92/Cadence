'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  Plus,
  Trash2,
  Kanban,
  Table as TableIcon,
  Pencil,
  Check,
  X,
  ArrowLeft,
  ArrowRight,
  GripVertical,
  Download,
} from 'lucide-react';
import { PageCover } from '@/components/notion/PageCover';
import { NotionBlockEditor } from '@/components/notion/NotionBlockEditor';
import { Timetable } from '@/components/study/Timetable';
import { readSchedule } from '@/lib/timetable';
import { daysUntil } from '@/lib/dates';

type ChapterStatus = 'not_started' | 'in_progress' | 'done';

interface ChapterItem {
  id: string;
  name: string;
  status: ChapterStatus;
}

interface SubjectCourse {
  id: string;
  code: string;
  name: string;
  examDate?: string;
  chapters: ChapterItem[];
}

interface RoutineRow {
  id: string;
  day: string;
  topic1: string;
  topic2: string;
  timeSlot: string;
  activity: string;
}

const DAYS_SHORT = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

const COLUMNS: {
  id: ChapterStatus;
  label: string;
  pillClass: string;
  dotClass: string;
  countClass: string;
  cardBorder: string;
  textClass: string;
}[] = [
  {
    id: 'not_started',
    label: 'Not started',
    pillClass: 'bg-zinc-800 text-zinc-300',
    dotClass: 'bg-zinc-400',
    countClass: 'text-zinc-500',
    cardBorder: 'border-white/10 hover:border-white/20',
    textClass: 'text-zinc-200',
  },
  {
    id: 'in_progress',
    label: 'In progress',
    pillClass: 'bg-blue-900/30 text-blue-300 border border-blue-500/20',
    dotClass: 'bg-blue-400',
    countClass: 'text-blue-400/80',
    cardBorder: 'border-blue-500/20 hover:border-blue-500/40',
    textClass: 'text-blue-100',
  },
  {
    id: 'done',
    label: 'Done',
    pillClass: 'bg-emerald-900/30 text-emerald-300 border border-emerald-500/20',
    dotClass: 'bg-emerald-400',
    countClass: 'text-emerald-400/80',
    cardBorder: 'border-emerald-500/20 hover:border-emerald-500/40',
    textClass: 'text-zinc-400 line-through',
  },
];

function makeId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function normalizeSubject(raw: any, idx: number): SubjectCourse {
  const code = String(raw?.code || 'SUB').trim().toUpperCase();
  const chapters: ChapterItem[] = Array.isArray(raw?.chapters)
    ? raw.chapters.map((ch: any, cIdx: number) => ({
        id: String(ch?.id || `ch_${idx}_${cIdx}_${Math.random().toString(36).slice(2, 6)}`),
        name: String(ch?.name || '').trim(),
        status:
          ch?.status === 'in_progress' || ch?.status === 'done'
            ? ch.status
            : 'not_started',
      })).filter((ch: ChapterItem) => ch.name.length > 0)
    : [];
  return {
    id: String(raw?.id || `sub_${code}_${idx}`),
    code,
    name: String(raw?.name || code).trim(),
    examDate: typeof raw?.examDate === 'string' ? raw.examDate : '',
    chapters,
  };
}

export default function StudyPage() {
  const [activeTab, setActiveTab] = useState<'schedule' | 'kanban'>('schedule');
  const [hydrated, setHydrated] = useState(false);

  const [subjects, setSubjects] = useState<SubjectCourse[]>([]);
  const [routines, setRoutines] = useState<RoutineRow[]>([]);
  const [timetableCodes, setTimetableCodes] = useState<string[]>([]);

  // Inline chapter add composer: key is `${subjectId}:${status}`
  const [addingChapterKey, setAddingChapterKey] = useState<string | null>(null);
  const [chapterDraft, setChapterDraft] = useState('');

  // Inline chapter edit
  const [editingChapter, setEditingChapter] = useState<{
    subjectId: string;
    chapterId: string;
    name: string;
  } | null>(null);

  // Drag & drop state
  const [dragState, setDragState] = useState<{
    subjectId: string;
    chapterId: string;
  } | null>(null);
  const [dropTarget, setDropTarget] = useState<string | null>(null);

  // Subject add/edit modal
  const [subjectModal, setSubjectModal] = useState<{
    mode: 'add' | 'edit';
    id?: string;
    code: string;
    name: string;
    examDate: string;
  } | null>(null);

  // Routine add/edit inline state
  const [addingRoutine, setAddingRoutine] = useState(false);
  const [routineDraft, setRoutineDraft] = useState<Omit<RoutineRow, 'id'>>({
    day: 'MON',
    topic1: '',
    topic2: '',
    timeSlot: '18:00—20:00',
    activity: '',
  });
  const [editingRoutineId, setEditingRoutineId] = useState<string | null>(null);
  const [editRoutineDraft, setEditRoutineDraft] = useState<RoutineRow | null>(null);

  // Hydrate safely after mount to prevent SSR mismatches
  useEffect(() => {
    try {
      const savedSubs = localStorage.getItem('cadence_study_subjects');
      if (savedSubs) {
        const parsed = JSON.parse(savedSubs);
        if (Array.isArray(parsed)) setSubjects(parsed.map(normalizeSubject));
      }
      const savedRoutines = localStorage.getItem('cadence_study_routines');
      if (savedRoutines) {
        const parsed = JSON.parse(savedRoutines);
        if (Array.isArray(parsed)) setRoutines(parsed);
      }
    } catch {}
    const loadTt = () => {
      try {
        const sched = readSchedule();
        const codes = new Set<string>();
        Object.values(sched).forEach((d) =>
          Object.values(d || {}).forEach((c) => c?.code && codes.add(c.code.trim()))
        );
        setTimetableCodes(Array.from(codes));
      } catch {}
    };
    loadTt();
    window.addEventListener('cadence:timetable-change', loadTt);
    setHydrated(true);
    return () => window.removeEventListener('cadence:timetable-change', loadTt);
  }, []);

  // Listen to Command Palette quick create & query param
  useEffect(() => {
    const onQuick = (e: Event) => {
      if ((e as CustomEvent).detail?.module === 'study') {
        setActiveTab('kanban');
        setSubjectModal({ mode: 'add', code: '', name: '', examDate: '' });
      }
    };
    window.addEventListener('cadence:quick-create', onQuick);
    if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('quick') === '1') {
      setActiveTab('kanban');
      setSubjectModal({ mode: 'add', code: '', name: '', examDate: '' });
    }
    return () => window.removeEventListener('cadence:quick-create', onQuick);
  }, []);

  // Close subject modal on Escape
  useEffect(() => {
    if (!subjectModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSubjectModal(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [subjectModal]);

  // Persist using functional updaters so rapid actions never read stale state
  const updateSubjects = (updater: (prev: SubjectCourse[]) => SubjectCourse[]) => {
    setSubjects((prev) => {
      const next = updater(prev);
      try {
        localStorage.setItem('cadence_study_subjects', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const updateRoutines = (updater: (prev: RoutineRow[]) => RoutineRow[]) => {
    setRoutines((prev) => {
      const next = updater(prev);
      try {
        localStorage.setItem('cadence_study_routines', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  /* -------------------- Subjects -------------------- */
  const handleSaveSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectModal) return;
    const code = subjectModal.code.trim().toUpperCase();
    if (!code) return;
    const name = subjectModal.name.trim() || code;
    const examDate = subjectModal.examDate.trim();

    if (subjectModal.mode === 'add') {
      const newSub: SubjectCourse = {
        id: makeId('sub'),
        code,
        name,
        examDate,
        chapters: [],
      };
      updateSubjects((prev) => [...prev, newSub]);
    } else if (subjectModal.id) {
      updateSubjects((prev) =>
        prev.map((s) => (s.id === subjectModal.id ? { ...s, code, name, examDate } : s))
      );
    }
    setSubjectModal(null);
  };

  const handleDeleteSubject = (subId: string) => {
    updateSubjects((prev) => prev.filter((s) => s.id !== subId));
  };

  const unimportedTimetableSubjects = useMemo(() => {
    const existing = new Set(subjects.map((s) => s.code.toUpperCase()));
    return timetableCodes.filter((c) => !existing.has(c.toUpperCase()));
  }, [subjects, timetableCodes]);

  const handleImportFromTimetable = () => {
    if (!unimportedTimetableSubjects.length) return;
    updateSubjects((prev) => [
      ...prev,
      ...unimportedTimetableSubjects.map((c) => ({
        id: makeId('sub'),
        code: c.toUpperCase(),
        name: c,
        examDate: '',
        chapters: [],
      })),
    ]);
  };

  /* -------------------- Chapters -------------------- */
  const createChapterNow = (subId: string, name: string, status: ChapterStatus) => {
    const clean = name.trim();
    if (!clean) return;
    const chapter: ChapterItem = { id: makeId('ch'), name: clean, status };
    updateSubjects((prev) =>
      prev.map((sub) =>
        sub.id === subId ? { ...sub, chapters: [...sub.chapters, chapter] } : sub
      )
    );
  };

  const submitChapterDraft = (subId: string, status: ChapterStatus) => {
    const clean = chapterDraft.trim();
    if (!clean) return;
    createChapterNow(subId, clean, status);
    // Keep input open and clear it so users can rapidly add multiple chapters in a row
    setChapterDraft('');
  };

  const moveChapter = (subId: string, chapId: string, newStatus: ChapterStatus) => {
    updateSubjects((prev) =>
      prev.map((sub) =>
        sub.id === subId
          ? {
              ...sub,
              chapters: sub.chapters.map((ch) =>
                ch.id === chapId ? { ...ch, status: newStatus } : ch
              ),
            }
          : sub
      )
    );
  };

  const saveEditedChapter = () => {
    if (!editingChapter) return;
    const clean = editingChapter.name.trim();
    if (clean) {
      updateSubjects((prev) =>
        prev.map((sub) =>
          sub.id === editingChapter.subjectId
            ? {
                ...sub,
                chapters: sub.chapters.map((ch) =>
                  ch.id === editingChapter.chapterId ? { ...ch, name: clean } : ch
                ),
              }
            : sub
        )
      );
    }
    setEditingChapter(null);
  };

  const deleteChapter = (subId: string, chapId: string) => {
    updateSubjects((prev) =>
      prev.map((sub) =>
        sub.id === subId
          ? { ...sub, chapters: sub.chapters.filter((ch) => ch.id !== chapId) }
          : sub
      )
    );
  };

  /* -------------------- Evening Routines -------------------- */
  const handleAddRoutine = (e: React.FormEvent) => {
    e.preventDefault();
    const newRow: RoutineRow = {
      id: makeId('rt'),
      day: (routineDraft.day || 'MON').toUpperCase(),
      topic1: routineDraft.topic1.trim(),
      topic2: '',
      timeSlot: routineDraft.timeSlot.trim() || '18:00—20:00',
      activity: routineDraft.activity.trim() || '—',
    };
    updateRoutines((prev) => [...prev, newRow]);
    setRoutineDraft({ day: 'MON', topic1: '', topic2: '', timeSlot: '18:00—20:00', activity: '' });
    setAddingRoutine(false);
  };

  const handleSaveEditedRoutine = () => {
    if (!editRoutineDraft) return;
    updateRoutines((prev) =>
      prev.map((r) => (r.id === editRoutineDraft.id ? editRoutineDraft : r))
    );
    setEditingRoutineId(null);
    setEditRoutineDraft(null);
  };

  const handleDeleteRoutine = (id: string) => {
    updateRoutines((prev) => prev.filter((r) => r.id !== id));
  };

  const totalChapters = subjects.reduce((n, s) => n + s.chapters.length, 0);
  const doneChapters = subjects.reduce(
    (n, s) => n + s.chapters.filter((c) => c.status === 'done').length,
    0
  );

  return (
    <div className="w-full min-h-full p-4 sm:p-8 max-w-7xl mx-auto flex flex-col space-y-6">
      {/* Notion Cover Header */}
      <PageCover
        pageId="study"
        title="Study"
        subtitle="Timetable and subject progress."
        coverGradient="from-[#1c2333] via-[#141a29] to-[#0c101c]"
      >
        <div className="flex items-center gap-1 bg-white/[0.04] p-1 rounded-xl border border-white/[0.08]">
          <button
            onClick={() => setActiveTab('schedule')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition ${
              activeTab === 'schedule'
                ? 'bg-white text-black font-semibold shadow-sm'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <TableIcon className="w-3.5 h-3.5" />
            <span>Timetable</span>
          </button>
          <button
            onClick={() => setActiveTab('kanban')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition ${
              activeTab === 'kanban'
                ? 'bg-white text-black font-semibold shadow-sm'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Kanban className="w-3.5 h-3.5" />
            <span>Chapter Boards</span>
          </button>
        </div>
      </PageCover>

      {/* TAB 1: WEEKLY TIMETABLE */}
      {activeTab === 'schedule' && (
        <div className="space-y-6">
          <Timetable />

          {/* Evening Routine / Post-Class Focus */}
          <div className="rounded-2xl bg-[#101014] border border-white/[0.08] shadow-xl overflow-hidden p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <h3 className="text-sm font-display-modern font-bold text-white flex items-center gap-2">
                <span>Evening routine</span>
              </h3>
              <button
                onClick={() => setAddingRoutine((v) => !v)}
                className="px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-xs font-mono text-zinc-200 flex items-center gap-1.5 transition"
              >
                {addingRoutine ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                <span>{addingRoutine ? 'Cancel' : 'Add Routine'}</span>
              </button>
            </div>

            {addingRoutine && (
              <form
                onSubmit={handleAddRoutine}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-3 rounded-xl bg-white/[0.03] border border-white/[0.08]"
              >
                <select
                  value={routineDraft.day}
                  onChange={(e) => setRoutineDraft((p) => ({ ...p, day: e.target.value }))}
                  className="sm:col-span-2 bg-black/50 border border-white/10 rounded-lg px-2.5 py-2 text-xs font-mono text-amber-300 focus:outline-none"
                >
                  {DAYS_SHORT.map((d) => (
                    <option key={d} value={d} className="bg-zinc-900 text-white">
                      {d}
                    </option>
                  ))}
                </select>
                <input
                  autoFocus
                  value={routineDraft.topic1}
                  onChange={(e) => setRoutineDraft((p) => ({ ...p, topic1: e.target.value }))}
                  placeholder="Study / revision topic"
                  className="sm:col-span-4 bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-white/30"
                />
                <input
                  value={routineDraft.timeSlot}
                  onChange={(e) => setRoutineDraft((p) => ({ ...p, timeSlot: e.target.value }))}
                  placeholder="18:00—20:00"
                  className="sm:col-span-2 bg-black/50 border border-white/10 rounded-lg px-2.5 py-2 text-xs font-mono text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:border-white/30"
                />
                <input
                  value={routineDraft.activity}
                  onChange={(e) => setRoutineDraft((p) => ({ ...p, activity: e.target.value }))}
                  placeholder="Activity (Gym, Rest...)"
                  className="sm:col-span-2 bg-black/50 border border-white/10 rounded-lg px-2.5 py-2 text-xs text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:border-white/30"
                />
                <button
                  type="submit"
                  className="sm:col-span-2 px-3 py-2 rounded-lg bg-white text-black font-semibold text-xs font-mono hover:bg-zinc-200 transition"
                >
                  Save
                </button>
              </form>
            )}

            {!hydrated || routines.length === 0 ? (
              <div className="py-8 text-center text-zinc-500 font-mono text-xs border border-dashed border-white/5 rounded-xl">
                No evening routines planned yet. Click &ldquo;+ Add Routine&rdquo; to plan your post-class focus.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs font-mono">
                  <thead>
                    <tr className="border-b border-white/[0.08] text-zinc-400">
                      <th className="py-2 px-4 w-24">Day</th>
                      <th className="py-2 px-4">Study / Revision Topic</th>
                      <th className="py-2 px-4 w-36">Time Slot</th>
                      <th className="py-2 px-4 w-32 text-center">Activity</th>
                      <th className="py-2 px-2 w-16"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.04]">
                    {routines.map((row) => {
                      const isEditing = editingRoutineId === row.id && editRoutineDraft;
                      if (isEditing) {
                        return (
                          <tr key={row.id} className="bg-white/[0.03]">
                            <td className="py-2 px-2">
                              <select
                                value={editRoutineDraft.day}
                                onChange={(e) =>
                                  setEditRoutineDraft({ ...editRoutineDraft, day: e.target.value })
                                }
                                className="w-full bg-black/60 border border-white/15 rounded-md px-1.5 py-1 text-xs text-amber-300 focus:outline-none"
                              >
                                {DAYS_SHORT.map((d) => (
                                  <option key={d} value={d} className="bg-zinc-900 text-white">
                                    {d}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="py-2 px-2">
                              <input
                                autoFocus
                                value={editRoutineDraft.topic1}
                                onChange={(e) =>
                                  setEditRoutineDraft({ ...editRoutineDraft, topic1: e.target.value })
                                }
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') handleSaveEditedRoutine();
                                  if (e.key === 'Escape') {
                                    setEditingRoutineId(null);
                                    setEditRoutineDraft(null);
                                  }
                                }}
                                className="w-full bg-black/60 border border-white/15 rounded-md px-2 py-1 text-xs text-white focus:outline-none"
                              />
                            </td>
                            <td className="py-2 px-2">
                              <input
                                value={editRoutineDraft.timeSlot}
                                onChange={(e) =>
                                  setEditRoutineDraft({ ...editRoutineDraft, timeSlot: e.target.value })
                                }
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') handleSaveEditedRoutine();
                                  if (e.key === 'Escape') {
                                    setEditingRoutineId(null);
                                    setEditRoutineDraft(null);
                                  }
                                }}
                                className="w-full bg-black/60 border border-white/15 rounded-md px-2 py-1 text-xs text-zinc-200 focus:outline-none"
                              />
                            </td>
                            <td className="py-2 px-2">
                              <input
                                value={editRoutineDraft.activity === '—' ? '' : editRoutineDraft.activity}
                                onChange={(e) =>
                                  setEditRoutineDraft({
                                    ...editRoutineDraft,
                                    activity: e.target.value || '—',
                                  })
                                }
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') handleSaveEditedRoutine();
                                  if (e.key === 'Escape') {
                                    setEditingRoutineId(null);
                                    setEditRoutineDraft(null);
                                  }
                                }}
                                placeholder="Activity"
                                className="w-full bg-black/60 border border-white/15 rounded-md px-2 py-1 text-xs text-emerald-300 text-center focus:outline-none"
                              />
                            </td>
                            <td className="py-2 px-2 text-right">
                              <div className="flex items-center justify-end gap-1">
                                <button
                                  onClick={handleSaveEditedRoutine}
                                  className="text-emerald-400 hover:text-emerald-300 p-1"
                                  title="Save"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => {
                                    setEditingRoutineId(null);
                                    setEditRoutineDraft(null);
                                  }}
                                  className="text-zinc-500 hover:text-white p-1"
                                  title="Cancel"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      }

                      return (
                        <tr key={row.id} className="hover:bg-white/[0.01] group">
                          <td className="py-3 px-4 font-bold text-amber-400">{row.day}</td>
                          <td className="py-3 px-4 text-zinc-200">{row.topic1 || '—'}</td>
                          <td className="py-3 px-4 text-zinc-400">{row.timeSlot}</td>
                          <td className="py-3 px-4 text-center">
                            {row.activity && row.activity !== '—' ? (
                              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold">
                                {row.activity}
                              </span>
                            ) : (
                              <span className="text-zinc-600">—</span>
                            )}
                          </td>
                          <td className="py-3 px-2 text-right">
                            <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 [@media(hover:none)]:opacity-100 transition">
                              <button
                                onClick={() => {
                                  setEditingRoutineId(row.id);
                                  setEditRoutineDraft({ ...row });
                                }}
                                className="text-zinc-500 hover:text-white p-1 transition"
                                title="Edit routine"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteRoutine(row.id)}
                                className="text-zinc-500 hover:text-rose-400 p-1 transition"
                                title="Delete routine"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: SUBJECTS CHAPTER KANBAN */}
      {activeTab === 'kanban' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-mono text-zinc-400">
              {subjects.length} Subject{subjects.length === 1 ? '' : 's'} Tracked
              {totalChapters > 0 && (
                <span className="text-zinc-500"> · {doneChapters}/{totalChapters} chapters done</span>
              )}
            </h3>
            <div className="flex items-center gap-2">
              {unimportedTimetableSubjects.length > 0 && (
                <button
                  onClick={handleImportFromTimetable}
                  className="px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] text-zinc-200 font-medium text-xs font-mono flex items-center gap-1.5 transition"
                  title={`Import ${unimportedTimetableSubjects.join(', ')} from your timetable`}
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Import from Timetable ({unimportedTimetableSubjects.length})</span>
                </button>
              )}
              <button
                onClick={() => setSubjectModal({ mode: 'add', code: '', name: '', examDate: '' })}
                className="px-3.5 py-2 rounded-xl bg-white text-black font-semibold text-xs font-mono flex items-center gap-1.5 shadow-md hover:bg-zinc-200 transition"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Subject</span>
              </button>
            </div>
          </div>

          {!hydrated ? (
            <div className="h-48 rounded-2xl bg-white/[0.02] border border-white/[0.06] animate-pulse" />
          ) : subjects.length === 0 ? (
            <div className="py-16 text-center text-zinc-500 font-mono text-xs border border-dashed border-white/10 rounded-2xl bg-white/[0.01] space-y-3">
              <div>
                No subjects created yet. Click &ldquo;+ Add Subject&rdquo; above to create chapter Kanban boards for your courses.
              </div>
              {unimportedTimetableSubjects.length > 0 && (
                <button
                  onClick={handleImportFromTimetable}
                  className="px-3.5 py-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-white text-xs font-mono inline-flex items-center gap-1.5 transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Import {unimportedTimetableSubjects.length} subject{unimportedTimetableSubjects.length === 1 ? '' : 's'} from Timetable</span>
                </button>
              )}
            </div>
          ) : (
            subjects.map((sub) => {
              const total = sub.chapters.length;
              const doneCount = sub.chapters.filter((c) => c.status === 'done').length;
              const pct = total ? Math.round((doneCount / total) * 100) : 0;
              const examDays = sub.examDate ? daysUntil(sub.examDate) : null;

              return (
                <div
                  key={sub.id}
                  className="rounded-2xl bg-[#111116] border border-white/[0.08] shadow-2xl p-6 space-y-4"
                >
                  {/* Subject Header */}
                  <div className="flex flex-col gap-3 pb-3 border-b border-white/[0.08]">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h3 className="text-xl font-display-modern font-bold text-white tracking-wide">
                            {sub.code}
                          </h3>
                          {examDays !== null && (
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-mono border ${
                                examDays < 0
                                  ? 'bg-zinc-800/70 text-zinc-500 border-white/5'
                                  : examDays <= 7
                                  ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                                  : examDays <= 21
                                  ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                                  : 'bg-white/[0.05] text-zinc-300 border-white/10'
                              }`}
                            >
                              {examDays < 0
                                ? `Exam passed`
                                : examDays === 0
                                ? `Exam today`
                                : `Exam in ${examDays}d`}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-zinc-400 font-mono mt-0.5">{sub.name}</p>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        <span className="text-xs font-mono text-zinc-400 tabular-nums">
                          {doneCount} / {total} Done{total > 0 ? ` (${pct}%)` : ''}
                        </span>
                        <button
                          onClick={() =>
                            setSubjectModal({
                              mode: 'edit',
                              id: sub.id,
                              code: sub.code,
                              name: sub.name,
                              examDate: sub.examDate || '',
                            })
                          }
                          className="text-zinc-600 hover:text-white transition p-1"
                          title="Edit Subject"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteSubject(sub.id)}
                          className="text-zinc-600 hover:text-rose-400 transition p-1"
                          title="Delete Subject"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {total > 0 && (
                      <div className="w-full h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-emerald-400 transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    )}
                  </div>

                  {/* Notion 3-Column Kanban Board */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {COLUMNS.map((col, colIdx) => {
                      const colChapters = sub.chapters.filter((c) => c.status === col.id);
                      const composerKey = `${sub.id}:${col.id}`;
                      const isAddingHere = addingChapterKey === composerKey;
                      const isDropHere =
                        dropTarget === composerKey && dragState?.subjectId === sub.id;
                      const prevCol = colIdx > 0 ? COLUMNS[colIdx - 1].id : null;
                      const nextCol = colIdx < COLUMNS.length - 1 ? COLUMNS[colIdx + 1].id : null;

                      return (
                        <div
                          key={col.id}
                          onDragOver={(e) => {
                            if (dragState?.subjectId === sub.id) {
                              e.preventDefault();
                              if (dropTarget !== composerKey) setDropTarget(composerKey);
                            }
                          }}
                          onDragLeave={() => {
                            if (dropTarget === composerKey) setDropTarget(null);
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            if (dragState && dragState.subjectId === sub.id) {
                              moveChapter(sub.id, dragState.chapterId, col.id);
                            }
                            setDragState(null);
                            setDropTarget(null);
                          }}
                          className={`rounded-xl bg-white/[0.02] border p-3 space-y-3 min-h-[160px] flex flex-col justify-between transition ${
                            isDropHere
                              ? 'border-white/40 bg-white/[0.05]'
                              : 'border-white/[0.06]'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/5">
                              <span
                                className={`px-2 py-0.5 rounded-full text-xs font-mono flex items-center gap-1.5 ${col.pillClass}`}
                              >
                                <span className={`w-1.5 h-1.5 rounded-full ${col.dotClass}`} />
                                <span>{col.label}</span>
                                <span className={`${col.countClass} ml-1 tabular-nums`}>
                                  {colChapters.length}
                                </span>
                              </span>
                            </div>

                            <div className="space-y-2">
                              {colChapters.map((ch) => {
                                const isEditingThis =
                                  editingChapter?.subjectId === sub.id &&
                                  editingChapter?.chapterId === ch.id;

                                return (
                                  <div
                                    key={ch.id}
                                    draggable={!isEditingThis}
                                    onDragStart={() =>
                                      setDragState({ subjectId: sub.id, chapterId: ch.id })
                                    }
                                    onDragEnd={() => {
                                      setDragState(null);
                                      setDropTarget(null);
                                    }}
                                    className={`p-3 rounded-xl bg-[#18181f] border transition group flex items-center justify-between gap-2 shadow-sm ${
                                      col.cardBorder
                                    } ${
                                      dragState?.chapterId === ch.id ? 'opacity-50' : ''
                                    }`}
                                  >
                                    {isEditingThis ? (
                                      <form
                                        onSubmit={(e) => {
                                          e.preventDefault();
                                          saveEditedChapter();
                                        }}
                                        className="flex-1 flex items-center gap-1.5"
                                      >
                                        <input
                                          autoFocus
                                          value={editingChapter.name}
                                          onChange={(e) =>
                                            setEditingChapter({
                                              ...editingChapter,
                                              name: e.target.value,
                                            })
                                          }
                                          onKeyDown={(e) => {
                                            if (e.key === 'Escape') setEditingChapter(null);
                                          }}
                                          onBlur={saveEditedChapter}
                                          className="flex-1 min-w-0 bg-black/50 border border-white/20 rounded-lg px-2 py-1 text-xs text-white focus:outline-none"
                                        />
                                      </form>
                                    ) : (
                                      <>
                                        <div className="flex items-center gap-1.5 min-w-0 flex-1">
                                          <GripVertical className="w-3 h-3 text-zinc-600 shrink-0 opacity-0 group-hover:opacity-100 cursor-grab hidden sm:block" />
                                          <span
                                            onDoubleClick={() =>
                                              setEditingChapter({
                                                subjectId: sub.id,
                                                chapterId: ch.id,
                                                name: ch.name,
                                              })
                                            }
                                            title="Double-click to edit"
                                            className={`text-xs break-words ${col.textClass}`}
                                          >
                                            {ch.name}
                                          </span>
                                        </div>
                                        <div className="flex items-center gap-0.5 shrink-0 opacity-0 group-hover:opacity-100 [@media(hover:none)]:opacity-100 transition">
                                          {prevCol && (
                                            <button
                                              type="button"
                                              onClick={() => moveChapter(sub.id, ch.id, prevCol)}
                                              title={`Move back to ${
                                                COLUMNS.find((x) => x.id === prevCol)?.label
                                              }`}
                                              className="text-zinc-500 hover:text-zinc-200 p-1 rounded"
                                            >
                                              <ArrowLeft className="w-3 h-3" />
                                            </button>
                                          )}
                                          {nextCol && (
                                            <button
                                              type="button"
                                              onClick={() => moveChapter(sub.id, ch.id, nextCol)}
                                              title={
                                                nextCol === 'done'
                                                  ? 'Mark as Done'
                                                  : 'Move to In progress'
                                              }
                                              className={`text-zinc-500 p-1 rounded ${
                                                nextCol === 'done'
                                                  ? 'hover:text-emerald-400'
                                                  : 'hover:text-blue-400'
                                              }`}
                                            >
                                              {nextCol === 'done' ? (
                                                <Check className="w-3 h-3" />
                                              ) : (
                                                <ArrowRight className="w-3 h-3" />
                                              )}
                                            </button>
                                          )}
                                          <button
                                            type="button"
                                            onClick={() =>
                                              setEditingChapter({
                                                subjectId: sub.id,
                                                chapterId: ch.id,
                                                name: ch.name,
                                              })
                                            }
                                            title="Edit chapter"
                                            className="text-zinc-500 hover:text-white p-1 rounded"
                                          >
                                            <Pencil className="w-3 h-3" />
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => deleteChapter(sub.id, ch.id)}
                                            title="Delete chapter"
                                            className="text-zinc-500 hover:text-rose-400 p-1 rounded"
                                          >
                                            <Trash2 className="w-3 h-3" />
                                          </button>
                                        </div>
                                      </>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          {isAddingHere ? (
                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                submitChapterDraft(sub.id, col.id);
                              }}
                              className="space-y-1.5"
                            >
                              <input
                                autoFocus
                                value={chapterDraft}
                                onChange={(e) => setChapterDraft(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Escape') {
                                    setAddingChapterKey(null);
                                    setChapterDraft('');
                                  }
                                }}
                                placeholder="Chapter name (Enter to add)"
                                className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/20 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-white/40"
                              />
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setAddingChapterKey(null);
                                    setChapterDraft('');
                                  }}
                                  className="px-2.5 py-1 rounded-lg text-[11px] font-mono text-zinc-400 hover:text-white transition"
                                >
                                  Done
                                </button>
                                <button
                                  type="submit"
                                  disabled={!chapterDraft.trim()}
                                  className="px-3 py-1 rounded-lg bg-white text-black text-[11px] font-semibold font-mono disabled:opacity-40 transition"
                                >
                                  Add
                                </button>
                              </div>
                            </form>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setAddingChapterKey(composerKey);
                                setChapterDraft('');
                              }}
                              className="w-full py-1.5 rounded-lg border border-dashed border-white/10 hover:border-white/20 text-xs font-mono text-zinc-500 hover:text-zinc-300 transition"
                            >
                              + New Chapter
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Add / Edit Subject Modal */}
      {subjectModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          onClick={() => setSubjectModal(null)}
        >
          <div
            className="w-full max-w-md rounded-[28px] bg-[#0c0c0f] border border-white/[0.12] p-6 space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="text-lg font-semibold text-white">
                {subjectModal.mode === 'add' ? 'Add Subject' : 'Edit Subject'}
              </div>
              <button
                onClick={() => setSubjectModal(null)}
                aria-label="Close"
                className="p-2 rounded-full text-zinc-400 hover:text-white hover:bg-white/[0.06]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveSubject} className="space-y-3">
              <label className="block text-xs font-medium text-zinc-400">
                Subject Code / Identifier
                <input
                  autoFocus
                  required
                  value={subjectModal.code}
                  onChange={(e) => setSubjectModal({ ...subjectModal, code: e.target.value })}
                  placeholder="e.g. MATH101"
                  className="mt-1.5 w-full px-4 py-3 rounded-2xl bg-black/40 border border-white/[0.08] text-sm text-white focus:outline-none focus:border-white/30"
                />
              </label>
              <label className="block text-xs font-medium text-zinc-400">
                Course Title
                <input
                  value={subjectModal.name}
                  onChange={(e) => setSubjectModal({ ...subjectModal, name: e.target.value })}
                  placeholder="e.g. Linear Algebra"
                  className="mt-1.5 w-full px-4 py-3 rounded-2xl bg-black/40 border border-white/[0.08] text-sm text-white focus:outline-none focus:border-white/30"
                />
              </label>
              <label className="block text-xs font-medium text-zinc-400">
                Exam Date (optional)
                <input
                  type="date"
                  value={subjectModal.examDate}
                  onChange={(e) => setSubjectModal({ ...subjectModal, examDate: e.target.value })}
                  className="mt-1.5 w-full px-4 py-3 rounded-2xl bg-black/40 border border-white/[0.08] text-sm text-white [color-scheme:dark] focus:outline-none focus:border-white/30"
                />
              </label>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSubjectModal(null)}
                  className="px-4 py-2.5 rounded-full text-sm text-zinc-400 hover:text-white transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!subjectModal.code.trim()}
                  className="px-5 py-2.5 rounded-full bg-white text-black text-sm font-semibold disabled:opacity-40 hover:bg-zinc-200 transition"
                >
                  {subjectModal.mode === 'add' ? 'Create Board' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Notion Block Customizer Section */}
      <NotionBlockEditor pageId="study" />
    </div>
  );
}
