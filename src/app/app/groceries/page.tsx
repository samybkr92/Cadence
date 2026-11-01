'use client';

import React, { useState } from 'react';
import { useCurrency } from '@/context/CurrencyContext';
import {
  ShoppingCart,
  Plus,
  Trash2,
  CheckSquare,
  Square,
  CreditCard,
  DollarSign,
  Tag,
  ArrowRight,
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
    <div className="w-full min-h-full p-6 lg:p-10 max-w-7xl mx-auto flex flex-col space-y-8">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
              <ShoppingCart className="w-5 h-5 text-white" strokeWidth={1.75} />
            </div>
            <div>
              <h1 className="text-2xl font-display-modern font-bold tracking-tight text-white">
                Groceries & Supplies
              </h1>
              <p className="text-xs font-mono text-zinc-400 uppercase tracking-widest">
                Procurement Checklist & Expense Projection
              </p>
            </div>
          </div>
        </div>

        {/* Telemetry Summary Cards */}
        <div className="flex items-center gap-3">
          <div className="px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-left">
            <div className="text-[10px] font-mono text-zinc-500 uppercase">ESTIMATED TOTAL</div>
            <div className="text-sm font-mono font-bold text-white">{formatCurrency(totalCost)}</div>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-left">
            <div className="text-[10px] font-mono text-zinc-500 uppercase">PENDING</div>
            <div className="text-sm font-mono font-bold text-amber-400">{formatCurrency(pendingCost)}</div>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-left">
            <div className="text-[10px] font-mono text-zinc-500 uppercase">BOUGHT</div>
            <div className="text-sm font-mono font-bold text-emerald-400">
              {completedCount} / {items.length}
            </div>
          </div>
        </div>
      </div>

      {/* Add Item Form */}
      <form
        onSubmit={handleAddItem}
        className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] space-y-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-6">
            <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">Item Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Greek Yogurt, Eggs, Organic Coffee..."
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-3">
            <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">
              Estimated Price ({currency.symbol})
            </label>
            <input
              type="number"
              step="any"
              placeholder="0.00"
              value={newPrice}
              onChange={(e) => setNewPrice(Number(e.target.value))}
              className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
            />
          </div>

          <div className="sm:col-span-3">
            <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">Category</label>
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-zinc-200 focus:outline-none"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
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
            <span>Add Item</span>
          </button>
        </div>
      </form>

      {/* Multi-View Groceries Database */}
      <div className="flex-1">
        <NotionTable<GroceryItem>
          title="Grocery Supplies Database"
          items={items}
          groupByKey="category"
          groups={['Produce', 'Protein', 'Dairy', 'Pantry', 'Beverages', 'Household']}
          onAddItem={() => {
            const el = document.querySelector('input[placeholder*="Greek Yogurt"]') as HTMLInputElement;
            if (el) el.focus();
          }}
          onDeleteItem={deleteItem}
          emptyMessage="Zero groceries logged. Type an item above or click + New row."
          columns={[
            {
              key: 'completed',
              header: 'Bought',
              width: '70px',
              render: (g) => (
                <button
                  onClick={() => handleToggleItem(g.id, g.completed)}
                  className="p-1 rounded text-zinc-400 hover:text-white transition"
                >
                  {g.completed ? (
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
              render: (g) => (
                <span
                  className={`font-medium ${
                    g.completed ? 'line-through text-zinc-500' : 'text-white'
                  }`}
                >
                  {g.name}
                </span>
              ),
            },
            {
              key: 'category',
              header: 'Aisle / Category',
              width: '140px',
              render: (g) => (
                <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-white/[0.06] text-zinc-400 border border-white/[0.08]">
                  {g.category}
                </span>
              ),
            },
            {
              key: 'estimatedPrice',
              header: 'Est. Price',
              width: '130px',
              render: (g) => (
                <span className="font-mono text-xs font-semibold text-zinc-200">
                  {formatCurrency(Number(g.estimatedPrice) || 0)}
                </span>
              ),
            },
          ]}
          renderCard={(g) => (
            <div className="space-y-2">
              <div className="flex items-start gap-2">
                <button
                  onClick={() => handleToggleItem(g.id, g.completed)}
                  className="mt-0.5 text-zinc-400 hover:text-white"
                >
                  {g.completed ? (
                    <CheckSquare className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Square className="w-4 h-4 text-zinc-600" />
                  )}
                </button>
                <span
                  className={`text-sm font-medium ${
                    g.completed ? 'line-through text-zinc-500' : 'text-white'
                  }`}
                >
                  {g.name}
                </span>
              </div>
              <div className="flex items-center justify-between pt-1 font-mono text-xs">
                <span className="text-[10px] text-zinc-500 uppercase">{g.category}</span>
                <span className="font-bold text-zinc-200">
                  {formatCurrency(Number(g.estimatedPrice) || 0)}
                </span>
              </div>
            </div>
          )}
        />
      </div>
    </div>
  );
}
