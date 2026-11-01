'use client';

import React, { useState } from 'react';
import { useCurrency } from '@/context/CurrencyContext';
import {
  Wallet,
  Plus,
  Trash2,
  TrendingUp,
  TrendingDown,
  Building2,
  CreditCard,
  Repeat,
  DollarSign,
  ArrowUpRight,
  ArrowDownLeft,
} from 'lucide-react';
import { useCadenceModule } from '@/lib/useCadenceModule';
import { PageCover } from '@/components/notion/PageCover';

interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: 'Income' | 'Expense';
  category: string;
  date: string;
  notes?: string;
  createdAt?: string;
}

// Budget category cards matching Image 7
interface BudgetCategory {
  id: string;
  name: string;
  budget: number;
  icon: string;
}

interface Account {
  id: string;
  name: string;
  balance: number;
  type: string;
}

const DEFAULT_BUDGET_CATEGORIES: BudgetCategory[] = [
  { id: 'groceries', name: 'Groceries', budget: 300, icon: '🛒' },
  { id: 'rent', name: 'Housing & Rent', budget: 800, icon: '🏠' },
  { id: 'restaurant', name: 'Dining Out', budget: 150, icon: '🍽️' },
  { id: 'activities', name: 'Leisure & Activities', budget: 100, icon: '🎟️' },
  { id: 'transport', name: 'Transport & Fuel', budget: 100, icon: '🚗' },
  { id: 'shopping', name: 'Shopping & Gear', budget: 150, icon: '🛍️' },
  { id: 'essentials', name: 'Bills & Utilities', budget: 150, icon: '⚡' },
  { id: 'subscriptions', name: 'Subscriptions', budget: 50, icon: '🔄' },
];

function normalizeTransaction(raw: any): Transaction {
  const tType = raw.type
    ? raw.type.toLowerCase() === 'income'
      ? 'Income'
      : 'Expense'
    : 'Expense';

  return {
    id: raw.id || `tx_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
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
  const { items: transactions, loading, addItem, deleteItem } = useCadenceModule<Transaction>(
    'money',
    normalizeTransaction
  );

  // User Accounts State (saved in localStorage)
  const [accounts, setAccounts] = useState<Account[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = localStorage.getItem('cadence_budget_accounts');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return [
      { id: 'acc_1', name: 'Checking Account', balance: 0, type: 'Checking' },
      { id: 'acc_2', name: 'Savings Vault', balance: 0, type: 'Savings' },
    ];
  });

  const saveAccounts = (updated: Account[]) => {
    setAccounts(updated);
    try {
      localStorage.setItem('cadence_budget_accounts', JSON.stringify(updated));
    } catch (e) {}
  };

  const handleAddAccount = () => {
    const name = prompt('Account Name:');
    if (!name?.trim()) return;
    const balStr = prompt('Starting Balance:') || '0';
    const newAcc: Account = {
      id: `acc_${Date.now()}`,
      name: name.trim(),
      balance: parseFloat(balStr) || 0,
      type: 'Account',
    };
    saveAccounts([...accounts, newAcc]);
  };

  const handleDeleteAccount = (accId: string) => {
    saveAccounts(accounts.filter((a) => a.id !== accId));
  };

  // Quick Add Modal state
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [newDesc, setNewDesc] = useState<string>('');
  const [newAmount, setNewAmount] = useState<number>(50);
  const [newType, setNewType] = useState<'Expense' | 'Income'>('Expense');
  const [newCategory, setNewCategory] = useState<string>('Groceries');

  const handleCreateTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDesc.trim()) return;

    await addItem({
      description: newDesc.trim(),
      amount: Number(newAmount) || 0,
      type: newType,
      category: newCategory,
      date: new Date().toISOString().split('T')[0],
    });

    setNewDesc('');
    setShowAddModal(false);
  };

  const totalIncome = transactions
    .filter((t) => t.type === 'Income')
    .reduce((acc, t) => acc + (Number(t.amount) || 0), 0);

  const totalExpense = transactions
    .filter((t) => t.type === 'Expense')
    .reduce((acc, t) => acc + (Number(t.amount) || 0), 0);

  const netBalance = totalIncome - totalExpense;

  const categorySpentMap: Record<string, number> = {};
  transactions
    .filter((t) => t.type === 'Expense')
    .forEach((t) => {
      categorySpentMap[t.category] = (categorySpentMap[t.category] || 0) + (Number(t.amount) || 0);
    });

  return (
    <div className="w-full min-h-full p-4 sm:p-8 max-w-7xl mx-auto flex flex-col space-y-6">
      {/* Notion Cover Header (Image 7) */}
      <PageCover
        title="Budget & Finance Tracker PRO"
        subtitle="Cashflow runway, account balances & monthly category targets"
        icon="🏛️"
        coverGradient="from-[#163323] via-[#122419] to-[#0c1410]"
        quote="Beware of little expenses; a small leak will sink a great ship."
      >
        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 rounded-xl bg-white text-black font-semibold text-xs font-mono flex items-center gap-1.5 shadow-lg hover:bg-zinc-200 transition"
        >
          <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
          <span>New Transaction</span>
        </button>
      </PageCover>

      {/* 3-Column Layout from Image 7 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Quick Actions & Navigation */}
        <div className="lg:col-span-3 space-y-4">
          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] space-y-2">
            <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-500 font-bold block">
              Quick Add
            </span>
            <button
              onClick={() => {
                setNewType('Expense');
                setShowAddModal(true);
              }}
              className="w-full py-2 px-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-xs font-mono text-rose-300 flex items-center gap-2 transition"
            >
              <ArrowDownLeft className="w-3.5 h-3.5 text-rose-400" />
              <span>+ New Expense</span>
            </button>
            <button
              onClick={() => {
                setNewType('Income');
                setShowAddModal(true);
              }}
              className="w-full py-2 px-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-xs font-mono text-emerald-300 flex items-center gap-2 transition"
            >
              <ArrowUpRight className="w-3.5 h-3.5 text-emerald-400" />
              <span>+ New Income</span>
            </button>
          </div>

          {/* Accounts Summary Card */}
          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-500 font-bold flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-zinc-400" />
                <span>Accounts</span>
              </span>
              <button
                type="button"
                onClick={handleAddAccount}
                className="text-[10px] font-mono text-zinc-400 hover:text-white flex items-center gap-1 px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 transition"
              >
                <Plus className="w-3 h-3" />
                <span>Add</span>
              </button>
            </div>

            <div className="space-y-2 text-xs font-mono">
              {accounts.length === 0 ? (
                <div className="text-[11px] text-zinc-500 italic py-2 text-center">
                  No accounts linked. Click &ldquo;+ Add&rdquo; above.
                </div>
              ) : (
                accounts.map((acc) => (
                  <div
                    key={acc.id}
                    className="p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.04] flex items-center justify-between group"
                  >
                    <span className="text-zinc-400 truncate max-w-[120px]">{acc.name}</span>
                    <div className="flex items-center gap-2">
                      <span className={`font-bold ${acc.balance >= 0 ? 'text-white' : 'text-rose-400'}`}>
                        {formatCurrency(acc.balance)}
                      </span>
                      <button
                        onClick={() => handleDeleteAccount(acc.id)}
                        className="opacity-0 group-hover:opacity-100 text-zinc-500 hover:text-rose-400 transition"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))
              )}

              {/* Net Cashflow runway summary */}
              <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-[11px]">
                <span className="text-zinc-500">Net Flow</span>
                <span className={`font-bold ${netBalance >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {netBalance >= 0 ? '+' : ''}{formatCurrency(netBalance)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Middle & Right Column: Monthly Budget Category Cards & Transactions */}
        <div className="lg:col-span-9 space-y-6">
          {/* Monthly Budget Category Rings (Image 7) */}
          <div className="rounded-2xl bg-[#111116] border border-white/[0.08] p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <div className="flex items-center gap-2">
                <span className="text-base">📊</span>
                <h3 className="text-sm font-display-modern font-bold text-white tracking-wide">
                  Monthly Budget Allocation
                </h3>
              </div>
              <div className="flex items-center gap-4 text-xs font-mono">
                <span className="text-emerald-400">+{formatCurrency(totalIncome)} In</span>
                <span className="text-rose-400">-{formatCurrency(totalExpense)} Out</span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {DEFAULT_BUDGET_CATEGORIES.map((cat) => {
                const spent = categorySpentMap[cat.name] || 0;
                const pct = cat.budget > 0 ? Math.min(100, Math.round((spent / cat.budget) * 100)) : 0;
                return (
                  <div
                    key={cat.id}
                    className="p-3.5 rounded-xl bg-white/[0.02] border border-white/[0.06] hover:border-white/15 transition space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm">{cat.icon}</span>
                      <span className="text-[10px] font-mono text-zinc-500 font-bold">
                        {pct}%
                      </span>
                    </div>

                    <div>
                      <div className="text-xs font-bold text-white tracking-tight">
                        {cat.name}
                      </div>
                      <div className="text-xs font-mono text-zinc-300 mt-0.5">
                        {formatCurrency(spent)} <span className="text-zinc-600">/ {formatCurrency(cat.budget)}</span>
                      </div>
                    </div>

                    <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          pct >= 90
                            ? 'bg-rose-400'
                            : pct >= 50
                            ? 'bg-amber-400'
                            : 'bg-emerald-400'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Transactions Log Table */}
          <div className="rounded-2xl bg-[#111116] border border-white/[0.08] shadow-xl overflow-hidden p-5 space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <h3 className="text-sm font-display-modern font-bold text-white flex items-center gap-2">
                <span>🧾</span>
                <span>Recent Transactions</span>
              </h3>
              <span className="text-xs font-mono text-zinc-400">
                {transactions.length} entries logged
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs font-mono">
                <thead>
                  <tr className="border-b border-white/[0.08] text-zinc-400">
                    <th className="py-2.5 px-3 w-28">Date</th>
                    <th className="py-2.5 px-3">Description</th>
                    <th className="py-2.5 px-3 w-32">Category</th>
                    <th className="py-2.5 px-3 w-32 text-right">Amount</th>
                    <th className="py-2.5 px-2 w-12 text-right"></th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/[0.04]">
                  {transactions.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-zinc-500 text-xs">
                        No transactions logged yet. Click &ldquo;New Transaction&rdquo; above.
                      </td>
                    </tr>
                  ) : (
                    transactions.map((t) => (
                      <tr key={t.id} className="hover:bg-white/[0.02] transition group">
                        <td className="py-2.5 px-3 text-zinc-400">{t.date}</td>
                        <td className="py-2.5 px-3 font-semibold text-white">
                          {t.description}
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="px-2 py-0.5 rounded-full bg-white/[0.04] text-zinc-300 border border-white/10 text-[10px]">
                            {t.category}
                          </span>
                        </td>
                        <td
                          className={`py-2.5 px-3 text-right font-bold ${
                            t.type === 'Income' ? 'text-emerald-400' : 'text-zinc-200'
                          }`}
                        >
                          {t.type === 'Income' ? '+' : '-'}{formatCurrency(t.amount)}
                        </td>
                        <td className="py-2.5 px-2 text-right">
                          <button
                            onClick={() => deleteItem(t.id)}
                            className="opacity-0 group-hover:opacity-100 p-1 text-zinc-500 hover:text-rose-400 transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Add Transaction Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#14141a] border border-white/15 p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="text-base font-display-modern font-bold text-white">
                Add Transaction
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-zinc-500 hover:text-white font-mono text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateTransaction} className="space-y-3 font-mono text-xs">
              <div>
                <label className="text-zinc-400 block mb-1">Description</label>
                <input
                  type="text"
                  required
                  placeholder="Transaction title or memo..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-white/30"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-400 block mb-1">Amount ({currency.code})</label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={newAmount || ''}
                    onChange={(e) => setNewAmount(parseFloat(e.target.value) || 0)}
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-zinc-400 block mb-1">Type</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as 'Expense' | 'Income')}
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none"
                  >
                    <option value="Expense">Expense</option>
                    <option value="Income">Income</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-zinc-400 block mb-1">Category</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none"
                >
                  {DEFAULT_BUDGET_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                  <option value="Misc">Misc / Other</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl text-zinc-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-white text-black font-semibold hover:bg-zinc-200"
                >
                  Save Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
