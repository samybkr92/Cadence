'use client';

import React, { useState, useEffect } from 'react';
import {
  GraduationCap,
  Plus,
  Trash2,
  Clock,
  BookOpen,
  Calendar,
  CheckCircle2,
  Award,
} from 'lucide-react';

interface StudySubject {
  id: string;
  name: string;
  progress: number;
  pomodorosLogged: number;
  targetDate: string | null;
  notes: string;
}

export default function StudyPage() {
  const [subjects, setSubjects] = useState<StudySubject[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [newName, setNewName] = useState<string>('');
  const [newTarget, setNewTarget] = useState<string>('');

  const fetchSubjects = async () => {
    try {
      const res = await fetch('/api/modules/studies');
      const data = await res.json();
      if (Array.isArray(data)) {
        const mapped = data.map((s: any) => ({
          ...s,
          name: s.subject || s.name,
          targetDate: s.examDate || s.targetDate,
          pomodorosLogged: Math.round(Number(s.hoursLogged ?? s.pomodorosLogged ?? 0)),
          progress: Number(s.progress || 0),
        }));
        setSubjects(mapped);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubjects();
  }, []);

  const handleAddSubject = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newName.trim()) return;

    try {
      const res = await fetch('/api/modules/studies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newName.trim(),
          targetDate: newTarget.trim() || null,
          progress: 0,
          pomodorosLogged: 0,
        }),
      });
      const created = await res.json();
      if (created?.id) {
        setSubjects((prev) => [...prev, created]);
        setNewName('');
        setNewTarget('');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateProgress = async (id: string, delta: number) => {
    const s = subjects.find((sub) => sub.id === id);
    if (!s) return;
    const newProgress = Math.min(100, Math.max(0, s.progress + delta));

    setSubjects((prev) =>
      prev.map((sub) => (sub.id === id ? { ...sub, progress: newProgress } : sub))
    );

    try {
      await fetch('/api/modules/studies', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, progress: newProgress }),
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogPomodoro = async (id: string) => {
    const s = subjects.find((sub) => sub.id === id);
    if (!s) return;
    const newCount = s.pomodorosLogged + 1;

    setSubjects((prev) =>
      prev.map((sub) => (sub.id === id ? { ...sub, pomodorosLogged: newCount } : sub))
    );

    try {
      await fetch('/api/modules/studies', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, pomodorosLogged: newCount }),
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteSubject = async (id: string) => {
    try {
      setSubjects((prev) => prev.filter((s) => s.id !== id));
      await fetch(`/api/modules/studies?id=${id}`, { method: 'DELETE' });
    } catch (err) {
      console.error(err);
    }
  };

  const totalPomodoros = subjects.reduce((acc, s) => acc + (s.pomodorosLogged || 0), 0);
  const avgProgress =
    subjects.length > 0
      ? Math.round(subjects.reduce((acc, s) => acc + (s.progress || 0), 0) / subjects.length)
      : 0;

  return (
    <div className="w-full min-h-full p-6 lg:p-10 max-w-7xl mx-auto flex flex-col space-y-8 select-none">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-white" strokeWidth={1.75} />
            </div>
            <div>
              <h1 className="text-2xl font-display-modern font-bold tracking-tight text-white">
                Study & Academic Tracker
              </h1>
              <p className="text-xs font-mono text-zinc-400 uppercase tracking-widest">
                Syllabus Progress & Dedicated Deep-Work Blocks
              </p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-3">
          <div className="px-3.5 py-1.5 rounded-lg bg-white/[0.05] border border-white/[0.08] text-xs font-mono">
            <span className="text-zinc-500">SUBJECTS:</span>{' '}
            <span className="text-white font-semibold">{subjects.length}</span>
          </div>
          <div className="px-3.5 py-1.5 rounded-lg bg-white/[0.05] border border-white/[0.08] text-xs font-mono">
            <span className="text-zinc-500">POMODOROS:</span>{' '}
            <span className="text-emerald-400 font-semibold">{totalPomodoros}</span>
          </div>
          <div className="px-3.5 py-1.5 rounded-lg bg-white/[0.05] border border-white/[0.08] text-xs font-mono">
            <span className="text-zinc-500">AVG PROGRESS:</span>{' '}
            <span className="text-amber-400 font-semibold">{avgProgress}%</span>
          </div>
        </div>
      </div>

      {/* Quick Add Bar */}
      <form
        onSubmit={handleAddSubject}
        className="flex flex-col sm:flex-row items-stretch gap-2.5 p-3 rounded-2xl bg-white/[0.03] border border-white/[0.08]"
      >
        <input
          type="text"
          placeholder="Add subject or exam topic... (e.g. Distributed Systems, Organic Chemistry)"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          className="flex-1 bg-transparent px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none"
        />

        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder="Target date (e.g. Dec 15)"
            value={newTarget}
            onChange={(e) => setNewTarget(e.target.value)}
            className="w-40 bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none"
          />

          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-white text-black font-semibold text-xs flex items-center gap-1.5 hover:bg-zinc-200 transition shrink-0"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Add Subject</span>
          </button>
        </div>
      </form>

      {/* Subject Cards */}
      <div className="flex-1">
        {loading ? (
          <div className="p-12 text-center text-xs font-mono text-zinc-500">
            Loading subjects...
          </div>
        ) : subjects.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-16 flex flex-col items-center justify-center text-center space-y-3">
            <GraduationCap className="w-8 h-8 text-zinc-600" strokeWidth={1.5} />
            <div className="text-sm font-semibold text-zinc-400">Zero study tracks active</div>
            <p className="text-xs font-mono text-zinc-600 max-w-sm">
              Register your courses or exam targets above to start logging syllabus blocks.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {subjects.map((sub) => (
              <div
                key={sub.id}
                className="p-5 rounded-2xl bg-white/[0.02] border border-white/[0.08] hover:border-white/20 transition space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-white">{sub.name}</h3>
                    {sub.targetDate && (
                      <div className="text-[11px] font-mono text-zinc-400 flex items-center gap-1.5 mt-1">
                        <Calendar className="w-3 h-3 text-zinc-500" />
                        <span>Target: {sub.targetDate}</span>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => handleDeleteSubject(sub.id)}
                    className="p-1.5 rounded text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition"
                    title="Delete subject"
                  >
                    <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                  </button>
                </div>

                {/* Progress Bar & Buttons */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-zinc-500 uppercase">Progress</span>
                    <span className="text-white font-semibold">{Math.round(sub.progress)}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-white/[0.06] overflow-hidden">
                    <div
                      className="h-full bg-white rounded-full transition-all duration-300"
                      style={{ width: `${sub.progress}%` }}
                    />
                  </div>

                  <div className="flex items-center gap-1.5 pt-1">
                    <button
                      onClick={() => handleUpdateProgress(sub.id, -5)}
                      className="px-2 py-0.5 rounded text-[10px] font-mono bg-white/[0.06] text-zinc-400 hover:text-white hover:bg-white/[0.12] transition"
                    >
                      -5%
                    </button>
                    <button
                      onClick={() => handleUpdateProgress(sub.id, 5)}
                      className="px-2 py-0.5 rounded text-[10px] font-mono bg-white/[0.06] text-zinc-400 hover:text-white hover:bg-white/[0.12] transition"
                    >
                      +5%
                    </button>
                    <button
                      onClick={() => handleUpdateProgress(sub.id, 25)}
                      className="px-2 py-0.5 rounded text-[10px] font-mono bg-white/[0.06] text-zinc-400 hover:text-white hover:bg-white/[0.12] transition"
                    >
                      +25%
                    </button>
                  </div>
                </div>

                {/* Pomodoro Session Counter */}
                <div className="pt-3 border-t border-white/[0.04] flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-mono text-zinc-400">
                    <Clock className="w-3.5 h-3.5 text-zinc-500" />
                    <span>{sub.pomodorosLogged} sessions logged</span>
                  </div>

                  <button
                    onClick={() => handleLogPomodoro(sub.id)}
                    className="px-2.5 py-1 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-[11px] font-mono text-zinc-300 hover:text-white transition flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    <span>+1 Session</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

