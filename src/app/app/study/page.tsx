'use client';

import React, { useState } from 'react';
import {
  GraduationCap,
  Plus,
  Trash2,
  Clock,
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
    <div className="w-full min-h-full p-6 lg:p-8 max-w-7xl mx-auto flex flex-col space-y-6">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-800/70 pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">
            Study Tracker
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Track study subjects, progress, and upcoming exam dates
          </p>
        </div>

        <div className="px-3 py-1 rounded-lg bg-zinc-900/60 border border-zinc-800/80 text-xs text-zinc-400">
          <span>Total hours studied: </span>
          <span className="font-mono font-medium text-zinc-100">{totalLogged}h</span>
        </div>
      </div>

      {/* Add Study Bar */}
      <form
        onSubmit={handleAddStudy}
        className="p-3.5 rounded-xl bg-zinc-900/40 border border-zinc-800/80 space-y-3 shadow-sm"
      >
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
          <div className="sm:col-span-6">
            <input
              type="text"
              required
              placeholder="Subject or Course name..."
              value={newSubject}
              onChange={(e) => setNewSubject(e.target.value)}
              className="w-full bg-zinc-800/60 border border-zinc-700/60 rounded-md px-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
            />
          </div>

          <div className="sm:col-span-3">
            <input
              type="number"
              placeholder="Target Hours"
              value={newTarget || ''}
              onChange={(e) => setNewTarget(parseInt(e.target.value) || 30)}
              className="w-full bg-zinc-800/60 border border-zinc-700/60 rounded-md px-3 py-1.5 text-xs text-zinc-100 focus:outline-none font-mono"
            />
          </div>

          <div className="sm:col-span-2">
            <input
              type="text"
              placeholder="Exam / Target Date"
              value={newExamDate}
              onChange={(e) => setNewExamDate(e.target.value)}
              className="w-full bg-zinc-800/60 border border-zinc-700/60 rounded-md px-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-1">
            <button
              type="submit"
              className="w-full py-1.5 rounded-md bg-zinc-100 text-zinc-950 font-medium text-xs hover:bg-white transition flex items-center justify-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={2} />
              <span>Add</span>
            </button>
          </div>
        </div>
      </form>

      {/* Study List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {studies.length === 0 ? (
          <div className="col-span-full py-12 text-center text-zinc-400 text-xs rounded-xl border border-zinc-800/80 bg-zinc-900/20">
            No subjects added yet. Add your first subject above.
          </div>
        ) : (
          studies.map((item) => {
            const pct = Math.min(100, Math.round((item.hoursLogged / item.targetHours) * 100));
            return (
              <div
                key={item.id}
                className="p-4 rounded-xl bg-zinc-900/40 border border-zinc-800/80 hover:border-zinc-700 transition space-y-3 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <h3 className="text-sm font-medium text-zinc-100">{item.subject}</h3>
                    {item.examDate && (
                      <span className="text-[11px] text-zinc-400 bg-zinc-800/80 px-2 py-0.5 rounded">
                        {item.examDate}
                      </span>
                    )}
                  </div>

                  <div className="mt-3 space-y-1.5">
                    <div className="flex justify-between text-xs text-zinc-400">
                      <span>Hours Logged</span>
                      <span className="font-mono">{item.hoursLogged} / {item.targetHours}h ({pct}%)</span>
                    </div>
                    <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-zinc-200 rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-zinc-800/60">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleLogHours(item.id, 1)}
                      className="px-2 py-0.5 rounded text-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-medium"
                    >
                      +1h
                    </button>
                    <button
                      onClick={() => handleLogHours(item.id, 2)}
                      className="px-2 py-0.5 rounded text-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-medium"
                    >
                      +2h
                    </button>
                  </div>

                  <button
                    onClick={() => deleteItem(item.id)}
                    className="p-1 text-zinc-500 hover:text-red-400 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
