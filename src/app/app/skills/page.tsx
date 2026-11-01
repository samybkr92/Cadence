'use client';

import React, { useState, useEffect } from 'react';
import {
  Cpu,
  Plus,
  Trash2,
  TrendingUp,
  Target,
  Award,
  Sparkles,
} from 'lucide-react';

interface SkillItem {
  id: string;
  name: string;
  level: string;
  progress: number;
  targetMilestone: string;
  notes: string;
}

const LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Mastered'] as const;

export default function SkillsPage() {
  const [skills, setSkills] = useState<SkillItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [newName, setNewName] = useState<string>('');
  const [newLevel, setNewLevel] = useState<string>('Beginner');
  const [newMilestone, setNewMilestone] = useState<string>('');

  const fetchSkills = async () => {
    try {
      const res = await fetch('/api/modules/skills');
      const data = await res.json();
      if (Array.isArray(data)) {
        const mapped = data.map((s: any) => ({
          ...s,
          name: s.name,
          level: s.type || s.level || 'Beginner',
          targetMilestone: s.targetDate || s.targetMilestone || '',
          progress: Number(s.progressPct ?? s.progress ?? 25),
        }));
        setSkills(mapped);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSkills();
  }, []);

  const handleAddSkill = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newName.trim()) return;

    try {
      const res = await fetch('/api/modules/skills', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newName.trim(),
          level: newLevel,
          targetMilestone: newMilestone.trim() || 'First production project',
          progress: newLevel === 'Beginner' ? 25 : newLevel === 'Intermediate' ? 50 : 75,
        }),
      });
      const created = await res.json();
      if (created?.id) {
        setSkills((prev) => [...prev, created]);
        setNewName('');
        setNewMilestone('');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLevelChange = async (id: string, nextLevel: string) => {
    const progressMap: Record<string, number> = {
      Beginner: 25,
      Intermediate: 50,
      Advanced: 75,
      Mastered: 100,
    };
    const newProgress = progressMap[nextLevel] || 50;

    setSkills((prev) =>
      prev.map((s) => (s.id === id ? { ...s, level: nextLevel, progress: newProgress } : s))
    );

    try {
      await fetch('/api/modules/skills', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, level: nextLevel, progress: newProgress }),
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteSkill = async (id: string) => {
    try {
      setSkills((prev) => prev.filter((s) => s.id !== id));
      await fetch(`/api/modules/skills?id=${id}`, { method: 'DELETE' });
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="w-full min-h-full p-6 lg:p-10 max-w-7xl mx-auto flex flex-col space-y-8 select-none">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
              <Cpu className="w-5 h-5 text-white" strokeWidth={1.75} />
            </div>
            <div>
              <h1 className="text-2xl font-display-modern font-bold tracking-tight text-white">
                Skills Roadmap
              </h1>
              <p className="text-xs font-mono text-zinc-400 uppercase tracking-widest">
                Technical Competence & Mastery Matrix
              </p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-3">
          <div className="px-3.5 py-1.5 rounded-lg bg-white/[0.05] border border-white/[0.08] text-xs font-mono">
            <span className="text-zinc-500">TOTAL SKILLS:</span>{' '}
            <span className="text-white font-semibold">{skills.length}</span>
          </div>
          <div className="px-3.5 py-1.5 rounded-lg bg-white/[0.05] border border-white/[0.08] text-xs font-mono">
            <span className="text-zinc-500">MASTERED:</span>{' '}
            <span className="text-emerald-400 font-semibold">
              {skills.filter((s) => s.level === 'Mastered').length}
            </span>
          </div>
        </div>
      </div>

      {/* Quick Add Bar */}
      <form
        onSubmit={handleAddSkill}
        className="flex flex-col sm:flex-row items-stretch gap-2.5 p-3 rounded-2xl bg-white/[0.03] border border-white/[0.08]"
      >
        <input
          type="text"
          placeholder="Add skill or craft... (e.g. Next.js 15, Rust, Distributed Systems)"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          className="flex-1 bg-transparent px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none"
        />

        <div className="flex items-center gap-2">
          <select
            value={newLevel}
            onChange={(e) => setNewLevel(e.target.value)}
            className="bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-zinc-300 focus:outline-none"
          >
            {LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>{lvl}</option>
            ))}
          </select>

          <input
            type="text"
            placeholder="Target milestone (e.g. Build Production SaaS)"
            value={newMilestone}
            onChange={(e) => setNewMilestone(e.target.value)}
            className="w-48 bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none"
          />

          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-white text-black font-semibold text-xs flex items-center gap-1.5 hover:bg-zinc-200 transition shrink-0"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Add Skill</span>
          </button>
        </div>
      </form>

      {/* Skills Grid */}
      <div className="flex-1">
        {loading ? (
          <div className="p-12 text-center text-xs font-mono text-zinc-500">
            Loading skills...
          </div>
        ) : skills.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-16 flex flex-col items-center justify-center text-center space-y-3">
            <Cpu className="w-8 h-8 text-zinc-600" strokeWidth={1.5} />
            <div className="text-sm font-semibold text-zinc-400">Zero skills tracked</div>
            <p className="text-xs font-mono text-zinc-600 max-w-sm">
              Register high-leverage skills above to structure your mastery roadmap.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {skills.map((skill) => (
              <div
                key={skill.id}
                className="p-5 rounded-2xl bg-white/[0.02] border border-white/[0.08] hover:border-white/20 transition space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-white">{skill.name}</h3>
                    {skill.targetMilestone && (
                      <div className="text-[11px] font-mono text-zinc-400 flex items-center gap-1.5 mt-1">
                        <Target className="w-3 h-3 text-zinc-500" />
                        <span>Milestone: {skill.targetMilestone}</span>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => handleDeleteSkill(skill.id)}
                    className="p-1.5 rounded text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition"
                    title="Delete skill"
                  >
                    <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                  </button>
                </div>

                {/* Level Selection Pills */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-zinc-500 uppercase">Tier</span>
                    <span
                      className={`font-semibold ${
                        skill.level === 'Mastered'
                          ? 'text-emerald-400'
                          : skill.level === 'Advanced'
                          ? 'text-sky-400'
                          : skill.level === 'Intermediate'
                          ? 'text-amber-400'
                          : 'text-zinc-400'
                      }`}
                    >
                      {skill.level}
                    </span>
                  </div>

                  <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-black/40 border border-white/[0.04]">
                    {LEVELS.map((lvl) => (
                      <button
                        key={lvl}
                        onClick={() => handleLevelChange(skill.id, lvl)}
                        className={`py-1 rounded-lg text-[10px] font-mono uppercase transition ${
                          skill.level === lvl
                            ? 'bg-white text-black font-semibold'
                            : 'text-zinc-500 hover:text-zinc-300'
                        }`}
                      >
                        {lvl.slice(0, 3)}
                      </button>
                    ))}
                  </div>

                  <div className="w-full h-1.5 rounded-full bg-white/[0.06] overflow-hidden mt-2">
                    <div
                      className="h-full bg-white rounded-full transition-all duration-300"
                      style={{ width: `${skill.progress}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

