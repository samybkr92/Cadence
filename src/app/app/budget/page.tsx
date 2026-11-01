'use client';

import React, { useState, useEffect } from 'react';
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

interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: string; // 'Income' | 'Expense'
  category: string;
  date: string;
  notes: string;
}

const CATEGORIES = ['Food', 'Housing', 'Tech', 'Fuel', 'Investments', 'Income', 'Misc'] as const;

export default function BudgetPage() {
  const { currency, formatCurrency } = useCurrency();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [filterType, setFilterType] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Input states
  const [newDesc, setNewDesc] = useState<string>('');
  const [newAmount, setNewAmount] = useState<number>(50);
  const [newType, setNewType] = useState<string>('Expense');
  const [newCategory, setNewCategory] = useState<string>('Food');

  const fetchTransactions = async () => {
    try {
      const res = await fetch('/api/modules/money');
      const data = await res.json();
      if (Array.isArray(data)) setTransactions(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const handleAddTransaction = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newDesc.trim()) return;

    try {
      const res = await fetch('/api/modules/money', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description: newDesc.trim(),
          amount: Number(newAmount) || 0,
          type: newType,
          category: newCategory,
          date: new Date().toISOString().split('T')[0],
        }),
      });
      const created = await res.json();
      if (created?.id) {
        setTransactions((prev) => [created, ...prev]);
        setNewDesc('');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteTransaction = async (id: string) => {
    try {
      setTransactions((prev) => prev.filter((t) => t.id !== id));
      await fetch(`/api/modules/money?id=${id}`, { method: 'DELETE' });
    } catch (err) {
      console.error(err);
    }
  };

  const totalIncome = transactions
    .filter((t) => t.type === 'Income')
    .reduce((acc, t) => acc + (t.amount || 0), 0);
  const totalExpenses = transactions
    .filter((t) => t.type === 'Expense')
    .reduce((acc, t) => acc + (t.amount || 0), 0);
  const netBalance = totalIncome - totalExpenses;

  const filteredTransactions = transactions.filter((t) => {
    if (filterType === 'Income' && t.type !== 'Income') return false;
    if (filterType === 'Expense' && t.type !== 'Expense') return false;
    if (searchQuery && !t.description.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    return true;
  });

  return (
    <div className="w-full min-h-full p-6 lg:p-10 max-w-7xl mx-auto flex flex-col space-y-8 select-none">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
              <Wallet className="w-5 h-5 text-white" strokeWidth={1.75} />
            </div>
            <div>
              <h1 className="text-2xl font-display-modern font-bold tracking-tight text-white">
                Budget & Capital Telemetry
              </h1>
              <p className="text-xs font-mono text-zinc-400 uppercase tracking-widest">
                Cash Flow, Expense Ledger & Balance Tracker
              </p>
            </div>
          </div>
        </div>

        {/* Live Balance Cards */}
        <div className="flex items-center gap-3">
          <div className="px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-left">
            <div className="text-[10px] font-mono text-zinc-500 uppercase">INFLOW</div>
            <div className="text-sm font-mono font-bold text-emerald-400">
              +{formatCurrency(totalIncome)}
            </div>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-left">
            <div className="text-[10px] font-mono text-zinc-500 uppercase">OUTFLOW</div>
            <div className="text-sm font-mono font-bold text-red-400">
              -{formatCurrency(totalExpenses)}
            </div>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-left">
            <div className="text-[10px] font-mono text-zinc-500 uppercase">NET BALANCE</div>
            <div
              className={`text-sm font-mono font-bold ${
                netBalance >= 0 ? 'text-white' : 'text-red-400'
              }`}
            >
              {formatCurrency(netBalance)}
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs & Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 bg-white/[0.04] p-1 rounded-xl border border-white/[0.06] w-fit">
          {['All', 'Income', 'Expense'].map((tab) => (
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

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" strokeWidth={1.75} />
          <input
            type="text"
            placeholder="Search transactions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/30"
          />
        </div>
      </div>

      {/* Add Transaction Bar */}
      <form
        onSubmit={handleAddTransaction}
        className="flex flex-col sm:flex-row items-stretch gap-2.5 p-3 rounded-2xl bg-white/[0.03] border border-white/[0.08]"
      >
        <input
          type="text"
          placeholder="Transaction description... (e.g. Server hosting, Freelance payout)"
          value={newDesc}
          onChange={(e) => setNewDesc(e.target.value)}
          className="flex-1 bg-transparent px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none"
        />

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs font-mono">
            <span className="text-zinc-400">{currency.symbol}</span>
            <input
              type="number"
              step="1"
              value={newAmount}
              onChange={(e) => setNewAmount(Number(e.target.value))}
              className="w-20 bg-transparent text-white focus:outline-none"
            />
          </div>

          <select
            value={newType}
            onChange={(e) => setNewType(e.target.value)}
            className="bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-zinc-300 focus:outline-none"
          >
            <option value="Expense">Expense</option>
            <option value="Income">Income</option>
          </select>

          <select
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            className="bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-zinc-300 focus:outline-none"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-white text-black font-semibold text-xs flex items-center gap-1.5 hover:bg-zinc-200 transition shrink-0"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Log Entry</span>
          </button>
        </div>
      </form>

      {/* Transaction Table */}
      <div className="flex-1 rounded-2xl border border-white/[0.08] bg-white/[0.02] overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs font-mono text-zinc-500">
            Loading ledger...
          </div>
        ) : filteredTransactions.length === 0 ? (
          <div className="p-16 flex flex-col items-center justify-center text-center space-y-3">
            <Wallet className="w-8 h-8 text-zinc-600" strokeWidth={1.5} />
            <div className="text-sm font-semibold text-zinc-400">Zero transactions recorded</div>
            <p className="text-xs font-mono text-zinc-600 max-w-sm">
              Log your daily revenue or expenditures above to start tracking net balance.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.06]">
            {filteredTransactions.map((tx) => (
              <div
                key={tx.id}
                className="group flex items-center justify-between p-4 hover:bg-white/[0.03] transition-all"
              >
                <div className="flex items-center gap-3.5 flex-1 min-w-0 mr-4">
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      tx.type === 'Income'
                        ? 'bg-emerald-500/10 text-emerald-400'
                        : 'bg-red-500/10 text-red-400'
                    }`}
                  >
                    {tx.type === 'Income' ? (
                      <ArrowDownLeft className="w-4 h-4" strokeWidth={2} />
                    ) : (
                      <ArrowUpRight className="w-4 h-4" strokeWidth={2} />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-zinc-100 truncate">
                      {tx.description}
                    </div>
                    <div className="text-[10px] font-mono text-zinc-500">
                      {tx.date}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-white/[0.06] text-zinc-400 border border-white/[0.08]">
                    {tx.category}
                  </span>

                  <span
                    className={`font-mono text-xs font-bold ${
                      tx.type === 'Income' ? 'text-emerald-400' : 'text-zinc-200'
                    }`}
                  >
                    {tx.type === 'Income' ? '+' : '-'}{formatCurrency(Number(tx.amount))}
                  </span>

                  <button
                    onClick={() => handleDeleteTransaction(tx.id)}
                    className="opacity-0 group-hover:opacity-100 p-1.5 rounded text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition"
                    title="Delete entry"
                  >
                    <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

