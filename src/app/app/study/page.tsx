'use client';

import React, { useState, useEffect } from 'react';
import {
  GraduationCap,
  Plus,
  Trash2,
  Calendar,
  Kanban,
  Table as TableIcon,
  CheckCircle2,
  Circle,
  Clock,
  Sparkles,
  Edit2,
} from 'lucide-react';
import { PageCover } from '@/components/notion/PageCover';
import { NotionBlockEditor } from '@/components/notion/NotionBlockEditor';

const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] as const;
const TIME_SLOTS = [
  '08:30—10:00',
  '10:15—11:45',
  '12:00—13:30',
  '14:00—15:30',
  '15:45—17:15',
] as const;

interface TimetableCell {
  code: string;
  color: string;
}

interface ChapterItem {
  id: string;
  name: string;
  status: 'not_started' | 'in_progress' | 'done';
}

interface SubjectCourse {
  code: string;
  name: string;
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

export default function StudyPage() {
  const [activeTab, setActiveTab] = useState<'schedule' | 'kanban'>('schedule');

  // Timetable state
  const [schedule, setSchedule] = useState<Record<string, Record<string, TimetableCell>>>(() => {
    if (typeof window === 'undefined') return {};
    try {
      const saved = localStorage.getItem('cadence_study_schedule');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return {};
  });

  // Subjects & Chapters Kanban state
  const [subjects, setSubjects] = useState<SubjectCourse[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = localStorage.getItem('cadence_study_subjects');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return [];
  });

  // Evening Routine Table state
  const [routines, setRoutines] = useState<RoutineRow[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = localStorage.getItem('cadence_study_routines');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return [];
  });

  // Inputs
  const [newChapterInputs, setNewChapterInputs] = useState<Record<string, string>>({});
  const [editingCell, setEditingCell] = useState<{ day: string; slot: string } | null>(null);
  const [cellText, setCellText] = useState<string>('');

  const saveSchedule = (updated: Record<string, Record<string, TimetableCell>>) => {
    setSchedule(updated);
    try {
      localStorage.setItem('cadence_study_schedule', JSON.stringify(updated));
    } catch (e) {}
  };

  const saveSubjects = (updated: SubjectCourse[]) => {
    setSubjects(updated);
    try {
      localStorage.setItem('cadence_study_subjects', JSON.stringify(updated));
    } catch (e) {}
  };

  const saveRoutines = (updated: RoutineRow[]) => {
    setRoutines(updated);
    try {
      localStorage.setItem('cadence_study_routines', JSON.stringify(updated));
    } catch (e) {}
  };

  const handleCellClick = (day: string, slot: string) => {
    const current = schedule[day]?.[slot]?.code || '';
    setEditingCell({ day, slot });
    setCellText(current);
  };

  const handleSaveCell = () => {
    if (!editingCell) return;
    const { day, slot } = editingCell;
    const trimmed = cellText.trim();
    const updated = { ...schedule };
    if (!updated[day]) updated[day] = {};

    if (trimmed) {
      updated[day][slot] = {
        code: trimmed,
        color: 'bg-blue-600/30 text-blue-200 border-blue-500/40',
      };
    } else {
      delete updated[day][slot];
    }

    saveSchedule(updated);
    setEditingCell(null);
  };

  const handleAddSubject = () => {
    const code = prompt('Subject Identifier / Code:');
    if (!code?.trim()) return;
    const name = prompt('Subject Title / Course Name:') || code.trim();

    const newSub: SubjectCourse = {
      code: code.trim().toUpperCase(),
      name: name.trim(),
      chapters: [],
    };
    saveSubjects([...subjects, newSub]);
  };

  const handleDeleteSubject = (subCode: string) => {
    saveSubjects(subjects.filter((s) => s.code !== subCode));
  };

  const addChapter = (subCode: string, status: 'not_started' | 'in_progress' | 'done') => {
    const text = (newChapterInputs[subCode] || '').trim();
    if (!text) return;

    const updated = subjects.map((sub) => {
      if (sub.code === subCode) {
        return {
          ...sub,
          chapters: [...sub.chapters, { id: `ch_${Date.now()}`, name: text, status }],
        };
      }
      return sub;
    });

    saveSubjects(updated);
    setNewChapterInputs((prev) => ({ ...prev, [subCode]: '' }));
  };

  const moveChapter = (
    subCode: string,
    chapId: string,
    newStatus: 'not_started' | 'in_progress' | 'done'
  ) => {
    const updated = subjects.map((sub) => {
      if (sub.code === subCode) {
        return {
          ...sub,
          chapters: sub.chapters.map((ch) =>
            ch.id === chapId ? { ...ch, status: newStatus } : ch
          ),
        };
      }
      return sub;
    });
    saveSubjects(updated);
  };

  const deleteChapter = (subCode: string, chapId: string) => {
    const updated = subjects.map((sub) => {
      if (sub.code === subCode) {
        return {
          ...sub,
          chapters: sub.chapters.filter((ch) => ch.id !== chapId),
        };
      }
      return sub;
    });
    saveSubjects(updated);
  };

  const handleAddRoutine = () => {
    const day = prompt('Day of week (MON, TUE, WED...):') || 'MON';
    const topic1 = prompt('Primary Study Topic:') || '';
    const timeSlot = prompt('Time Slot (18:00—20:00):') || '18:00—20:00';
    const activity = prompt('Activity / Workout / Rest:') || '—';

    const newRow: RoutineRow = {
      id: `rt_${Date.now()}`,
      day: day.toUpperCase(),
      topic1,
      topic2: '',
      timeSlot,
      activity,
    };
    saveRoutines([...routines, newRow]);
  };

  const handleDeleteRoutine = (id: string) => {
    saveRoutines(routines.filter((r) => r.id !== id));
  };

  return (
    <div className="w-full min-h-full p-4 sm:p-8 max-w-7xl mx-auto flex flex-col space-y-6">
      {/* Notion Cover Header */}
      <PageCover
        pageId="study"
        title="Schedule & Study Tracker"
        subtitle="Weekly Academic Timetable & Subject Chapter Kanban"
        icon="🎓"
        coverGradient="from-[#1c2333] via-[#141a29] to-[#0c101c]"
        quote="“First solve the problem, then write the code.”"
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
          {/* Main Timetable Matrix */}
          <div className="rounded-2xl bg-[#101014] border border-white/[0.08] shadow-2xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-white/[0.08] bg-white/[0.02] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-base">🏛️</span>
                <h3 className="text-sm font-display-modern font-bold text-white tracking-wide">
                  Weekly Schedule
                </h3>
              </div>
              <span className="text-xs font-mono text-zinc-500">
                Click any slot to add or edit classes
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs font-mono">
                <thead>
                  <tr className="border-b border-white/[0.08] bg-white/[0.01] text-zinc-400">
                    <th className="py-3 px-4 w-32 font-bold text-zinc-500">Day / Time</th>
                    {TIME_SLOTS.map((slot) => (
                      <th key={slot} className="py-3 px-3 font-semibold text-center text-zinc-300">
                        {slot}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/[0.04]">
                  {DAYS_OF_WEEK.map((day) => {
                    const rowSlots = schedule[day] || {};
                    return (
                      <tr key={day} className="hover:bg-white/[0.01] transition">
                        <td className="py-3.5 px-4 font-bold text-zinc-200 bg-white/[0.01]">
                          {day}
                        </td>
                        {TIME_SLOTS.map((slot) => {
                          const cell = rowSlots[slot];
                          const hasContent = Boolean(cell && cell.code);

                          return (
                            <td
                              key={slot}
                              onClick={() => handleCellClick(day, slot)}
                              className="py-2 px-2 text-center align-middle cursor-pointer hover:bg-white/[0.02] transition"
                            >
                              {hasContent ? (
                                <div
                                  className={`p-2 rounded-xl border text-xs font-bold shadow-sm transition hover:scale-[1.02] ${cell.color}`}
                                >
                                  {cell.code}
                                </div>
                              ) : (
                                <div className="h-8 rounded-lg bg-white/[0.01] border border-dashed border-white/5 hover:border-white/20 flex items-center justify-center text-zinc-700 hover:text-zinc-400 transition">
                                  +
                                </div>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Evening Routine / Post-Class Focus */}
          <div className="rounded-2xl bg-[#101014] border border-white/[0.08] shadow-xl overflow-hidden p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <h3 className="text-sm font-display-modern font-bold text-white flex items-center gap-2">
                <span>⚡</span>
                <span>Evening Revision & Workout Routine</span>
              </h3>
              <button
                onClick={handleAddRoutine}
                className="px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-xs font-mono text-zinc-200 flex items-center gap-1.5 transition"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Routine</span>
              </button>
            </div>

            {routines.length === 0 ? (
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
                      <th className="py-2 px-4 w-28 text-center">Activity</th>
                      <th className="py-2 px-2 w-12"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.04]">
                    {routines.map((row) => (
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
                          <button
                            onClick={() => handleDeleteRoutine(row.id)}
                            className="opacity-0 group-hover:opacity-100 text-zinc-500 hover:text-rose-400 transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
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
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-mono text-zinc-400">
              {subjects.length} Subjects Tracked
            </h3>
            <button
              onClick={handleAddSubject}
              className="px-3.5 py-2 rounded-xl bg-white text-black font-semibold text-xs font-mono flex items-center gap-1.5 shadow-md hover:bg-zinc-200 transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Subject</span>
            </button>
          </div>

          {subjects.length === 0 ? (
            <div className="py-16 text-center text-zinc-500 font-mono text-xs border border-dashed border-white/10 rounded-2xl bg-white/[0.01]">
              No subjects created yet. Click &ldquo;+ Add Subject&rdquo; above to create chapter Kanban boards for your courses.
            </div>
          ) : (
            subjects.map((sub) => {
              const notStarted = sub.chapters.filter((c) => c.status === 'not_started');
              const inProgress = sub.chapters.filter((c) => c.status === 'in_progress');
              const done = sub.chapters.filter((c) => c.status === 'done');

              return (
                <div
                  key={sub.code}
                  className="rounded-2xl bg-[#111116] border border-white/[0.08] shadow-2xl p-6 space-y-4"
                >
                  {/* Subject Header */}
                  <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
                    <div>
                      <h3 className="text-xl font-display-modern font-bold text-white tracking-wide">
                        {sub.code}
                      </h3>
                      <p className="text-xs text-zinc-400 font-mono mt-0.5">{sub.name}</p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-xs font-mono text-zinc-400">
                        {done.length} / {sub.chapters.length} Done
                      </span>
                      <button
                        onClick={() => handleDeleteSubject(sub.code)}
                        className="text-zinc-600 hover:text-rose-400 transition"
                        title="Delete Subject"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Notion 3-Column Kanban Board */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Column 1: Not started */}
                    <div className="rounded-xl bg-white/[0.02] border border-white/[0.06] p-3 space-y-3 min-h-[160px] flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/5">
                          <span className="px-2 py-0.5 rounded-full text-xs font-mono bg-zinc-800 text-zinc-300 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-zinc-400" />
                            <span>Not started</span>
                            <span className="text-zinc-500 ml-1">{notStarted.length}</span>
                          </span>
                        </div>

                        <div className="space-y-2">
                          {notStarted.map((ch) => (
                            <div
                              key={ch.id}
                              className="p-3 rounded-xl bg-[#18181f] border border-white/10 hover:border-white/20 transition group flex items-center justify-between shadow-sm"
                            >
                              <span className="text-xs text-zinc-200">{ch.name}</span>
                              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
                                <button
                                  onClick={() => moveChapter(sub.code, ch.id, 'in_progress')}
                                  title="Move to In progress"
                                  className="text-zinc-500 hover:text-blue-400 text-xs px-1"
                                >
                                  →
                                </button>
                                <button
                                  onClick={() => deleteChapter(sub.code, ch.id)}
                                  className="text-zinc-500 hover:text-rose-400"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          const val = prompt('Chapter name:');
                          if (val?.trim()) {
                            setNewChapterInputs((p) => ({ ...p, [sub.code]: val.trim() }));
                            setTimeout(() => addChapter(sub.code, 'not_started'), 50);
                          }
                        }}
                        className="w-full py-1.5 rounded-lg border border-dashed border-white/10 hover:border-white/20 text-xs font-mono text-zinc-500 hover:text-zinc-300 transition"
                      >
                        + New Chapter
                      </button>
                    </div>

                    {/* Column 2: In progress */}
                    <div className="rounded-xl bg-white/[0.02] border border-white/[0.06] p-3 space-y-3 min-h-[160px] flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/5">
                          <span className="px-2 py-0.5 rounded-full text-xs font-mono bg-blue-900/30 text-blue-300 border border-blue-500/20 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                            <span>In progress</span>
                            <span className="text-blue-400/80 ml-1">{inProgress.length}</span>
                          </span>
                        </div>

                        <div className="space-y-2">
                          {inProgress.map((ch) => (
                            <div
                              key={ch.id}
                              className="p-3 rounded-xl bg-[#18181f] border border-blue-500/20 hover:border-blue-500/40 transition group flex items-center justify-between shadow-sm"
                            >
                              <span className="text-xs text-blue-100">{ch.name}</span>
                              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
                                <button
                                  onClick={() => moveChapter(sub.code, ch.id, 'done')}
                                  title="Mark as Done"
                                  className="text-zinc-500 hover:text-emerald-400 text-xs px-1"
                                >
                                  ✓
                                </button>
                                <button
                                  onClick={() => deleteChapter(sub.code, ch.id)}
                                  className="text-zinc-500 hover:text-rose-400"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          const val = prompt('Chapter name:');
                          if (val?.trim()) {
                            setNewChapterInputs((p) => ({ ...p, [sub.code]: val.trim() }));
                            setTimeout(() => addChapter(sub.code, 'in_progress'), 50);
                          }
                        }}
                        className="w-full py-1.5 rounded-lg border border-dashed border-white/10 hover:border-white/20 text-xs font-mono text-zinc-500 hover:text-zinc-300 transition"
                      >
                        + New Chapter
                      </button>
                    </div>

                    {/* Column 3: Done */}
                    <div className="rounded-xl bg-white/[0.02] border border-white/[0.06] p-3 space-y-3 min-h-[160px] flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/5">
                          <span className="px-2 py-0.5 rounded-full text-xs font-mono bg-emerald-900/30 text-emerald-300 border border-emerald-500/20 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            <span>Done</span>
                            <span className="text-emerald-400/80 ml-1">{done.length}</span>
                          </span>
                        </div>

                        <div className="space-y-2">
                          {done.map((ch) => (
                            <div
                              key={ch.id}
                              className="p-3 rounded-xl bg-[#18181f] border border-emerald-500/20 hover:border-emerald-500/40 transition group flex items-center justify-between shadow-sm"
                            >
                              <span className="text-xs text-zinc-400 line-through">{ch.name}</span>
                              <button
                                onClick={() => deleteChapter(sub.code, ch.id)}
                                className="opacity-0 group-hover:opacity-100 text-zinc-500 hover:text-rose-400 transition"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          const val = prompt('Chapter name:');
                          if (val?.trim()) {
                            setNewChapterInputs((p) => ({ ...p, [sub.code]: val.trim() }));
                            setTimeout(() => addChapter(sub.code, 'done'), 50);
                          }
                        }}
                        className="w-full py-1.5 rounded-lg border border-dashed border-white/10 hover:border-white/20 text-xs font-mono text-zinc-500 hover:text-zinc-300 transition"
                      >
                        + New Chapter
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Edit Cell Modal */}
      {editingCell && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl bg-[#14141a] border border-white/15 p-6 space-y-4 shadow-2xl">
            <h3 className="text-sm font-display-modern font-bold text-white">
              Edit Schedule Slot ({editingCell.day} • {editingCell.slot})
            </h3>
            <input
              type="text"
              value={cellText}
              onChange={(e) => setCellText(e.target.value)}
              placeholder="Class, lecture, or session name..."
              className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-white text-xs font-mono focus:outline-none focus:border-white/30"
              autoFocus
            />
            <div className="flex items-center justify-between pt-2">
              <button
                onClick={() => {
                  setCellText('');
                  setTimeout(handleSaveCell, 10);
                }}
                className="px-3 py-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 text-xs font-mono"
              >
                Clear Slot
              </button>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setEditingCell(null)}
                  className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-400 text-xs font-mono"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveCell}
                  className="px-4 py-1.5 rounded-lg bg-white text-black font-semibold text-xs font-mono"
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Notion Block Customizer Section */}
      <NotionBlockEditor pageId="study" />
    </div>
  );
}
