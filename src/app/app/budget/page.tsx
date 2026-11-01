'use client';

import React, { useState } from 'react';
import { useCurrency } from '@/context/CurrencyContext';
import {
  Wallet,
  Plus,
  Trash2,
  TrendingUp,
  TrendingDown,
  DollarSign,
  ArrowUpRight,
  ArrowDownLeft,
  Search,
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
    <div className="w-full min-h-full p-6 lg:p-10 max-w-7xl mx-auto flex flex-col space-y-8">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
              <Wallet className="w-5 h-5 text-white" strokeWidth={1.75} />
            </div>
            <div>
              <h1 className="text-2xl font-display-modern font-bold tracking-tight text-white">
                Money & Financial Telemetry
              </h1>
              <p className="text-xs font-mono text-zinc-400 uppercase tracking-widest">
                Cashflow Runway & Expense Allocation ({currency.code})
              </p>
            </div>
          </div>
        </div>

        {/* Live Metrics */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-left">
            <div className="text-[10px] font-mono text-zinc-500 uppercase">INCOME</div>
            <div className="text-sm font-mono font-bold text-emerald-400">
              +{formatCurrency(totalIncome)}
            </div>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-left">
            <div className="text-[10px] font-mono text-zinc-500 uppercase">EXPENSES</div>
            <div className="text-sm font-mono font-bold text-rose-400">
              -{formatCurrency(totalExpense)}
            </div>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-left">
            <div className="text-[10px] font-mono text-zinc-500 uppercase">NET BALANCE</div>
            <div
              className={`text-sm font-mono font-bold ${
                netSavings >= 0 ? 'text-white' : 'text-rose-400'
              }`}
            >
              {formatCurrency(netSavings)}
            </div>
          </div>
        </div>
      </div>

      {/* Add Transaction Bar */}
      <form
        onSubmit={handleAddTransaction}
        className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] space-y-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-5">
            <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">
              Description
            </label>
            <input
              type="text"
              required
              placeholder="e.g. AWS Cloud Bill, Client Retainer, Groceries..."
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-3">
            <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">
              Amount ({currency.symbol})
            </label>
            <input
              type="number"
              step="any"
              placeholder="0.00"
              value={newAmount}
              onChange={(e) => setNewAmount(Number(e.target.value))}
              className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">Type</label>
            <select
              value={newType}
              onChange={(e) => setNewType(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-zinc-200 focus:outline-none"
            >
              <option value="Expense">Expense</option>
              <option value="Income">Income</option>
            </select>
          </div>

          <div className="sm:col-span-2">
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
            <span>Record Entry</span>
          </button>
        </div>
      </form>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 bg-white/[0.04] p-1 rounded-xl border border-white/[0.06]">
          {['All', 'Expense', 'Income'].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilterType(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono uppercase tracking-wider transition ${
                filterType === tab
                  ? 'bg-white text-black font-semibold shadow-sm'
                  : 'text-zinc-400 hover:text-white hover:bg-white/[0.06]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="relative min-w-[220px]">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search transactions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/30"
          />
        </div>
      </div>

      {/* Multi-View Financial Database (Table, Board, Gallery) */}
      <div className="flex-1">
        <NotionTable<Transaction>
          title="Ledger Database"
          items={transactions}
          groupByKey="category"
          groups={['Food', 'Housing', 'Tech', 'Fuel', 'Investments', 'Income', 'Misc']}
          onAddItem={() => {
            const el = document.querySelector('input[placeholder*="AWS Cloud Bill"]') as HTMLInputElement;
            if (el) el.focus();
          }}
          onDeleteItem={deleteItem}
          emptyMessage="Zero ledger entries. Record income/expenses above or click + New row."
          columns={[
            {
              key: 'description',
              header: 'Description',
              render: (tx) => (
                <div className="flex items-center gap-2.5">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      tx.type === 'Income' ? 'bg-emerald-400' : 'bg-rose-400'
                    }`}
                  />
                  <span className="font-semibold text-white">{tx.description}</span>
                </div>
              ),
            },
            {
              key: 'amount',
              header: 'Amount',
              width: '150px',
              render: (tx) => (
                <span
                  className={`font-mono font-bold ${
                    tx.type === 'Income' ? 'text-emerald-400' : 'text-zinc-200'
                  }`}
                >
                  {tx.type === 'Income' ? '+' : '-'}
                  {formatCurrency(Number(tx.amount) || 0)}
                </span>
              ),
            },
            {
              key: 'type',
              header: 'Type',
              width: '110px',
              render: (tx) => (
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase ${
                    tx.type === 'Income'
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                  }`}
                >
                  {tx.type}
                </span>
              ),
            },
            {
              key: 'category',
              header: 'Category',
              width: '130px',
              render: (tx) => (
                <span className="text-[11px] font-mono text-zinc-400 bg-white/[0.04] px-2 py-0.5 rounded border border-white/[0.06]">
                  {tx.category}
                </span>
              ),
            },
            {
              key: 'date',
              header: 'Date',
              width: '120px',
              render: (tx) => (
                <span className="text-[11px] font-mono text-zinc-500">{tx.date}</span>
              ),
            },
          ]}
          renderCard={(tx) => (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span
                  className={`px-1.5 py-0.5 rounded text-[9px] font-mono uppercase ${
                    tx.type === 'Income'
                      ? 'bg-emerald-500/15 text-emerald-400'
                      : 'bg-rose-500/15 text-rose-400'
                  }`}
                >
                  {tx.type}
                </span>
                <span className="text-[10px] font-mono text-zinc-500">{tx.date}</span>
              </div>
              <h3 className="text-sm font-semibold text-white">{tx.description}</h3>
              <div className="flex items-center justify-between pt-1 font-mono text-xs">
                <span className="text-zinc-500">{tx.category}</span>
                <span
                  className={`font-bold ${
                    tx.type === 'Income' ? 'text-emerald-400' : 'text-white'
                  }`}
                >
                  {tx.type === 'Income' ? '+' : '-'}
                  {formatCurrency(Number(tx.amount) || 0)}
                </span>
              </div>
            </div>
          )}
        />
      </div>
    </div>
  );
}
