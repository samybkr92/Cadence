'use client';

import React, { useState } from 'react';
import {
  Award,
  Plus,
  Trash2,
  CheckCircle2,
  TrendingUp,
  Layers,
  Sparkles,
} from 'lucide-react';
import { useCadenceModule } from '@/lib/useCadenceModule';

interface SkillItem {
  id: string;
  name: string;
  type: string; // 'Certification' | 'Skill'
  targetDate?: string | null;
  progressPct: number;
  milestonesJson?: string;
  createdAt?: string;
}

function normalizeSkill(raw: any): SkillItem {
  return {
    id: raw.id || `skl_${Date.now()}`,
    name: raw.name || 'Untitled Skill',
    type: raw.type || raw.level || 'Certification',
    targetDate: raw.targetDate || raw.targetMilestone || null,
    progressPct: Math.min(100, Math.max(0, Number(raw.progressPct ?? raw.progress) || 0)),
    milestonesJson: raw.milestonesJson || '[]',
    createdAt: raw.createdAt,
  };
}

export default function SkillsPage() {
  const { items: skills, loading, addItem, deleteItem, updateItem } = useCadenceModule<SkillItem>('skills', normalizeSkill);
  const [newName, setNewName] = useState<string>('');
  const [newType, setNewType] = useState<string>('Certification');
  const [newTargetDate, setNewTargetDate] = useState<string>('');

  const handleAddSkill = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newName.trim()) return;

    await addItem({
      name: newName.trim(),
      type: newType,
      targetDate: newTargetDate.trim() || null,
      progressPct: 0,
    });

    setNewName('');
    setNewTargetDate('');
  };

  const handleStepProgress = async (id: string, delta: number) => {
    const sk = skills.find((item) => item.id === id);
    if (!sk) return;
    const newPct = Math.min(100, Math.max(0, sk.progressPct + delta));
    await updateItem(id, { progressPct: newPct });
  };

  return (
    <div className="w-full min-h-full p-6 lg:p-10 max-w-7xl mx-auto flex flex-col space-y-8">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
              <Award className="w-5 h-5 text-white" strokeWidth={1.75} />
            </div>
            <div>
              <h1 className="text-2xl font-display-modern font-bold tracking-tight text-white">
                Skills & Certifications
              </h1>
              <p className="text-xs font-mono text-zinc-400 uppercase tracking-widest">
                Future Technical Mastery & Credentials
              </p>
            </div>
          </div>
        </div>

        <div className="px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-left">
          <div className="text-[10px] font-mono text-zinc-500 uppercase">ACTIVE ROADMAPS</div>
          <div className="text-sm font-mono font-bold text-white">{skills.length} tracked</div>
        </div>
      </div>

      {/* Add Skill Bar */}
      <form
        onSubmit={handleAddSkill}
        className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] space-y-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-6">
            <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">
              Skill / Certification Title
            </label>
            <input
              type="text"
              required
              placeholder="e.g. AWS Solutions Architect, Rust Systems, Machine Learning..."
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-3">
            <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">Type</label>
            <select
              value={newType}
              onChange={(e) => setNewType(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-zinc-200 focus:outline-none"
            >
              <option value="Certification">Certification</option>
              <option value="Skill">Technical Skill</option>
              <option value="Language">Language</option>
            </select>
          </div>

          <div className="sm:col-span-3">
            <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">Target Date</label>
            <input
              type="text"
              placeholder="e.g. Q1 2027"
              value={newTargetDate}
              onChange={(e) => setNewTargetDate(e.target.value)}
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
            <span>Add Roadmap</span>
          </button>
        </div>
      </form>

      {/* Skills Grid */}
      <div className="flex-1">
        {loading && skills.length === 0 ? (
          <div className="p-12 text-center text-xs font-mono text-zinc-500">
            Loading skills...
          </div>
        ) : skills.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-16 flex flex-col items-center justify-center text-center space-y-3">
            <Award className="w-8 h-8 text-zinc-600" strokeWidth={1.5} />
            <div className="text-sm font-semibold text-zinc-400">Zero skills planned</div>
            <p className="text-xs font-mono text-zinc-600 max-w-sm">
              Design your long-term career competency by logging credentials and capabilities.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {skills.map((sk) => (
              <div
                key={sk.id}
                className="p-5 rounded-2xl bg-white/[0.02] border border-white/[0.08] hover:border-white/20 transition flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-white/[0.06] text-zinc-400 border border-white/[0.08]">
                          {sk.type}
                        </span>
                        {sk.targetDate && (
                          <span className="text-[10px] font-mono text-zinc-500">{sk.targetDate}</span>
                        )}
                      </div>
                      <h3 className="text-base font-semibold text-white mt-1.5">{sk.name}</h3>
                    </div>

                    <button
                      onClick={() => deleteItem(sk.id)}
                      className="p-1.5 rounded text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition"
                      title="Delete skill"
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                    </button>
                  </div>

                  <div className="mt-4 space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-zinc-500">Mastery</span>
                      <span className="text-zinc-200">{sk.progressPct}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-black/60 rounded-full overflow-hidden border border-white/[0.06]">
                      <div
                        className="h-full bg-white transition-all duration-300"
                        style={{ width: `${sk.progressPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/[0.04] flex items-center justify-end gap-1.5 font-mono text-xs">
                  <button
                    onClick={() => handleStepProgress(sk.id, -10)}
                    className="px-2.5 py-1 rounded bg-white/[0.06] hover:bg-white/[0.12] text-zinc-300 transition"
                  >
                    -10%
                  </button>
                  <button
                    onClick={() => handleStepProgress(sk.id, 10)}
                    className="px-2.5 py-1 rounded bg-white/[0.08] hover:bg-white text-zinc-300 hover:text-black font-semibold transition"
                  >
                    +10%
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
