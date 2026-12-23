'use client';

import React, { useState } from 'react';
import {
  Compass,
  Plus,
  Trash2,
  Pencil,
  Check,
  X,
} from 'lucide-react';
import { useCadenceModule } from '@/lib/useCadenceModule';
import { PageCover } from '@/components/notion/PageCover';
import { NotionBlockEditor } from '@/components/notion/NotionBlockEditor';

interface PlanItem {
  id: string;
  title: string;
  horizon: string; // 'Next 6 Months' | '1-2 Years' | '3-5 Years'
  progressPct: number;
  milestonesJson?: string;
  createdAt?: string;
}

const HORIZONS = ['Next 6 Months', '1-2 Years', '3-5 Years'] as const;

function normalizePlan(raw: any): PlanItem {
  return {
    id: raw.id || `pln_${Date.now()}`,
    title: raw.title || raw.vision || 'Untitled Vision',
    horizon: raw.horizon || raw.timeframe || 'Next 6 Months',
    progressPct: Math.min(100, Math.max(0, Number(raw.progressPct ?? raw.progress) || 0)),
    milestonesJson: raw.milestonesJson || '[]',
    createdAt: raw.createdAt,
  };
}

export default function PlansPage() {
  const { items: plans, loading, addItem, deleteItem, updateItem } = useCadenceModule<PlanItem>('futureplans', normalizePlan);
  const [newTitle, setNewTitle] = useState<string>('');
  const [newHorizon, setNewHorizon] = useState<string>('Next 6 Months');
  const [editing, setEditing] = useState<PlanItem | null>(null);
  const titleRef = React.useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    const focus = () => titleRef.current?.focus();
    const onQuick = (e: Event) => {
      if ((e as CustomEvent).detail?.module === 'future') focus();
    };
    window.addEventListener('cadence:quick-create', onQuick);
    if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('quick') === '1') {
      setTimeout(focus, 50);
    }
    return () => window.removeEventListener('cadence:quick-create', onQuick);
  }, []);

  const handleAddPlan = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newTitle.trim()) return;

    await addItem({
      title: newTitle.trim(),
      horizon: newHorizon,
      progressPct: 0,
    });

    setNewTitle('');
  };

  const handleSaveEdit = async () => {
    if (!editing || !editing.title.trim()) return;
    await updateItem(editing.id, {
      title: editing.title.trim(),
      horizon: editing.horizon,
      progressPct: Math.min(100, Math.max(0, Number(editing.progressPct) || 0)),
    });
    setEditing(null);
  };

  const handleStepProgress = async (id: string, delta: number) => {
    const p = plans.find((item) => item.id === id);
    if (!p) return;
    const newPct = Math.min(100, Math.max(0, p.progressPct + delta));
    await updateItem(id, { progressPct: newPct });
  };

  return (
    <div className="w-full min-h-full p-4 sm:p-6 lg:p-10 max-w-7xl mx-auto flex flex-col space-y-8">
      {/* Notion Cover Header */}
      <PageCover
        pageId="plans"
        title="Plans"
        subtitle="Longer-term plans and milestones."
        coverGradient="from-[#1b2533] via-[#141b24] to-[#121217]"
      />

      {/* Add Plan Bar */}
      <form
        onSubmit={handleAddPlan}
        className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] space-y-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-8">
            <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">Vision / Trajectory</label>
            <input
              ref={titleRef}
              type="text"
              required
              placeholder="Vision or strategic initiative..."
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-4">
            <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">Time Horizon</label>
            <select
              value={newHorizon}
              onChange={(e) => setNewHorizon(e.target.value)}
              className="w-full bg-zinc-900 border border-white/10 rounded-lg px-3 py-2 text-xs text-zinc-200 focus:outline-none"
            >
              {HORIZONS.map((h) => (
                <option key={h} value={h}>{h}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex justify-end pt-2 border-t border-white/[0.04]">
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-white text-black font-semibold text-xs flex items-center gap-1.5 hover:bg-zinc-200 transition"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Add Horizon</span>
          </button>
        </div>
      </form>

      {/* Plans Grid */}
      <div className="flex-1">
        {loading && plans.length === 0 ? (
          <div className="p-12 text-center text-xs font-mono text-zinc-500">
            Loading plans...
          </div>
        ) : plans.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-16 flex flex-col items-center justify-center text-center space-y-3">
            <Compass className="w-8 h-8 text-zinc-600" strokeWidth={1.5} />
            <div className="text-sm font-semibold text-zinc-400">Zero future plans</div>
            <p className="text-xs font-mono text-zinc-600 max-w-sm">
              Formulate big life transitions and multi-year outcomes.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {plans.map((p) => {
              const isEditing = editing?.id === p.id && editing;
              if (isEditing) {
                return (
                  <div key={p.id} className="p-4 rounded-2xl bg-white/[0.05] border border-white/25 space-y-2.5">
                    <input
                      autoFocus
                      value={editing.title}
                      onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSaveEdit();
                        if (e.key === 'Escape') setEditing(null);
                      }}
                      className="w-full bg-black/50 border border-white/15 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-white focus:outline-none"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={editing.horizon}
                        onChange={(e) => setEditing({ ...editing, horizon: e.target.value })}
                        className="bg-zinc-900 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-zinc-200 focus:outline-none"
                      >
                        {HORIZONS.map((h) => (
                          <option key={h} value={h}>{h}</option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={editing.progressPct}
                        onChange={(e) => setEditing({ ...editing, progressPct: Number(e.target.value) })}
                        className="bg-black/50 border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none"
                      />
                    </div>
                    <div className="flex justify-end gap-1.5">
                      <button type="button" onClick={() => setEditing(null)} className="px-2.5 py-1 rounded-lg text-xs text-zinc-400 hover:text-white flex items-center gap-1">
                        <X className="w-3.5 h-3.5" /> Cancel
                      </button>
                      <button type="button" onClick={handleSaveEdit} className="px-3 py-1 rounded-lg bg-white text-black text-xs font-semibold flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> Save
                      </button>
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={p.id}
                  className="p-5 rounded-2xl bg-white/[0.02] border border-white/[0.08] hover:border-white/20 transition flex flex-col justify-between space-y-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-white/[0.06] text-zinc-400 border border-white/[0.08]">
                          {p.horizon}
                        </span>
                        <h3 className="text-base font-semibold text-white mt-1.5">{p.title}</h3>
                      </div>

                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => setEditing({ ...p })}
                          className="p-1.5 rounded text-zinc-500 hover:text-white hover:bg-white/10 transition"
                          title="Edit plan"
                        >
                          <Pencil className="w-3.5 h-3.5" strokeWidth={1.75} />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteItem(p.id)}
                          className="p-1.5 rounded text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition"
                          title="Delete plan"
                        >
                          <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                        </button>
                      </div>
                    </div>

                    <div className="mt-4 space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="text-zinc-500">Execution</span>
                        <span className="text-zinc-200">{p.progressPct}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-black/60 rounded-full overflow-hidden border border-white/[0.06]">
                        <div
                          className="h-full bg-white transition-all duration-300"
                          style={{ width: `${p.progressPct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/[0.04] flex items-center justify-end gap-1.5 font-mono text-xs">
                    <button
                      onClick={() => handleStepProgress(p.id, -10)}
                      className="px-2.5 py-1 rounded bg-white/[0.06] hover:bg-white/[0.12] text-zinc-300 transition"
                    >
                      -10%
                    </button>
                    <button
                      onClick={() => handleStepProgress(p.id, 10)}
                      className="px-2.5 py-1 rounded bg-white/[0.08] hover:bg-white text-zinc-300 hover:text-black font-semibold transition"
                    >
                      +10%
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Notion Block Customizer Section */}
      <NotionBlockEditor pageId="plans" />
    </div>
  );
}
