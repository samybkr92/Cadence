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
  {
    id: 'Sauces & condiments',
    name: 'Sauces & condiments',
    icon: '🥛',
    bgColor: 'bg-[#3d271b]',
    borderColor: 'border-[#5c3c2a]',
    textColor: 'text-[#e8cbb8]',
  },
  {
    id: 'Cans and chocolate',
    name: 'Cans and chocolate',
    icon: '🥫',
    bgColor: 'bg-[#3f2e24]',
    borderColor: 'border-[#5f4637]',
    textColor: 'text-[#ecd6c8]',
  },
  {
    id: 'Drinks',
    name: 'Drinks',
    icon: '💧',
    bgColor: 'bg-[#3b2131]',
    borderColor: 'border-[#5f334e]',
    textColor: 'text-[#f2cbe5]',
  },
  {
    id: 'Eggs & dairy',
    name: 'Eggs & dairy',
    icon: '🥚',
    bgColor: 'bg-[#38331d]',
    borderColor: 'border-[#59512e]',
    textColor: 'text-[#ede7c7]',
  },
  {
    id: 'Meat & seafood',
    name: 'Meat & seafood',
    icon: '🍗',
    bgColor: 'bg-[#3d1f1f]',
    borderColor: 'border-[#623232]',
    textColor: 'text-[#f1cccc]',
  },
  {
    id: 'Produce & greens',
    name: 'Produce & greens',
    icon: '🥬',
    bgColor: 'bg-[#1b3323]',
    borderColor: 'border-[#2f553b]',
    textColor: 'text-[#cbe7d3]',
  },
  {
    id: 'Bakery & pantry',
    name: 'Bakery & pantry',
    icon: '🍞',
    bgColor: 'bg-[#3a2d1a]',
    borderColor: 'border-[#5a4629]',
    textColor: 'text-[#ecd9be]',
  },
] as const;

function normalizeGrocery(raw: any): GroceryItem {
  return {
    id: raw.id || `groc_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    name: raw.name || '',
    estimatedPrice: Number(raw.estimatedPrice ?? raw.price) || 0,
    completed: Boolean(raw.completed ?? raw.checked),
    category: raw.category || 'Sauces & condiments',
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

  const toggleCollapse = (catId: string) => {
    setCollapsed((prev) => ({ ...prev, [catId]: !prev[catId] }));
  };

  const handleToggleItem = async (id: string, currentCompleted: boolean) => {
    await updateItem(id, { completed: !currentCompleted });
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

  const totalItems = items.length;
  const completedItems = items.filter((i) => i.completed).length;
  const pendingItems = totalItems - completedItems;

  return (
    <div className="w-full min-h-full p-4 sm:p-8 max-w-5xl mx-auto flex flex-col space-y-6">
      {/* Notion Cover Header */}
      <PageCover
        pageId="groceries"
        title="Groceries & Pantry"
        subtitle="Organized pantry & market shopping checklist"
        icon="🛒"
        coverGradient="from-[#2e1d15] via-[#1d1d23] to-[#121217]"
        quote="“Eat clean, fuel your body, and stay organized.”"
      >
        <div className="flex items-center gap-2">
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
          const secItems = items.filter(
            (i) => (i.category || '').toLowerCase() === sec.name.toLowerCase()
          );
          const isCollapsed = Boolean(collapsed[sec.id]);

          return (
            <div
              key={sec.id}
              className={`rounded-2xl ${sec.bgColor} border ${sec.borderColor} shadow-lg overflow-hidden transition-all duration-200`}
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
                  <span className="text-lg">{sec.icon}</span>
                  <h3 className={`text-base font-bold tracking-tight ${sec.textColor}`}>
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
                    secItems.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between py-1.5 px-2 rounded-lg hover:bg-black/25 transition group"
                      >
                        <label className="flex items-center gap-3 cursor-pointer flex-1 select-none">
                          <input
                            type="checkbox"
                            checked={item.completed}
                            onChange={() => handleToggleItem(item.id, item.completed)}
                            className="w-4 h-4 rounded border-white/30 bg-black/40 text-blue-500 focus:ring-0 cursor-pointer"
                          />
                          <span
                            className={`text-sm transition ${
                              item.completed
                                ? 'line-through text-white/40 font-normal'
                                : 'text-white font-medium'
                            }`}
                          >
                            {item.name}
                          </span>
                        </label>

                        <button
                          onClick={() => deleteItem(item.id)}
                          className="opacity-0 group-hover:opacity-100 p-1 text-white/40 hover:text-rose-400 rounded transition"
                          title="Delete item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))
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
