'use client';

import React, { useState } from 'react';
import { useCurrency } from '@/context/CurrencyContext';
import {
  ShoppingCart,
  Plus,
  Trash2,
  Check,
  ChevronDown,
  ChevronRight,
  Sparkles,
  Pencil,
  X,
} from 'lucide-react';
import { useCadenceModule } from '@/lib/useCadenceModule';
import { PageCover } from '@/components/notion/PageCover';
import { NotionBlockEditor } from '@/components/notion/NotionBlockEditor';

interface GroceryItem {
  id: string;
  name: string;
  estimatedPrice: number;
  completed: boolean;
  category: string;
  notes?: string;
  createdAt?: string;
}

const CATEGORY_SECTIONS = [
  { id: 'Fruit & vegetables', name: 'Fruit & vegetables', color: '#4ade80' },
  { id: 'Meat & fish', name: 'Meat & fish', color: '#fb7185' },
  { id: 'Dairy & eggs', name: 'Dairy & eggs', color: '#fde047' },
  { id: 'Bakery', name: 'Bakery', color: '#fb923c' },
  { id: 'Pantry', name: 'Pantry', color: '#f59e0b' },
  { id: 'Frozen', name: 'Frozen', color: '#38bdf8' },
  { id: 'Snacks', name: 'Snacks', color: '#f472b6' },
  { id: 'Drinks', name: 'Drinks', color: '#a78bfa' },
  { id: 'Household', name: 'Household', color: '#94a3b8' },
] as const;

// Map older category names to the current aisles
const LEGACY_CATEGORY: Record<string, string> = {
  'Produce & greens': 'Fruit & vegetables',
  'Meat & seafood': 'Meat & fish',
  'Eggs & dairy': 'Dairy & eggs',
  'Bakery & pantry': 'Bakery',
  'Sauces & condiments': 'Pantry',
  'Cans and chocolate': 'Pantry',
  Produce: 'Fruit & vegetables',
};

function normalizeGrocery(raw: any): GroceryItem {
  return {
    id: raw.id || `groc_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    name: raw.name || '',
    estimatedPrice: Number(raw.estimatedPrice ?? raw.price) || 0,
    completed: Boolean(raw.completed ?? raw.checked),
    category: LEGACY_CATEGORY[raw.category] || raw.category || 'Pantry',
    notes: raw.notes || '',
    createdAt: raw.createdAt,
  };
}

export default function GroceriesPage() {
  const { currency, formatCurrency } = useCurrency();
  const { items, loading, addItem, deleteItem, updateItem } = useCadenceModule<GroceryItem>('groceries', normalizeGrocery);

  // Expanded/collapsed state for each category
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  // Quick inline add inputs per category
  const [inlineInputs, setInlineInputs] = useState<Record<string, string>>({});
  // Inline editing state
  const [editing, setEditing] = useState<{ id: string; name: string; category: string; estimatedPrice: string } | null>(null);

  const toggleCollapse = (catId: string) => {
    setCollapsed((prev) => ({ ...prev, [catId]: !prev[catId] }));
  };

  const handleToggleItem = async (id: string, currentCompleted: boolean) => {
    await updateItem(id, { completed: !currentCompleted });
  };

  const handleSaveEdit = async () => {
    if (!editing || !editing.name.trim()) return;
    await updateItem(editing.id, {
      name: editing.name.trim(),
      category: editing.category,
      estimatedPrice: Math.max(0, Number(editing.estimatedPrice) || 0),
    });
    setEditing(null);
  };

  const handleInlineAdd = async (catName: string) => {
    const text = (inlineInputs[catName] || '').trim();
    if (!text) return;

    await addItem({
      name: text,
      category: catName,
      completed: false,
      estimatedPrice: 0,
    });

    setInlineInputs((prev) => ({ ...prev, [catName]: '' }));
  };

  const categoryNames = new Set<string>(CATEGORY_SECTIONS.map((c) => c.name.toLowerCase()));
  const totalItems = items.length;
  const completedItems = items.filter((i) => i.completed).length;

  const handleClearCompleted = () => {
    items.filter((i) => i.completed).forEach((i) => deleteItem(i.id));
  };

  return (
    <div className="w-full min-h-full p-4 sm:p-8 max-w-5xl mx-auto flex flex-col space-y-6">
      {/* Notion Cover Header */}
      <PageCover
        pageId="groceries"
        title="Groceries"
        subtitle="Your shopping list."
        coverGradient="from-[#2e1d15] via-[#1d1d23] to-[#121217]"
      >
        <div className="flex items-center gap-2">
          {completedItems > 0 && (
            <button
              type="button"
              onClick={handleClearCompleted}
              className="px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-rose-500/15 border border-white/[0.08] text-xs font-mono text-zinc-400 hover:text-rose-300 transition"
            >
              Clear done
            </button>
          )}
          <div className="px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-xs font-mono">
            <span className="text-zinc-400">Items: </span>
            <span className="text-emerald-400 font-bold">{completedItems}</span>
            <span className="text-zinc-600"> / </span>
            <span className="text-white font-bold">{totalItems}</span>
          </div>
        </div>
      </PageCover>

      {/* Notion Collapsible Colored Category Boxes */}
      <div className="space-y-4">
        {CATEGORY_SECTIONS.map((sec) => {
          const secItems = items.filter((i) => {
            const cat = (i.category || '').toLowerCase();
            if (cat === sec.name.toLowerCase()) return true;
            return sec.id === 'Pantry' && !categoryNames.has(cat);
          });
          const isCollapsed = Boolean(collapsed[sec.id]);

          return (
            <div
              key={sec.id}
              className="rounded-[22px] border overflow-hidden transition-all duration-200"
              style={{ background: `linear-gradient(160deg, ${sec.color}1a, ${sec.color}06 70%)`, borderColor: `${sec.color}26` }}
            >
              {/* Category Header Bar */}
              <div
                onClick={() => toggleCollapse(sec.id)}
                className="w-full px-5 py-3.5 flex items-center justify-between cursor-pointer select-none group"
              >
                <div className="flex items-center gap-3">
                  <span className="text-zinc-400 group-hover:text-white transition">
                    {isCollapsed ? (
                      <ChevronRight className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </span>
                  
                  <h3 className="text-base font-semibold tracking-tight" style={{ color: sec.color }}>
                    {sec.name}
                  </h3>
                </div>

                <div className="flex items-center gap-2 text-xs font-mono">
                  <span className="px-2 py-0.5 rounded-full bg-black/30 text-white/80 border border-white/10">
                    {secItems.filter((i) => i.completed).length} / {secItems.length}
                  </span>
                </div>
              </div>

              {/* Items List inside Category Box */}
              {!isCollapsed && (
                <div className="px-5 pb-4 pt-1 space-y-2 border-t border-white/5 bg-black/15">
                  {secItems.length === 0 ? (
                    <div className="py-2 text-xs font-mono text-white/40 italic">
                      Empty. Add an item below.
                    </div>
                  ) : (
                    secItems.map((item) => {
                      const isEditing = editing?.id === item.id;
                      if (isEditing && editing) {
                        return (
                          <div key={item.id} className="flex flex-wrap items-center gap-2 p-2 rounded-xl bg-black/40 border border-white/15">
                            <input
                              autoFocus
                              value={editing.name}
                              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleSaveEdit();
                                if (e.key === 'Escape') setEditing(null);
                              }}
                              className="flex-1 min-w-[140px] bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none"
                            />
                            <select
                              value={editing.category}
                              onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                              className="bg-zinc-900 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-zinc-200 focus:outline-none"
                            >
                              {CATEGORY_SECTIONS.map((c) => (
                                <option key={c.id} value={c.name} className="bg-zinc-900 text-white">{c.name}</option>
                              ))}
                            </select>
                            <input
                              type="number"
                              min="0"
                              step="0.5"
                              value={editing.estimatedPrice}
                              onChange={(e) => setEditing({ ...editing, estimatedPrice: e.target.value })}
                              placeholder={currency.symbol}
                              className="w-20 bg-black/50 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none"
                            />
                            <button type="button" onClick={handleSaveEdit} className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30" title="Save">
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button type="button" onClick={() => setEditing(null)} className="p-1.5 rounded-lg text-zinc-400 hover:text-white" title="Cancel">
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      }

                      return (
                        <div
                          key={item.id}
                          className="flex items-center justify-between py-1.5 px-2 rounded-lg hover:bg-black/25 transition group gap-2"
                        >
                          <label className="flex items-center gap-3 cursor-pointer flex-1 min-w-0 select-none">
                            <input
                              type="checkbox"
                              checked={item.completed}
                              onChange={() => handleToggleItem(item.id, item.completed)}
                              className="w-4 h-4 rounded border-white/30 bg-black/40 text-blue-500 focus:ring-0 cursor-pointer"
                            />
                            <span
                              className={`text-sm truncate transition ${
                                item.completed
                                  ? 'line-through text-white/40 font-normal'
                                  : 'text-white font-medium'
                              }`}
                            >
                              {item.name}
                            </span>
                            {item.estimatedPrice > 0 && (
                              <span className="text-[11px] font-mono text-zinc-400 tabular-nums shrink-0">
                                {formatCurrency(item.estimatedPrice)}
                              </span>
                            )}
                          </label>

                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 [@media(hover:none)]:opacity-100 transition shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                setEditing({
                                  id: item.id,
                                  name: item.name,
                                  category: item.category,
                                  estimatedPrice: String(item.estimatedPrice || ''),
                                })
                              }
                              className="p-1 text-white/40 hover:text-white rounded transition"
                              title="Edit item"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteItem(item.id)}
                              className="p-1 text-white/40 hover:text-rose-400 rounded transition"
                              title="Delete item"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}

                  {/* Inline Add Item Input */}
                  <div className="pt-2 flex items-center gap-2">
                    <input
                      type="text"
                      placeholder={`Add to ${sec.name}... (Press Enter)`}
                      value={inlineInputs[sec.name] || ''}
                      onChange={(e) =>
                        setInlineInputs((prev) => ({
                          ...prev,
                          [sec.name]: e.target.value,
                        }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleInlineAdd(sec.name);
                        }
                      }}
                      className="flex-1 bg-black/35 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white placeholder-white/30 focus:outline-none focus:border-white/30 font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => handleInlineAdd(sec.name)}
                      className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-mono text-xs flex items-center gap-1 transition"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Notion Block Customizer Section */}
      <NotionBlockEditor pageId="groceries" />
    </div>
  );
}
