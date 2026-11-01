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
} from 'lucide-react';
import { PageCover } from '@/components/notion/PageCover';

// Universal Weekly Academic Timetable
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

const DEFAULT_SCHEDULE: Record<string, Record<string, TimetableCell>> = {
  Monday: {
    '08:30—10:00': { code: 'Database Systems (Lecture)', color: 'bg-blue-600/30 text-blue-200 border-blue-500/40' },
    '10:15—11:45': { code: 'Database Lab (Lab 2)', color: 'bg-indigo-600/30 text-indigo-200 border-indigo-500/40' },
    '12:00—13:30': { code: '', color: 'bg-white/[0.02] text-zinc-500' },
    '14:00—15:30': { code: 'Data Structures (Lecture)', color: 'bg-emerald-600/30 text-emerald-200 border-emerald-500/40' },
    '15:45—17:15': { code: 'Algorithms Workshop', color: 'bg-emerald-700/30 text-emerald-200 border-emerald-600/40' },
  },
  Tuesday: {
    '08:30—10:00': { code: 'Operating Systems (Lecture)', color: 'bg-purple-900/30 text-purple-200 border-purple-700/40' },
    '10:15—11:45': { code: 'OS Kernel Lab', color: 'bg-purple-700/30 text-purple-200 border-purple-600/40' },
    '12:00—13:30': { code: '', color: 'bg-white/[0.02] text-zinc-500' },
    '14:00—15:30': { code: 'Software Architecture', color: 'bg-amber-900/30 text-amber-200 border-amber-800/40' },
    '15:45—17:15': { code: 'Design Patterns Tutorial', color: 'bg-amber-700/30 text-amber-200 border-amber-600/40' },
  },
  Wednesday: {
    '08:30—10:00': { code: 'Computer Networks', color: 'bg-cyan-900/30 text-cyan-200 border-cyan-800/40' },
    '10:15—11:45': { code: 'Protocols Practical', color: 'bg-cyan-700/30 text-cyan-200 border-cyan-600/40' },
    '12:00—13:30': { code: '', color: 'bg-white/[0.02] text-zinc-500' },
    '14:00—15:30': { code: 'Distributed Systems', color: 'bg-blue-800/30 text-blue-200 border-blue-700/40' },
    '15:45—17:15': { code: 'System Design Seminar', color: 'bg-pink-700/30 text-pink-200 border-pink-600/40' },
  },
  Thursday: {
    '08:30—10:00': { code: 'Artificial Intelligence', color: 'bg-indigo-900/30 text-indigo-200 border-indigo-800/40' },
    '10:15—11:45': { code: 'Neural Networks Lab', color: 'bg-indigo-700/30 text-indigo-200 border-indigo-600/40' },
    '12:00—13:30': { code: '', color: 'bg-white/[0.02] text-zinc-500' },
    '14:00—15:30': { code: 'Technical Project Sprint', color: 'bg-emerald-800/30 text-emerald-200 border-emerald-700/40' },
    '15:45—17:15': { code: 'Project Office Hours', color: 'bg-white/[0.04] text-zinc-300 border-white/10' },
  },
  Friday: {
    '08:30—10:00': { code: 'Research & Synthesis', color: 'bg-zinc-800/50 text-zinc-300 border-zinc-700/40' },
    '10:15—11:45': { code: 'Weekly Exam / Quizzes', color: 'bg-rose-900/30 text-rose-200 border-rose-800/40' },
    '12:00—13:30': { code: '', color: 'bg-white/[0.02] text-zinc-500' },
    '14:00—15:30': { code: 'Self-Study & Review', color: 'bg-white/[0.02] text-zinc-400' },
    '15:45—17:15': { code: '', color: 'bg-white/[0.02] text-zinc-500' },
  },
};

// Subject Chapter Boards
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

const DEFAULT_SUBJECTS: SubjectCourse[] = [
  {
    code: 'OS',
    name: 'Operating Systems & Concurrency',
    chapters: [
      { id: 'os_1', name: 'ch1: Processes, Threads & CPU Scheduling', status: 'done' },
      { id: 'os_2', name: 'ch2: Synchronization, Mutexes & Semaphores', status: 'in_progress' },
      { id: 'os_3', name: 'ch3: Virtual Memory & Page Replacement', status: 'not_started' },
    ],
  },
  {
    code: 'DB',
    name: 'Database Architecture & Query Engines',
    chapters: [
      { id: 'db_1', name: 'ch1: Relational Algebra & Schema Design', status: 'done' },
      { id: 'db_2', name: 'ch2: Indexing with B+ Trees & LSM-Trees', status: 'in_progress' },
      { id: 'db_3', name: 'ch3: ACID Transactions & Concurrency Control', status: 'not_started' },
    ],
  },
  {
    code: 'SE',
    name: 'Software Engineering & Distributed Systems',
    chapters: [
      { id: 'se_1', name: 'ch1: Clean Code & SOLID Architecture', status: 'done' },
      { id: 'se_2', name: 'ch2: REST, gRPC & Microservices Design', status: 'in_progress' },
      { id: 'se_3', name: 'ch3: CI/CD Pipelines & Automated Testing', status: 'not_started' },
    ],
  },
  {
    code: 'AL',
    name: 'Algorithms & Advanced Data Structures',
    chapters: [
      { id: 'al_1', name: 'ch1: Dynamic Programming & Memoization', status: 'in_progress' },
      { id: 'al_2', name: 'ch2: Graph Algorithms (Dijkstra, A*)', status: 'not_started' },
    ],
  },
];

export default function StudyPage() {
  const [activeTab, setActiveTab] = useState<'schedule' | 'kanban'>('schedule');

  // Timetable state
  const [schedule, setSchedule] = useState<Record<string, Record<string, TimetableCell>>>(() => {
    if (typeof window === 'undefined') return DEFAULT_SCHEDULE;
    try {
      const saved = localStorage.getItem('cadence_study_schedule');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return DEFAULT_SCHEDULE;
  });

  // Subjects & Chapters Kanban state
  const [subjects, setSubjects] = useState<SubjectCourse[]>(() => {
    if (typeof window === 'undefined') return DEFAULT_SUBJECTS;
    try {
      const saved = localStorage.getItem('cadence_study_subjects');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return DEFAULT_SUBJECTS;
  });

  // New chapter input per subject
  const [newChapterInputs, setNewChapterInputs] = useState<Record<string, string>>({});

  const saveSubjects = (updated: SubjectCourse[]) => {
    setSubjects(updated);
    try {
      localStorage.setItem('cadence_study_subjects', JSON.stringify(updated));
    } catch (e) {}
  };

  const addChapter = (subCode: string, status: 'not_started' | 'in_progress' | 'done') => {
    const text = (newChapterInputs[subCode] || '').trim();
    if (!text) return;

    const updated = subjects.map((sub) => {
      if (sub.code === subCode) {
        return {
          ...sub,
          chapters: [
            ...sub.chapters,
            { id: `ch_${Date.now()}`, name: text, status },
          ],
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

  return (
    <div className="w-full min-h-full p-4 sm:p-8 max-w-7xl mx-auto flex flex-col space-y-6">
      {/* Notion Cover Header */}
      <PageCover
        title="Schedule & Study Tracker"
        subtitle="Academic Course Timetable & Subject Chapter Kanban"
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

      {/* TAB 1: UNIVERSITY TIMETABLE (Image 3) */}
      {activeTab === 'schedule' && (
        <div className="space-y-6">
          {/* Main Timetable Matrix */}
          <div className="rounded-2xl bg-[#101014] border border-white/[0.08] shadow-2xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-white/[0.08] bg-white/[0.02] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-base">🏛️</span>
                <h3 className="text-sm font-display-modern font-bold text-white tracking-wide">
                  Weekly University Schedule
                </h3>
              </div>
              <span className="text-xs font-mono text-zinc-500">
                Sunday — Thursday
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
                            <td key={slot} className="py-2 px-2 text-center align-middle">
                              {hasContent ? (
                                <div
                                  className={`p-2 rounded-xl border text-xs font-bold shadow-sm transition hover:scale-[1.02] cursor-default ${cell.color}`}
                                >
                                  {cell.code}
                                </div>
                              ) : (
                                <div className="h-8 rounded-lg bg-white/[0.01] border border-dashed border-white/5 flex items-center justify-center text-zinc-700">
                                  —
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

          {/* Secondary Evening Revision & Sport Schedule Table (Image 3 bottom) */}
          <div className="rounded-2xl bg-[#101014] border border-white/[0.08] shadow-xl overflow-hidden p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <h3 className="text-sm font-display-modern font-bold text-white flex items-center gap-2">
                <span>⚡</span>
                <span>Evening Revision & Gym Routine</span>
              </h3>
              <span className="text-xs font-mono text-zinc-500">Post-Class Focus</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs font-mono">
                <thead>
                  <tr className="border-b border-white/[0.08] text-zinc-400">
                    <th className="py-2 px-4 w-24">Day</th>
                    <th className="py-2 px-4">W1 (Revision Topic)</th>
                    <th className="py-2 px-4">W2 (Revision Topic)</th>
                    <th className="py-2 px-4 w-36">Time Slot</th>
                    <th className="py-2 px-4 w-28 text-center">Sport / Gym</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04]">
                  <tr className="hover:bg-white/[0.01]">
                    <td className="py-3 px-4 font-bold text-amber-500 bg-amber-950/20">SUN</td>
                    <td className="py-3 px-4 text-zinc-400">.</td>
                    <td className="py-3 px-4 text-zinc-200">BDD ch3 + td2</td>
                    <td className="py-3 px-4 text-amber-300">17h00—20h00</td>
                    <td className="py-3 px-4 text-center text-zinc-500">—</td>
                  </tr>
                  <tr className="hover:bg-white/[0.01]">
                    <td className="py-3 px-4 font-bold text-emerald-500 bg-emerald-950/20">MON</td>
                    <td className="py-3 px-4 text-zinc-200">SE ch2 + td1</td>
                    <td className="py-3 px-4 text-zinc-200">RO ch1, ch2 + td1</td>
                    <td className="py-3 px-4 text-amber-300">15h00—20h00</td>
                    <td className="py-3 px-4 text-center">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold">
                        gym
                      </span>
                    </td>
                  </tr>
                  <tr className="hover:bg-white/[0.01]">
                    <td className="py-3 px-4 font-bold text-blue-500 bg-blue-950/20">TUE</td>
                    <td className="py-3 px-4 text-zinc-200">PAFA ch1, ch2 + td1</td>
                    <td className="py-3 px-4 text-zinc-400">—</td>
                    <td className="py-3 px-4 text-amber-300">17h00—20h00</td>
                    <td className="py-3 px-4 text-center text-zinc-500">—</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SUBJECTS CHAPTER KANBAN (Image 11) */}
      {activeTab === 'kanban' && (
        <div className="space-y-8">
          {subjects.map((sub) => {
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
                    <p className="text-xs text-zinc-400 font-mono mt-0.5">
                      {sub.name}
                    </p>
                  </div>

                  <div className="text-xs font-mono text-zinc-400">
                    {done.length} / {sub.chapters.length} Chapters Done
                  </div>
                </div>

                {/* Notion 3-Column Kanban Board (Image 11) */}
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
                            <span className="text-xs font-medium text-white">
                              {ch.name}
                            </span>
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
                              <button
                                onClick={() => moveChapter(sub.code, ch.id, 'in_progress')}
                                className="px-1.5 py-0.5 rounded text-[10px] bg-blue-500/20 text-blue-300 hover:bg-blue-500/30 font-mono"
                                title="Move to In Progress"
                              >
                                Start →
                              </button>
                              <button
                                onClick={() => deleteChapter(sub.code, ch.id)}
                                className="p-1 text-zinc-500 hover:text-rose-400"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Quick Add to Not Started */}
                    <div className="pt-2 border-t border-white/5">
                      <button
                        onClick={() => {
                          const name = prompt(`Add chapter to ${sub.code} (Not started):`);
                          if (name) {
                            saveSubjects(
                              subjects.map((s) =>
                                s.code === sub.code
                                  ? {
                                      ...s,
                                      chapters: [
                                        ...s.chapters,
                                        { id: `ch_${Date.now()}`, name, status: 'not_started' },
                                      ],
                                    }
                                  : s
                              )
                            );
                          }
                        }}
                        className="w-full py-1.5 text-xs font-mono text-zinc-400 hover:text-white hover:bg-white/5 rounded-lg flex items-center justify-center gap-1 transition"
                      >
                        <Plus className="w-3 h-3" />
                        <span>New chapter</span>
                      </button>
                    </div>
                  </div>

                  {/* Column 2: In progress */}
                  <div className="rounded-xl bg-blue-950/20 border border-blue-500/20 p-3 space-y-3 min-h-[160px] flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between pb-2 mb-2 border-b border-blue-500/10">
                        <span className="px-2 py-0.5 rounded-full text-xs font-mono bg-blue-500/20 text-blue-200 border border-blue-500/30 flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
                          <span>In progress</span>
                          <span className="text-blue-300 ml-1">{inProgress.length}</span>
                        </span>
                      </div>

                      <div className="space-y-2">
                        {inProgress.map((ch) => (
                          <div
                            key={ch.id}
                            className="p-3 rounded-xl bg-[#151c2c] border border-blue-500/30 hover:border-blue-500/50 transition group flex items-center justify-between shadow-sm"
                          >
                            <span className="text-xs font-semibold text-blue-100">
                              {ch.name}
                            </span>
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
                              <button
                                onClick={() => moveChapter(sub.code, ch.id, 'done')}
                                className="px-1.5 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 font-mono"
                                title="Mark Done"
                              >
                                Done ✓
                              </button>
                              <button
                                onClick={() => deleteChapter(sub.code, ch.id)}
                                className="p-1 text-zinc-500 hover:text-rose-400"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-blue-500/10">
                      <button
                        onClick={() => {
                          const name = prompt(`Add active chapter to ${sub.code}:`);
                          if (name) {
                            saveSubjects(
                              subjects.map((s) =>
                                s.code === sub.code
                                  ? {
                                      ...s,
                                      chapters: [
                                        ...s.chapters,
                                        { id: `ch_${Date.now()}`, name, status: 'in_progress' },
                                      ],
                                    }
                                  : s
                              )
                            );
                          }
                        }}
                        className="w-full py-1.5 text-xs font-mono text-blue-300 hover:text-blue-100 hover:bg-blue-500/10 rounded-lg flex items-center justify-center gap-1 transition"
                      >
                        <Plus className="w-3 h-3" />
                        <span>New chapter</span>
                      </button>
                    </div>
                  </div>

                  {/* Column 3: Done */}
                  <div className="rounded-xl bg-emerald-950/20 border border-emerald-500/20 p-3 space-y-3 min-h-[160px] flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between pb-2 mb-2 border-b border-emerald-500/10">
                        <span className="px-2 py-0.5 rounded-full text-xs font-mono bg-emerald-500/20 text-emerald-200 border border-emerald-500/30 flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                          <span>Done</span>
                          <span className="text-emerald-300 ml-1">{done.length}</span>
                        </span>
                      </div>

                      <div className="space-y-2">
                        {done.map((ch) => (
                          <div
                            key={ch.id}
                            className="p-3 rounded-xl bg-[#121c17] border border-emerald-500/20 hover:border-emerald-500/40 transition group flex items-center justify-between shadow-sm"
                          >
                            <span className="text-xs font-medium text-emerald-100 line-through opacity-80">
                              {ch.name}
                            </span>
                            <button
                              onClick={() => deleteChapter(sub.code, ch.id)}
                              className="opacity-0 group-hover:opacity-100 p-1 text-zinc-500 hover:text-rose-400"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-emerald-500/10">
                      <button
                        onClick={() => {
                          const name = prompt(`Add completed chapter to ${sub.code}:`);
                          if (name) {
                            saveSubjects(
                              subjects.map((s) =>
                                s.code === sub.code
                                  ? {
                                      ...s,
                                      chapters: [
                                        ...s.chapters,
                                        { id: `ch_${Date.now()}`, name, status: 'done' },
                                      ],
                                    }
                                  : s
                              )
                            );
                          }
                        }}
                        className="w-full py-1.5 text-xs font-mono text-emerald-300 hover:text-emerald-100 hover:bg-emerald-500/10 rounded-lg flex items-center justify-center gap-1 transition"
                      >
                        <Plus className="w-3 h-3" />
                        <span>New chapter</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
