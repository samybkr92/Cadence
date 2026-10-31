'use client';

import React, { useState, useEffect } from 'react';
import { X, Check, Trash2, Calendar, Tag, FileText, CheckCircle2 } from 'lucide-react';

interface SidePeekDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  itemType: string;
  item: any;
  onSave: (updatedItem: any) => void;
  onDelete?: (id: string) => void;
}

export const SidePeekDrawer: React.FC<SidePeekDrawerProps> = ({
  isOpen,
  onClose,
  title,
  itemType,
  item,
  onSave,
  onDelete,
}) => {
  const [formData, setFormData] = useState<any>({});

  useEffect(() => {
    if (item) {
      setFormData({ ...item });
    }
  }, [item]);

  if (!isOpen || !item) return null;

  const handleChange = (key: string, value: any) => {
    setFormData((prev: any) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm transition-opacity">
      <div className="relative w-full max-w-lg h-full bg-[#0d0d11] border-l border-white/10 shadow-2xl flex flex-col text-white font-sans animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/10 bg-black/40">
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-500 bg-white/5 px-2.5 py-1 rounded-md border border-white/10">
              {itemType} // PEEK
            </span>
            <span className="text-xs text-zinc-400 font-mono">
              ID: {String(item.id).slice(0, 8)}...
            </span>
          </div>
          <div className="flex items-center gap-2">
            {onDelete && (
              <button
                type="button"
                onClick={() => {
                  onDelete(item.id);
                  onClose();
                }}
                className="w-8 h-8 rounded-lg hover:bg-rose-500/20 text-zinc-400 hover:text-rose-400 flex items-center justify-center transition-colors"
                title="Delete item"
              >
                <Trash2 className="w-4 h-4" strokeWidth={1.75} />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-lg hover:bg-white/10 text-zinc-400 hover:text-white flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Title / Name */}
          <div>
            <label className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 block mb-1.5">
              Title / Name
            </label>
            <input
              type="text"
              value={formData.title ?? formData.name ?? formData.subject ?? ''}
              onChange={(e) => {
                const val = e.target.value;
                if (formData.title !== undefined) handleChange('title', val);
                else if (formData.name !== undefined) handleChange('name', val);
                else if (formData.subject !== undefined) handleChange('subject', val);
              }}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white focus:outline-none focus:border-white/30 font-medium"
              placeholder="Enter item title..."
            />
          </div>

          {/* Dynamic Fields based on Type */}
          {formData.category !== undefined && (
            <div>
              <label className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 block mb-1.5 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5" strokeWidth={1.75} /> Category
              </label>
              <input
                type="text"
                value={formData.category || ''}
                onChange={(e) => handleChange('category', e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-white/30"
              />
            </div>
          )}

          {formData.priority !== undefined && (
            <div>
              <label className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 block mb-1.5">
                Priority
              </label>
              <select
                value={formData.priority || 'Medium'}
                onChange={(e) => handleChange('priority', e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-black border border-white/10 text-xs text-white focus:outline-none focus:border-white/30"
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          )}

          {formData.amount !== undefined && (
            <div>
              <label className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 block mb-1.5">
                Amount ($)
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.amount || 0}
                onChange={(e) => handleChange('amount', parseFloat(e.target.value) || 0)}
                className="w-full px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-white/30"
              />
            </div>
          )}

          {formData.targetHours !== undefined && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 block mb-1.5">
                  Logged Hours
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={formData.hoursLogged || 0}
                  onChange={(e) => handleChange('hoursLogged', parseFloat(e.target.value) || 0)}
                  className="w-full px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-white/30"
                />
              </div>
              <div>
                <label className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 block mb-1.5">
                  Target Hours
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={formData.targetHours || 0}
                  onChange={(e) => handleChange('targetHours', parseFloat(e.target.value) || 0)}
                  className="w-full px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-white/30"
                />
              </div>
            </div>
          )}

          {formData.progressPct !== undefined && (
            <div>
              <div className="flex justify-between text-[11px] font-mono text-zinc-400 mb-1.5">
                <span>Progress</span>
                <span>{formData.progressPct || 0}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={formData.progressPct || 0}
                onChange={(e) => handleChange('progressPct', parseInt(e.target.value) || 0)}
                className="w-full accent-white"
              />
            </div>
          )}

          {formData.notes !== undefined && (
            <div>
              <label className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 block mb-1.5 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" strokeWidth={1.75} /> Detailed Notes & Markdown
              </label>
              <textarea
                rows={5}
                value={formData.notes || ''}
                onChange={(e) => handleChange('notes', e.target.value)}
                placeholder="Add subtasks, references, or notes..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-white/30 font-mono leading-relaxed"
              />
            </div>
          )}

          {formData.details !== undefined && (
            <div>
              <label className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 block mb-1.5">
                Details & Brainstorming
              </label>
              <textarea
                rows={5}
                value={formData.details || ''}
                onChange={(e) => handleChange('details', e.target.value)}
                placeholder="Expand on the concept..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-white/30 font-mono leading-relaxed"
              />
            </div>
          )}
        </form>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-white/10 bg-black/40 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-mono text-zinc-400 hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="px-5 py-2 rounded-xl bg-white text-black font-semibold text-xs flex items-center gap-2 hover:bg-zinc-200 transition-colors"
          >
            <CheckCircle2 className="w-4 h-4" strokeWidth={2} /> Save Changes
          </button>
        </div>
      </div>
    </div>
  );
};

