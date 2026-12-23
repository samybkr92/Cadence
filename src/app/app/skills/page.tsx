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
  ExternalLink,
  Calendar,
  Check,
  Pencil,
  X,
} from 'lucide-react';
import { useCadenceModule } from '@/lib/useCadenceModule';
import { PageCover } from '@/components/notion/PageCover';
import { NotionBlockEditor } from '@/components/notion/NotionBlockEditor';

interface SkillItem {
  id: string;
  name: string;
  type: string; // 'Certification' | 'Tech Skill' | 'Course'
  provider: string; // 'AWS' | 'Coursera' | 'Linux Foundation' | 'Self-Taught'
  targetDate: string;
  progressPct: number;
  status: 'Not started' | 'In progress' | 'Completed';
  credentialUrl?: string;
}

function normalizeSkill(raw: any): SkillItem {
  const pct = Math.min(100, Math.max(0, Number(raw.progressPct ?? raw.progress) || 0));
  let status: 'Not started' | 'In progress' | 'Completed' = 'In progress';
  if (pct === 100) status = 'Completed';
  else if (pct === 0) status = 'Not started';

  return {
    id: raw.id || `skl_${Date.now()}`,
    name: raw.name || 'Untitled Skill',
    type: raw.type || 'Certification',
    provider: raw.provider || 'Technical Curriculum',
    targetDate: raw.targetDate || 'Summer 2026',
    progressPct: pct,
    status: raw.status || status,
    credentialUrl: raw.credentialUrl || '',
  };
}

export default function SkillsCertificationsPage() {
  const { items: skills, loading, addItem, deleteItem, updateItem } = useCadenceModule<SkillItem>(
    'skills',
    normalizeSkill
  );

  const [viewMode, setViewMode] = useState<'gallery' | 'table'>('gallery');
  const [filterType, setFilterType] = useState<string>('All');
  const [editingSkill, setEditingSkill] = useState<SkillItem | null>(null);

  // Input states
  const [newName, setNewName] = useState<string>('');
  const [newType, setNewType] = useState<string>('Certification');
  const [newProvider, setNewProvider] = useState<string>('');
  const [newTargetDate, setNewTargetDate] = useState<string>('');
  const nameRef = React.useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    const focus = () => nameRef.current?.focus();
    const onQuick = (e: Event) => {
      if ((e as CustomEvent).detail?.module === 'skill') focus();
    };
    window.addEventListener('cadence:quick-create', onQuick);
    if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('quick') === '1') {
      setTimeout(focus, 50);
    }
    return () => window.removeEventListener('cadence:quick-create', onQuick);
  }, []);

  const handleAddSkill = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newName.trim()) return;

    await addItem({
      name: newName.trim(),
      type: newType,
      provider: newProvider.trim() || 'Self-Paced',
      targetDate: newTargetDate.trim() || 'Flexible',
      progressPct: 0,
      status: 'Not started',
    });

    setNewName('');
    setNewProvider('');
    setNewTargetDate('');
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSkill || !editingSkill.name.trim()) return;
    const pct = Math.min(100, Math.max(0, Number(editingSkill.progressPct) || 0));
    const status: SkillItem['status'] = pct === 100 ? 'Completed' : pct === 0 ? 'Not started' : 'In progress';
    await updateItem(editingSkill.id, {
      name: editingSkill.name.trim(),
      type: editingSkill.type,
      provider: editingSkill.provider.trim() || 'Self-Paced',
      targetDate: editingSkill.targetDate.trim() || 'Flexible',
      credentialUrl: editingSkill.credentialUrl?.trim() || '',
      progressPct: pct,
      status,
    });
    setEditingSkill(null);
  };

  const handleStepProgress = async (id: string, delta: number) => {
    const sk = skills.find((item) => item.id === id);
    if (!sk) return;
    const newPct = Math.min(100, Math.max(0, sk.progressPct + delta));
    const newStatus = newPct === 100 ? 'Completed' : newPct === 0 ? 'Not started' : 'In progress';
    await updateItem(id, { progressPct: newPct, status: newStatus });
  };

  const filteredSkills = filterType === 'All' ? skills : skills.filter((s) => s.type === filterType);
  const completedCount = skills.filter((s) => s.progressPct === 100).length;

  return (
    <div className="w-full min-h-full p-4 sm:p-6 lg:p-10 max-w-7xl mx-auto flex flex-col space-y-8">
      {/* Notion Cover Banner */}
      <PageCover
        pageId="skills"
        title="Skills"
        subtitle="Skills and certifications in progress."
        coverGradient="from-[#132238] via-[#101b2a] to-[#121216]"
      />

      {/* Top Action Bar & Filter Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
        {/* Views */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewMode('gallery')}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono transition ${
              viewMode === 'gallery'
                ? 'bg-white/10 text-white font-semibold'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Gallery Cards
          </button>
          <button
            onClick={() => setViewMode('table')}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono transition ${
              viewMode === 'table'
                ? 'bg-white/10 text-white font-semibold'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Table
          </button>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto">
          {['All', 'Certification', 'Tech Skill', 'Course'].map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`px-3 py-1 rounded-lg text-xs font-mono transition shrink-0 ${
                filterType === type
                  ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                  : 'bg-white/[0.03] text-zinc-400 hover:text-white'
              }`}
            >
              {type}
            </button>
          ))}
          <span className="text-xs font-mono text-zinc-500 ml-2 whitespace-nowrap">
            {completedCount}/{skills.length} mastered
          </span>
        </div>
      </div>

      {/* Quick Add Form */}
      <form
        onSubmit={handleAddSkill}
        className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] flex flex-col lg:flex-row gap-3"
      >
        <input
          ref={nameRef}
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="+ Add a skill, credential, or roadmap..."
          className="flex-1 min-w-0 bg-transparent px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:outline-none"
        />
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={newType}
            onChange={(e) => setNewType(e.target.value)}
            className="bg-[#18181c] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-zinc-200 focus:outline-none"
          >
            <option value="Certification">Certification</option>
            <option value="Tech Skill">Tech Skill</option>
            <option value="Course">Course</option>
          </select>
          <input
            type="text"
            value={newProvider}
            onChange={(e) => setNewProvider(e.target.value)}
            placeholder="Provider / Platform (optional)"
            className="w-full sm:w-48 bg-[#18181c] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-zinc-200 focus:outline-none"
          />
          <input
            type="text"
            value={newTargetDate}
            onChange={(e) => setNewTargetDate(e.target.value)}
            placeholder="Target date (optional)"
            className="w-36 bg-[#18181c] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-zinc-200 focus:outline-none"
          />
          <button
            type="submit"
            className="px-4 py-1.5 rounded-lg bg-white text-black hover:bg-zinc-200 text-xs font-semibold font-mono transition shrink-0"
          >
            Add
          </button>
        </div>
      </form>

      {/* Gallery View */}
      {viewMode === 'gallery' ? (
        filteredSkills.length === 0 ? (
          <div className="py-16 text-center text-zinc-500 font-mono text-xs rounded-2xl border border-dashed border-white/10 bg-white/[0.01]">
            No skills or roadmaps planned yet. Use the form above to add a skill, certification, or course.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredSkills.map((skill) => (
              <div
                key={skill.id}
                className="p-5 rounded-2xl bg-[#131317] border border-white/[0.08] hover:border-white/[0.18] transition shadow-md flex flex-col justify-between space-y-4 group"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-mono border bg-blue-500/10 text-blue-300 border-blue-500/20">
                      <span>{skill.type}</span>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 [@media(hover:none)]:opacity-100 transition">
                      <button
                        type="button"
                        onClick={() => setEditingSkill({ ...skill })}
                        className="text-zinc-500 hover:text-white transition"
                        title="Edit skill"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteItem(skill.id)}
                        className="text-zinc-500 hover:text-rose-400 transition"
                        title="Delete skill"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <h3 className="text-base font-semibold text-white mt-3 group-hover:text-blue-300 transition line-clamp-2">
                    {skill.name}
                  </h3>
                  <p className="text-xs font-mono text-zinc-400 mt-1">{skill.provider}</p>
                  <p className="text-[11px] font-mono text-zinc-500 mt-0.5">Target: {skill.targetDate}</p>
                </div>

                {/* Progress Bar & Step Controls */}
                <div className="space-y-2 pt-3 border-t border-white/[0.05]">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-zinc-400">Mastery Progress</span>
                    <span
                      className={`font-bold ${
                        skill.progressPct === 100 ? 'text-emerald-400' : 'text-blue-400'
                      }`}
                    >
                      {skill.progressPct}%
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-zinc-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        skill.progressPct === 100
                          ? 'bg-emerald-400'
                          : 'bg-gradient-to-r from-blue-500 to-cyan-400'
                      }`}
                      style={{ width: `${skill.progressPct}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <button
                      onClick={() => handleStepProgress(skill.id, -10)}
                      className="px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-[10px] font-mono text-zinc-400"
                    >
                      -10%
                    </button>
                    <button
                      onClick={() => handleStepProgress(skill.id, 10)}
                      className="px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-[10px] font-mono text-zinc-300"
                    >
                      +10%
                    </button>
                    <button
                      onClick={() => handleStepProgress(skill.id, 100 - skill.progressPct)}
                      className="px-2 py-1 rounded bg-emerald-500/20 hover:bg-emerald-500/30 text-[10px] font-mono text-emerald-300"
                    >
                      ✓ Complete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        /* Table View */
        <div className="border border-white/[0.08] rounded-xl overflow-hidden bg-[#101013]">
          <div className="grid grid-cols-12 gap-3 px-4 py-2.5 bg-white/[0.02] border-b border-white/[0.08] text-[11px] font-mono text-zinc-400">
            <div className="col-span-5">Name & Provider</div>
            <div className="col-span-2">Type</div>
            <div className="col-span-2">Target Date</div>
            <div className="col-span-2">Progress</div>
            <div className="col-span-1 text-right"></div>
          </div>

          <div className="divide-y divide-white/[0.05]">
            {filteredSkills.length === 0 ? (
              <div className="py-12 text-center text-zinc-500 font-mono text-xs">
                No skills or roadmaps tracked yet. Add one above.
              </div>
            ) : (
              filteredSkills.map((skill) => (
                <div
                  key={skill.id}
                  className="grid grid-cols-12 gap-3 px-4 py-3 items-center hover:bg-white/[0.02] transition group"
                >
                  <div className="col-span-5">
                    <div className="text-sm font-medium text-white">{skill.name}</div>
                    <div className="text-[11px] font-mono text-zinc-500">{skill.provider}</div>
                  </div>
                  <div className="col-span-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-blue-500/10 text-blue-300 border border-blue-500/20">
                      {skill.type}
                    </span>
                  </div>
                  <div className="col-span-2 text-xs font-mono text-zinc-400">{skill.targetDate}</div>
                  <div className="col-span-2">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                        <div
                          className="h-full bg-blue-400 rounded-full"
                          style={{ width: `${skill.progressPct}%` }}
                        />
                      </div>
                      <span className="text-xs font-mono text-zinc-400">{skill.progressPct}%</span>
                    </div>
                  </div>
                  <div className="col-span-1 text-right">
                    <div className="inline-flex items-center gap-1 opacity-0 group-hover:opacity-100 [@media(hover:none)]:opacity-100 transition">
                      <button
                        type="button"
                        onClick={() => setEditingSkill({ ...skill })}
                        className="text-zinc-500 hover:text-white transition"
                        title="Edit skill"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteItem(skill.id)}
                        className="text-zinc-500 hover:text-rose-400 transition"
                        title="Delete skill"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {editingSkill && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setEditingSkill(null)}
        >
          <form
            onSubmit={handleSaveEdit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-[#14141a] border border-white/15 p-5 space-y-3 shadow-2xl text-xs"
          >
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <h3 className="text-sm font-semibold text-white">Edit Skill / Certification</h3>
              <button type="button" onClick={() => setEditingSkill(null)} className="text-zinc-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <label className="block space-y-1">
              <span className="text-zinc-400">Name</span>
              <input
                autoFocus
                required
                value={editingSkill.name}
                onChange={(e) => setEditingSkill({ ...editingSkill, name: e.target.value })}
                className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-zinc-400">Type</span>
                <select
                  value={editingSkill.type}
                  onChange={(e) => setEditingSkill({ ...editingSkill, type: e.target.value })}
                  className="w-full bg-zinc-900 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none"
                >
                  <option value="Certification">Certification</option>
                  <option value="Tech Skill">Tech Skill</option>
                  <option value="Course">Course</option>
                </select>
              </label>
              <label className="block space-y-1">
                <span className="text-zinc-400">Progress (%)</span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={editingSkill.progressPct}
                  onChange={(e) => setEditingSkill({ ...editingSkill, progressPct: Number(e.target.value) })}
                  className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none"
                />
              </label>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-zinc-400">Provider</span>
                <input
                  value={editingSkill.provider}
                  onChange={(e) => setEditingSkill({ ...editingSkill, provider: e.target.value })}
                  className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-zinc-400">Target date</span>
                <input
                  value={editingSkill.targetDate}
                  onChange={(e) => setEditingSkill({ ...editingSkill, targetDate: e.target.value })}
                  className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none"
                />
              </label>
            </div>
            <label className="block space-y-1">
              <span className="text-zinc-400">Credential / Resource URL</span>
              <input
                value={editingSkill.credentialUrl || ''}
                onChange={(e) => setEditingSkill({ ...editingSkill, credentialUrl: e.target.value })}
                placeholder="https://..."
                className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none"
              />
            </label>
            <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
              <button type="button" onClick={() => setEditingSkill(null)} className="px-3 py-1.5 text-zinc-400 hover:text-white">
                Cancel
              </button>
              <button type="submit" className="px-4 py-1.5 rounded-xl bg-white text-black font-semibold hover:bg-zinc-200">
                Save changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Notion Block Customizer Section */}
      <NotionBlockEditor pageId="skills" />
    </div>
  );
}
