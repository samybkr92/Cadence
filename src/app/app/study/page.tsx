'use client';

import React, { useState } from 'react';
import {
  GraduationCap,
  Plus,
  Trash2,
  Clock,
  BookOpen,
  Award,
  Layers,
} from 'lucide-react';
import { useCadenceModule } from '@/lib/useCadenceModule';

interface StudyItem {
  id: string;
  subject: string;
  examDate?: string | null;
  hoursLogged: number;
  targetHours: number;
  topicsJson?: string;
  createdAt?: string;
}

function normalizeStudy(raw: any): StudyItem {
  return {
    id: raw.id || `std_${Date.now()}`,
    subject: raw.subject || raw.name || 'Untitled Subject',
    examDate: raw.examDate || raw.targetDate || null,
    hoursLogged: Number(raw.hoursLogged ?? raw.hours) || 0,
    targetHours: Math.max(1, Number(raw.targetHours ?? raw.target) || 30),
    topicsJson: raw.topicsJson || '[]',
    createdAt: raw.createdAt,
  };
}

export default function StudyPage() {
  const { items: studies, loading, addItem, deleteItem, updateItem } = useCadenceModule<StudyItem>('studies', normalizeStudy);
  const [newSubject, setNewSubject] = useState<string>('');
  const [newTarget, setNewTarget] = useState<number>(30);
  const [newExamDate, setNewExamDate] = useState<string>('');

  const handleAddStudy = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newSubject.trim()) return;

    await addItem({
      subject: newSubject.trim(),
      targetHours: Number(newTarget) || 30,
      hoursLogged: 0,
      examDate: newExamDate.trim() || null,
    });

    setNewSubject('');
    setNewExamDate('');
  };

  const handleLogHours = async (id: string, delta: number) => {
    const s = studies.find((item) => item.id === id);
    if (!s) return;
    const newHours = Math.max(0, s.hoursLogged + delta);
    await updateItem(id, { hoursLogged: newHours });
  };

  const totalLogged = studies.reduce((acc, s) => acc + (s.hoursLogged || 0), 0);

  return (
    <div className="w-full min-h-full p-6 lg:p-10 max-w-7xl mx-auto flex flex-col space-y-8">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-white" strokeWidth={1.75} />
            </div>
            <div>
              <h1 className="text-2xl font-display-modern font-bold tracking-tight text-white">
                Academics & Study Tracker
              </h1>
              <p className="text-xs font-mono text-zinc-400 uppercase tracking-widest">
                Curriculum Mastery, Course Hours & Exam Deadlines
              </p>
            </div>
          </div>
        </div>

        <div className="px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-left">
          <div className="text-[10px] font-mono text-zinc-500 uppercase">HOURS LOGGED</div>
          <div className="text-sm font-mono font-bold text-white">{totalLogged} hrs</div>
        </div>
      </div>

      {/* Add Study Bar */}
      <form
        onSubmit={handleAddStudy}
        className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] space-y-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-6">
            <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">Subject / Course</label>
            <input
              type="text"
              required
              placeholder="e.g. Distributed Systems, Organic Chemistry, Linear Algebra..."
              value={newSubject}
              onChange={(e) => setNewSubject(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-3">
            <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">Target Hours</label>
            <input
              type="number"
              placeholder="30"
              value={newTarget}
              onChange={(e) => setNewTarget(Number(e.target.value))}
              className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
            />
          </div>

          <div className="sm:col-span-3">
            <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">Exam / Target Date</label>
            <input
              type="text"
              placeholder="e.g. Dec 15"
              value={newExamDate}
              onChange={(e) => setNewExamDate(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2 border-t border-white/[0.04]">
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-white text-black font-semibold text-xs flex items-center gap-1.5 hover:bg-zinc-200 transition"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Add Subject</span>
          </button>
        </div>
      </form>

      {/* Studies Grid */}
      <div className="flex-1">
        {loading && studies.length === 0 ? (
          <div className="p-12 text-center text-xs font-mono text-zinc-500">
            Loading subjects...
          </div>
        ) : studies.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-16 flex flex-col items-center justify-center text-center space-y-3">
            <GraduationCap className="w-8 h-8 text-zinc-600" strokeWidth={1.5} />
            <div className="text-sm font-semibold text-zinc-400">Zero subjects logged</div>
            <p className="text-xs font-mono text-zinc-600 max-w-sm">
              Track course preparation, revision hours, and master complex disciplines.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {studies.map((s) => {
              const pct = Math.min(100, Math.round((s.hoursLogged / Math.max(1, s.targetHours)) * 100));
              return (
                <div
                  key={s.id}
                  className="p-5 rounded-2xl bg-white/[0.02] border border-white/[0.08] hover:border-white/20 transition flex flex-col justify-between space-y-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        {s.examDate && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-white/[0.06] text-zinc-400 border border-white/[0.08]">
                            Exam: {s.examDate}
                          </span>
                        )}
                        <h3 className="text-base font-semibold text-white mt-1.5">{s.subject}</h3>
                      </div>

                      <button
                        onClick={() => deleteItem(s.id)}
                        className="p-1.5 rounded text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition"
                        title="Delete subject"
                      >
                        <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                      </button>
                    </div>

                    <div className="mt-4 space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="text-zinc-500">Progress</span>
                        <span className="text-zinc-200">
                          {s.hoursLogged} / {s.targetHours}h ({pct}%)
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-black/60 rounded-full overflow-hidden border border-white/[0.06]">
                        <div
                          className="h-full bg-white transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/[0.04] flex items-center justify-end gap-1.5 font-mono text-xs">
                    <button
                      onClick={() => handleLogHours(s.id, -1)}
                      className="px-2.5 py-1 rounded bg-white/[0.06] hover:bg-white/[0.12] text-zinc-300 transition"
                      title="Subtract 1 hour"
                    >
                      -1h
                    </button>
                    <button
                      onClick={() => handleLogHours(s.id, 1)}
                      className="px-2.5 py-1 rounded bg-white/[0.08] hover:bg-white text-zinc-300 hover:text-black font-semibold transition"
                      title="Add 1 hour"
                    >
                      +1h
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
