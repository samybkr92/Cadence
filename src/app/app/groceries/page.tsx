'use client';

import React, { useState } from 'react';
import { useCurrency } from '@/context/CurrencyContext';
import {
  ShoppingCart,
  Plus,
  Trash2,
  CheckSquare,
  Square,
} from 'lucide-react';
import { useCadenceModule } from '@/lib/useCadenceModule';
import { NotionTable } from '@/components/modules/NotionTable';

interface GroceryItem {
  id: string;
  name: string;
  estimatedPrice: number;
  completed: boolean;
  category: string;
  notes?: string;
  createdAt?: string;
}

const CATEGORIES = ['Produce', 'Protein', 'Dairy', 'Pantry', 'Household', 'Snacks'] as const;

function normalizeGrocery(raw: any): GroceryItem {
  return {
    id: raw.id || `groc_${Date.now()}`,
    name: raw.name || '',
    estimatedPrice: Number(raw.estimatedPrice ?? raw.price) || 0,
    completed: Boolean(raw.completed ?? raw.checked),
    category: raw.category || 'Produce',
    notes: raw.notes || '',
    createdAt: raw.createdAt,
  };
}

export default function GroceriesPage() {
  const { currency, formatCurrency } = useCurrency();
  const { items, loading, addItem, deleteItem, updateItem } = useCadenceModule<GroceryItem>('groceries', normalizeGrocery);
  const [newName, setNewName] = useState<string>('');
  const [newPrice, setNewPrice] = useState<number>(5);
  const [newCategory, setNewCategory] = useState<string>('Produce');

  const handleAddItem = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newName.trim()) return;

    await addItem({
      name: newName.trim(),
      estimatedPrice: Number(newPrice) || 0,
      completed: false,
      category: newCategory,
    });

    setNewName('');
  };

  const handleToggleItem = async (id: string, currentCompleted: boolean) => {
    await updateItem(id, { completed: !currentCompleted });
  };

  const totalCost = items.reduce((acc, item) => acc + (Number(item.estimatedPrice) || 0), 0);
  const pendingCost = items
    .filter((item) => !item.completed)
    .reduce((acc, item) => acc + (Number(item.estimatedPrice) || 0), 0);
  const completedCount = items.filter((item) => item.completed).length;

  return (
    <div className="w-full min-h-full p-6 lg:p-8 max-w-7xl mx-auto flex flex-col space-y-6">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-800/70 pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">
            Groceries
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Shopping checklist and estimated basket budget ({currency.code})
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-2">
          <div className="px-3 py-1.5 rounded-lg bg-zinc-900/60 border border-zinc-800/80 text-left">
            <div className="text-[11px] text-zinc-400">Total Est.</div>
            <div className="text-xs font-mono font-medium text-zinc-100">
              {formatCurrency(totalCost)}
            </div>
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-zinc-900/60 border border-zinc-800/80 text-left">
            <div className="text-[11px] text-zinc-400">Remaining</div>
            <div className="text-xs font-mono font-medium text-amber-400">
              {formatCurrency(pendingCost)}
            </div>
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-zinc-900/60 border border-zinc-800/80 text-left">
            <div className="text-[11px] text-zinc-400">Bought</div>
            <div className="text-xs font-mono font-medium text-emerald-400">
              {completedCount} / {items.length}
            </div>
          </div>
        </div>
      </div>

      {/* Add Item Form */}
      <form
        onSubmit={handleAddItem}
        className="p-3.5 rounded-xl bg-zinc-900/40 border border-zinc-800/80 space-y-3 shadow-sm"
      >
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
          <div className="sm:col-span-6">
            <input
              type="text"
              required
              placeholder="Item name (e.g. Sourdough bread, Almond milk)..."
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full bg-zinc-800/60 border border-zinc-700/60 rounded-md px-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
            />
          </div>

          <div className="sm:col-span-3">
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="w-full bg-zinc-800/60 border border-zinc-700/60 rounded-md px-3 py-1.5 text-xs text-zinc-200 focus:outline-none cursor-pointer"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <input
              type="number"
              step="any"
              placeholder="Est. Price"
              value={newPrice || ''}
              onChange={(e) => setNewPrice(parseFloat(e.target.value) || 0)}
              className="w-full bg-zinc-800/60 border border-zinc-700/60 rounded-md px-3 py-1.5 text-xs text-zinc-100 focus:outline-none focus:border-zinc-500 font-mono"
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

      {/* Groceries Multi-View Database */}
      <div className="flex-1">
        <NotionTable<GroceryItem>
          title="Groceries"
          items={items}
          groupByKey="category"
          groups={['Produce', 'Protein', 'Dairy', 'Pantry', 'Household', 'Snacks']}
          onAddItem={() => {
            const inputEl = document.querySelector('input[placeholder*="Sourdough bread"]') as HTMLInputElement;
            if (inputEl) inputEl.focus();
          }}
          onDeleteItem={deleteItem}
          emptyMessage="No groceries on your list yet. Add items above."
          columns={[
            {
              key: 'completed',
              header: 'Bought',
              width: '60px',
              render: (item) => (
                <button
                  onClick={() => handleToggleItem(item.id, item.completed)}
                  className="p-1 rounded text-zinc-400 hover:text-zinc-200 transition"
                >
                  {item.completed ? (
                    <CheckSquare className="w-4 h-4 text-emerald-400" strokeWidth={2} />
                  ) : (
                    <Square className="w-4 h-4 text-zinc-600" strokeWidth={2} />
                  )}
                </button>
              ),
            },
            {
              key: 'name',
              header: 'Item',
              render: (item) => (
                <span
                  className={`text-xs ${
                    item.completed ? 'line-through text-zinc-500' : 'text-zinc-200 font-medium'
                  }`}
                >
                  {item.name}
                </span>
              ),
            },
            {
              key: 'category',
              header: 'Aisle',
              width: '130px',
              render: (item) => (
                <span className="text-xs text-zinc-400 bg-zinc-800/60 px-2 py-0.5 rounded">
                  {item.category}
                </span>
              ),
            },
            {
              key: 'estimatedPrice',
              header: 'Price',
              width: '120px',
              render: (item) => (
                <span className="text-xs font-mono text-zinc-300">
                  {formatCurrency(item.estimatedPrice)}
                </span>
              ),
            },
          ]}
          renderCard={(item) => (
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleToggleItem(item.id, item.completed)}
                  className="text-zinc-500 hover:text-zinc-300"
                >
                  {item.completed ? (
                    <CheckSquare className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Square className="w-3.5 h-3.5" />
                  )}
                </button>
                <span
                  className={`text-xs ${
                    item.completed ? 'line-through text-zinc-500' : 'text-zinc-100 font-medium'
                  }`}
                >
                  {item.name}
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-zinc-400 pt-1">
                <span>{item.category}</span>
                <span className="font-mono">{formatCurrency(item.estimatedPrice)}</span>
              </div>
            </div>
          )}
        />
      </div>
    </div>
  );
}
