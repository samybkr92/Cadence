'use client';

import React, { useState } from 'react';
import {
  Award,
  Plus,
  Trash2,
  CheckCircle2,
} from 'lucide-react';
import { useCadenceModule } from '@/lib/useCadenceModule';
import { NotionTable } from '@/components/modules/NotionTable';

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
    <div className="w-full min-h-full p-6 lg:p-8 max-w-7xl mx-auto flex flex-col space-y-6">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-800/70 pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">
            Skills & Certifications
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Track technical capabilities, roadmaps, and certifications
          </p>
        </div>

        <div className="px-3 py-1 rounded-lg bg-zinc-900/60 border border-zinc-800/80 text-xs text-zinc-400">
          <span>Tracked: </span>
          <span className="font-medium text-zinc-100">{skills.length}</span>
        </div>
      </div>

      {/* Add Skill Bar */}
      <form
        onSubmit={handleAddSkill}
        className="p-3.5 rounded-xl bg-zinc-900/40 border border-zinc-800/80 space-y-3 shadow-sm"
      >
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-6">
            <label className="text-xs text-zinc-400 block mb-1">
              Skill or Certification
            </label>
            <input
              type="text"
              required
              placeholder="e.g. AWS Solutions Architect, Rust, Machine Learning..."
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full bg-zinc-800/60 border border-zinc-700/60 rounded-md px-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
            />
          </div>

          <div className="sm:col-span-3">
            <label className="text-xs text-zinc-400 block mb-1">
              Category
            </label>
            <select
              value={newType}
              onChange={(e) => setNewType(e.target.value)}
              className="w-full bg-zinc-800/60 border border-zinc-700/60 rounded-md px-3 py-1.5 text-xs text-zinc-200 focus:outline-none cursor-pointer"
            >
              <option value="Certification">Certification</option>
              <option value="Technical Skill">Technical Skill</option>
              <option value="Language">Language</option>
              <option value="Soft Skill">Soft Skill</option>
            </select>
          </div>

          <div className="sm:col-span-3">
            <label className="text-xs text-zinc-400 block mb-1">
              Target Date
            </label>
            <input
              type="text"
              placeholder="e.g. Q1 2027"
              value={newTargetDate}
              onChange={(e) => setNewTargetDate(e.target.value)}
              className="w-full bg-zinc-800/60 border border-zinc-700/60 rounded-md px-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
            />
          </div>
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="submit"
            className="px-3.5 py-1.5 rounded-md bg-zinc-100 text-zinc-950 font-medium text-xs hover:bg-white transition flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Add Skill</span>
          </button>
        </div>
      </form>

      {/* Skills Multi-View Database */}
      <div className="flex-1">
        <NotionTable<SkillItem>
          title="Skills"
          items={skills}
          groupByKey="type"
          groups={['Certification', 'Technical Skill', 'Language', 'Soft Skill']}
          onAddItem={() => {
            const inputEl = document.querySelector('input[placeholder*="AWS Solutions Architect"]') as HTMLInputElement;
            if (inputEl) inputEl.focus();
          }}
          onDeleteItem={deleteItem}
          emptyMessage="No skills planned yet. Add your first skill or certification above."
          columns={[
            {
              key: 'name',
              header: 'Skill / Certification',
              render: (skill) => (
                <div className="font-medium text-zinc-200 text-xs">
                  {skill.name}
                </div>
              ),
            },
            {
              key: 'type',
              header: 'Category',
              width: '140px',
              render: (skill) => (
                <span className="text-xs text-zinc-400">
                  {skill.type}
                </span>
              ),
            },
            {
              key: 'progressPct',
              header: 'Progress',
              width: '180px',
              render: (skill) => (
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-zinc-200 transition-all rounded-full"
                      style={{ width: `${skill.progressPct}%` }}
                    />
                  </div>
                  <span className="text-[11px] text-zinc-400 w-8 text-right font-mono">
                    {skill.progressPct}%
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleStepProgress(skill.id, 10)}
                      className="px-1.5 py-0.5 rounded text-[10px] bg-zinc-800 hover:bg-zinc-700 text-zinc-300"
                    >
                      +10
                    </button>
                  </div>
                </div>
              ),
            },
            {
              key: 'targetDate',
              header: 'Target Date',
              width: '120px',
              render: (skill) => (
                <span className="text-xs text-zinc-400">
                  {skill.targetDate || 'Flexible'}
                </span>
              ),
            },
          ]}
          renderCard={(skill) => (
            <div className="space-y-2">
              <div className="flex items-start justify-between">
                <span className="text-xs font-medium text-zinc-100">{skill.name}</span>
                <span className="text-[10px] text-zinc-400 bg-zinc-800 px-1.5 py-0.5 rounded">
                  {skill.type}
                </span>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] text-zinc-400">
                  <span>Progress</span>
                  <span className="font-mono">{skill.progressPct}%</span>
                </div>
                <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-zinc-200 rounded-full"
                    style={{ width: `${skill.progressPct}%` }}
                  />
                </div>
              </div>
              {skill.targetDate && (
                <div className="text-[11px] text-zinc-500 pt-1">
                  Target: {skill.targetDate}
                </div>
              )}
            </div>
          )}
        />
      </div>
    </div>
  );
}
