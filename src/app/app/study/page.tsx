'use client';

import React, { useState, useEffect } from 'react';
import {
  Plus,
  Trash2,
  Kanban,
  Table as TableIcon,
  Pencil,
  Check,
  X,
} from 'lucide-react';
import { PageCover } from '@/components/notion/PageCover';
import { NotionBlockEditor } from '@/components/notion/NotionBlockEditor';
import { Timetable } from '@/components/study/Timetable';
import { ChapterBoards } from '@/components/study/ChapterBoards';

interface RoutineRow {
  id: string;
  day: string;
  topic1: string;
  topic2: string;
  timeSlot: string;
  activity: string;
}

const DAYS_SHORT = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
const makeId = (prefix: string) => `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;

export default function StudyPage() {
  const [activeTab, setActiveTab] = useState<'schedule' | 'kanban'>('schedule');
  const [hydrated, setHydrated] = useState(false);
  const [routines, setRoutines] = useState<RoutineRow[]>([]);
  const [openAddSignal, setOpenAddSignal] = useState(0);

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

  useEffect(() => {
    try {
      const savedRoutines = localStorage.getItem('cadence_study_routines');
      if (savedRoutines) {
        const parsed = JSON.parse(savedRoutines);
        if (Array.isArray(parsed)) setRoutines(parsed);
      }
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    const onQuick = (e: Event) => {
      if ((e as CustomEvent).detail?.module === 'study') {
        setActiveTab('kanban');
        setOpenAddSignal((n) => n + 1);
      }
    };
    window.addEventListener('cadence:quick-create', onQuick);
    if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('quick') === '1') {
      setActiveTab('kanban');
      setOpenAddSignal((n) => n + 1);
    }
    return () => window.removeEventListener('cadence:quick-create', onQuick);
  }, []);

  const updateRoutines = (updater: (prev: RoutineRow[]) => RoutineRow[]) => {
    setRoutines((prev) => {
      const next = updater(prev);
      try {
        localStorage.setItem('cadence_study_routines', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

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
    updateRoutines((prev) => prev.map((r) => (r.id === editRoutineDraft.id ? editRoutineDraft : r)));
    setEditingRoutineId(null);
    setEditRoutineDraft(null);
  };

  return (
    <div className="w-full min-h-full p-4 sm:p-8 max-w-7xl mx-auto flex flex-col space-y-6">
      {/* Header */}
      <PageCover
        pageId="study"
        title="Study"
        subtitle="Timetable, chapter mastery boards, and spaced review."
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

          <div className="rounded-2xl bg-[#101014] border border-white/[0.08] overflow-hidden p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <h3 className="text-sm font-display-modern font-bold text-white">Evening routine</h3>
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
                    <option key={d} value={d} className="bg-zinc-900 text-white">{d}</option>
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
                                onChange={(e) => setEditRoutineDraft({ ...editRoutineDraft, day: e.target.value })}
                                className="w-full bg-black/60 border border-white/15 rounded-md px-1.5 py-1 text-xs text-amber-300 focus:outline-none"
                              >
                                {DAYS_SHORT.map((d) => (
                                  <option key={d} value={d} className="bg-zinc-900 text-white">{d}</option>
                                ))}
                              </select>
                            </td>
                            <td className="py-2 px-2">
                              <input
                                autoFocus
                                value={editRoutineDraft.topic1}
                                onChange={(e) => setEditRoutineDraft({ ...editRoutineDraft, topic1: e.target.value })}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') handleSaveEditedRoutine();
                                  if (e.key === 'Escape') { setEditingRoutineId(null); setEditRoutineDraft(null); }
                                }}
                                className="w-full bg-black/60 border border-white/15 rounded-md px-2 py-1 text-xs text-white focus:outline-none"
                              />
                            </td>
                            <td className="py-2 px-2">
                              <input
                                value={editRoutineDraft.timeSlot}
                                onChange={(e) => setEditRoutineDraft({ ...editRoutineDraft, timeSlot: e.target.value })}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') handleSaveEditedRoutine();
                                  if (e.key === 'Escape') { setEditingRoutineId(null); setEditRoutineDraft(null); }
                                }}
                                className="w-full bg-black/60 border border-white/15 rounded-md px-2 py-1 text-xs text-zinc-200 focus:outline-none"
                              />
                            </td>
                            <td className="py-2 px-2">
                              <input
                                value={editRoutineDraft.activity === '—' ? '' : editRoutineDraft.activity}
                                onChange={(e) => setEditRoutineDraft({ ...editRoutineDraft, activity: e.target.value || '—' })}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') handleSaveEditedRoutine();
                                  if (e.key === 'Escape') { setEditingRoutineId(null); setEditRoutineDraft(null); }
                                }}
                                placeholder="Activity"
                                className="w-full bg-black/60 border border-white/15 rounded-md px-2 py-1 text-xs text-emerald-300 text-center focus:outline-none"
                              />
                            </td>
                            <td className="py-2 px-2 text-right">
                              <div className="flex items-center justify-end gap-1">
                                <button onClick={handleSaveEditedRoutine} className="text-emerald-400 hover:text-emerald-300 p-1" title="Save">
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                                <button onClick={() => { setEditingRoutineId(null); setEditRoutineDraft(null); }} className="text-zinc-500 hover:text-white p-1" title="Cancel">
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
                                onClick={() => { setEditingRoutineId(row.id); setEditRoutineDraft({ ...row }); }}
                                className="text-zinc-500 hover:text-white p-1 transition"
                                title="Edit routine"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => updateRoutines((prev) => prev.filter((r) => r.id !== row.id))}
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

      {/* TAB 2: UPGRADED CHAPTER BOARDS */}
      {activeTab === 'kanban' && <ChapterBoards openAddSignal={openAddSignal} />}

      <NotionBlockEditor pageId="study" />
    </div>
  );
}
