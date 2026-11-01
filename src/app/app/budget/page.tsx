'use client';

import React, { useState } from 'react';
import { useCurrency } from '@/context/CurrencyContext';
import {
  Wallet,
  Plus,
  Trash2,
  TrendingUp,
  TrendingDown,
} from 'lucide-react';
import { useCadenceModule } from '@/lib/useCadenceModule';
import { NotionTable } from '@/components/modules/NotionTable';

interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: string; // 'Income' | 'Expense'
  category: string;
  date: string;
  notes?: string;
  createdAt?: string;
}

const CATEGORIES = ['Food', 'Housing', 'Tech', 'Fuel', 'Investments', 'Income', 'Misc'] as const;

function normalizeTransaction(raw: any): Transaction {
  const tType = raw.type ? (raw.type.toLowerCase() === 'income' ? 'Income' : 'Expense') : 'Expense';
  return {
    id: raw.id || `tx_${Date.now()}`,
    description: raw.description || raw.title || 'Untitled',
    amount: Number(raw.amount) || 0,
    type: tType,
    category: raw.category || 'Misc',
    date: raw.date || new Date().toISOString().split('T')[0],
    notes: raw.notes || '',
    createdAt: raw.createdAt,
  };
}

export default function BudgetPage() {
  const { currency, formatCurrency } = useCurrency();
  const { items: transactions, loading, addItem, deleteItem } = useCadenceModule<Transaction>('money', normalizeTransaction);
  const [filterType, setFilterType] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Input states
  const [newDesc, setNewDesc] = useState<string>('');
  const [newAmount, setNewAmount] = useState<number>(50);
  const [newType, setNewType] = useState<string>('Expense');
  const [newCategory, setNewCategory] = useState<string>('Food');

  const handleAddTransaction = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newDesc.trim()) return;

    await addItem({
      description: newDesc.trim(),
      amount: Number(newAmount) || 0,
      type: newType,
      category: newCategory,
      date: new Date().toISOString().split('T')[0],
    });

    setNewDesc('');
  };

  const totalIncome = transactions
    .filter((t) => t.type === 'Income')
    .reduce((acc, t) => acc + (Number(t.amount) || 0), 0);

  const totalExpense = transactions
    .filter((t) => t.type === 'Expense')
    .reduce((acc, t) => acc + (Number(t.amount) || 0), 0);

  const netSavings = totalIncome - totalExpense;

  const filtered = transactions.filter((t) => {
    const matchesType = filterType === 'All' ? true : t.type === filterType;
    const matchesSearch = (t.description || '').toLowerCase().includes((searchQuery || '').toLowerCase());
    return matchesType && matchesSearch;
  });

  return (
    <div className="w-full min-h-full p-6 lg:p-8 max-w-7xl mx-auto flex flex-col space-y-6">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-800/70 pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">
            Budget & Expenses
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Track income, expenses, and cash flow in {currency.code}
          </p>
        </div>

        {/* Financial Summary */}
        <div className="grid grid-cols-3 gap-2">
          <div className="px-3 py-1.5 rounded-lg bg-zinc-900/60 border border-zinc-800/80 text-left">
            <div className="text-[11px] text-zinc-400">Income</div>
            <div className="text-xs font-mono font-medium text-emerald-400">
              +{formatCurrency(totalIncome)}
            </div>
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-zinc-900/60 border border-zinc-800/80 text-left">
            <div className="text-[11px] text-zinc-400">Expenses</div>
            <div className="text-xs font-mono font-medium text-rose-400">
              -{formatCurrency(totalExpense)}
            </div>
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-zinc-900/60 border border-zinc-800/80 text-left">
            <div className="text-[11px] text-zinc-400">Net Balance</div>
            <div className={`text-xs font-mono font-medium ${netSavings >= 0 ? 'text-zinc-100' : 'text-rose-400'}`}>
              {formatCurrency(netSavings)}
            </div>
          </div>
        </div>
      </div>

      {/* Add Transaction Bar */}
      <form
        onSubmit={handleAddTransaction}
        className="p-3.5 rounded-xl bg-zinc-900/40 border border-zinc-800/80 space-y-3 shadow-sm"
      >
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
          <div className="sm:col-span-5">
            <input
              type="text"
              required
              placeholder="Description (e.g. Weekly Groceries, Freelance Payment)..."
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              className="w-full bg-zinc-800/60 border border-zinc-700/60 rounded-md px-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
            />
          </div>

          <div className="sm:col-span-2">
            <input
              type="number"
              step="any"
              required
              placeholder="Amount"
              value={newAmount || ''}
              onChange={(e) => setNewAmount(parseFloat(e.target.value) || 0)}
              className="w-full bg-zinc-800/60 border border-zinc-700/60 rounded-md px-3 py-1.5 text-xs text-zinc-100 focus:outline-none focus:border-zinc-500 font-mono"
            />
          </div>

          <div className="sm:col-span-2">
            <select
              value={newType}
              onChange={(e) => setNewType(e.target.value)}
              className="w-full bg-zinc-800/60 border border-zinc-700/60 rounded-md px-3 py-1.5 text-xs text-zinc-200 focus:outline-none cursor-pointer"
            >
              <option value="Expense">Expense</option>
              <option value="Income">Income</option>
            </select>
          </div>

          <div className="sm:col-span-2">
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

      {/* Multi-View Database */}
      <div className="flex-1">
        <NotionTable<Transaction>
          title="Transactions"
          items={filtered}
          groupByKey="category"
          groups={['Food', 'Housing', 'Tech', 'Fuel', 'Investments', 'Income', 'Misc']}
          onAddItem={() => {
            const inputEl = document.querySelector('input[placeholder*="Weekly Groceries"]') as HTMLInputElement;
            if (inputEl) inputEl.focus();
          }}
          onDeleteItem={deleteItem}
          emptyMessage="No financial transactions logged yet."
          columns={[
            {
              key: 'date',
              header: 'Date',
              width: '100px',
              render: (t) => (
                <span className="text-xs text-zinc-400 font-mono">{t.date}</span>
              ),
            },
            {
              key: 'description',
              header: 'Description',
              render: (t) => (
                <span className="text-xs font-medium text-zinc-200">
                  {t.description}
                </span>
              ),
            },
            {
              key: 'category',
              header: 'Category',
              width: '130px',
              render: (t) => (
                <span className="text-xs text-zinc-400 bg-zinc-800/60 px-2 py-0.5 rounded">
                  {t.category}
                </span>
              ),
            },
            {
              key: 'amount',
              header: 'Amount',
              width: '140px',
              render: (t) => (
                <span
                  className={`text-xs font-mono font-medium ${
                    t.type === 'Income' ? 'text-emerald-400' : 'text-zinc-200'
                  }`}
                >
                  {t.type === 'Income' ? '+' : '-'}{formatCurrency(t.amount)}
                </span>
              ),
            },
          ]}
          renderCard={(t) => (
            <div className="space-y-1.5">
              <div className="flex items-start justify-between">
                <span className="text-xs font-medium text-zinc-100">{t.description}</span>
                <span
                  className={`text-xs font-mono font-medium ${
                    t.type === 'Income' ? 'text-emerald-400' : 'text-zinc-200'
                  }`}
                >
                  {t.type === 'Income' ? '+' : '-'}{formatCurrency(t.amount)}
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-zinc-400 pt-1">
                <span>{t.category}</span>
                <span className="font-mono">{t.date}</span>
              </div>
            </div>
          )}
        />
      </div>
    </div>
  );
}
