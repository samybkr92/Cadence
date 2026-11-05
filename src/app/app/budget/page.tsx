'use client';

import React, { useState, useEffect } from 'react';
import { useCurrency } from '@/context/CurrencyContext';
import {
  Wallet,
  Plus,
  Trash2,
  ArrowUpRight,
  ArrowDownLeft,
  DollarSign,
  Building2,
  Calendar,
  Sparkles,
  CreditCard,
  Edit2,
  TrendingUp,
} from 'lucide-react';
import { useCadenceModule } from '@/lib/useCadenceModule';
import { PageCover } from '@/components/notion/PageCover';
import { NotionBlockEditor } from '@/components/notion/NotionBlockEditor';
import { ChartCard, GroupedBars, Donut } from '@/components/charts/Charts';

interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: 'Expense' | 'Income';
  category: string;
  date: string;
  notes?: string;
  createdAt?: string;
}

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

const CLEAN_DEFAULT_CATEGORIES: BudgetCategory[] = [
  { id: 'groceries', name: 'Groceries', budget: 0 , icon: '' },
  { id: 'rent', name: 'Housing & Rent', budget: 0 , icon: '' },
  { id: 'restaurant', name: 'Dining Out', budget: 0 , icon: '' },
  { id: 'activities', name: 'Leisure & Activities', budget: 0 , icon: '' },
  { id: 'transport', name: 'Transport & Fuel', budget: 0 , icon: '' },
  { id: 'shopping', name: 'Shopping & Gear', budget: 0 , icon: '' },
  { id: 'essentials', name: 'Bills & Utilities', budget: 0 , icon: '' },
  { id: 'subscriptions', name: 'Subscriptions', budget: 0 , icon: '' },
];

function normalizeTransaction(raw: any): Transaction {
  return {
    id: raw.id || `tx_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    description: raw.description || raw.title || 'Untitled Transaction',
    amount: Math.max(0, Number(raw.amount) || 0),
    type: raw.type === 'Income' ? 'Income' : 'Expense',
    category: raw.category || 'General',
    date: raw.date || new Date().toISOString().split('T')[0],
    notes: raw.notes || '',
    createdAt: raw.createdAt,
  };
}

export default function BudgetPage() {
  const { currency, formatCurrency } = useCurrency();
  const { items: transactions, loading, addItem, deleteItem } = useCadenceModule<Transaction>(
    'budget',
    normalizeTransaction
  );

  // Accounts state
  const [accounts, setAccounts] = useState<Account[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      // Purge legacy mock caches
      localStorage.removeItem('cadence_budget_accounts');
      const saved = localStorage.getItem('cadence_budget_accounts_v11');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return [
      { id: 'acc_main', name: 'Main Account', balance: 0, type: 'Checking' },
      { id: 'acc_cash', name: 'Cash Reserve', balance: 0, type: 'Cash' },
    ];
  });

  const saveAccounts = (updated: Account[]) => {
    setAccounts(updated);
    try {
      localStorage.setItem('cadence_budget_accounts_v11', JSON.stringify(updated));
    } catch (e) {}
  };

  const handleAddAccount = () => {
    const name = prompt('Account Name (e.g. Main Checking, Savings, Cash):');
    if (!name || !name.trim()) return;
    const balanceStr = prompt('Starting Balance:', '0');
    const balance = parseFloat(balanceStr || '0') || 0;
    const newAcc: Account = {
      id: `acc_${Date.now()}`,
      name: name.trim(),
      balance,
      type: 'Account',
    };
    saveAccounts([...accounts, newAcc]);
  };

  const handleDeleteAccount = (id: string) => {
    saveAccounts(accounts.filter((a) => a.id !== id));
  };

  // Customizable Budget Categories State (stored in localStorage)
  const [categories, setCategories] = useState<BudgetCategory[]>(() => {
    if (typeof window === 'undefined') return CLEAN_DEFAULT_CATEGORIES;
    try {
      // Purge legacy mock categories with 300/800/150 limits
      localStorage.removeItem('cadence_budget_categories');
      localStorage.removeItem('cadence_budget_categories_v10');

      const saved = localStorage.getItem('cadence_budget_categories_v11');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    return CLEAN_DEFAULT_CATEGORIES;
  });

  const saveCategories = (updated: BudgetCategory[]) => {
    setCategories(updated);
    try {
      localStorage.setItem('cadence_budget_categories_v11', JSON.stringify(updated));
    } catch (e) {}
  };

  const handleAddCategory = () => {
    const name = prompt('Enter new category name:');
    if (!name || !name.trim()) return;
    const icon = '';
    const budgetStr = prompt('Monthly Budget Target (e.g. 500, 1000):', '0');
    const budget = parseFloat(budgetStr || '0') || 0;

    const newCat: BudgetCategory = {
      id: `cat_${Date.now()}`,
      name: name.trim(),
      budget,
      icon: icon.trim(),
    };
    saveCategories([...categories, newCat]);
  };

  const handleEditCategoryBudget = (cat: BudgetCategory) => {
    const nextStr = prompt(`Set Monthly Budget Target for ${cat.name} (${currency.code}):`, String(cat.budget));
    if (nextStr === null) return;
    const nextVal = Math.max(0, parseFloat(nextStr) || 0);
    const updated = categories.map((c) => (c.id === cat.id ? { ...c, budget: nextVal } : c));
    saveCategories(updated);
  };

  const handleDeleteCategory = (id: string) => {
    if (confirm('Delete this budget category?')) {
      saveCategories(categories.filter((c) => c.id !== id));
    }
  };

  // Quick Add Transaction Modal
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [newDesc, setNewDesc] = useState<string>('');
  const [newAmount, setNewAmount] = useState<number>(0);
  const [newType, setNewType] = useState<'Expense' | 'Income'>('Expense');
  const [newCategory, setNewCategory] = useState<string>('Groceries');
  const [newDate, setNewDate] = useState<string>(new Date().toISOString().split('T')[0]);

  const handleAddTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDesc.trim() || newAmount <= 0) return;

    await addItem({
      description: newDesc.trim(),
      amount: Number(newAmount),
      type: newType,
      category: newCategory,
      date: newDate,
    });

    setNewDesc('');
    setNewAmount(0);
    setShowAddModal(false);
  };

  // Calculations
  const totalIncome = transactions
    .filter((t) => t.type === 'Income')
    .reduce((sum, t) => sum + (t.amount || 0), 0);

  const totalExpense = transactions
    .filter((t) => t.type === 'Expense')
    .reduce((sum, t) => sum + (t.amount || 0), 0);

  const netBalance = totalIncome - totalExpense;

  // Category spending
  const categorySpending = categories.map((cat) => {
    const spent = transactions
      .filter((t) => t.type === 'Expense' && t.category.toLowerCase() === cat.name.toLowerCase())
      .reduce((sum, t) => sum + (t.amount || 0), 0);
    const pct = cat.budget > 0 ? Math.min(100, Math.round((spent / cat.budget) * 100)) : 0;
    return { ...cat, spent, pct };
  });

  return (
    <div className="w-full min-h-full p-4 sm:p-6 lg:p-10 max-w-7xl mx-auto flex flex-col space-y-8">
      {/* Notion Cover Header */}
      <PageCover
        pageId="budget"
        title="Budget"
        subtitle="Income, spending and accounts for the month."
        coverGradient="from-[#1b261e] via-[#151c17] to-[#111413]"
      />

      {/* Top Level Financial Summary Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Income */}
        <div className="p-5 rounded-2xl bg-[#141418] border border-white/[0.08] shadow-lg flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
              Total Inflow
            </span>
            <div className="text-xl sm:text-2xl font-bold font-mono text-emerald-400">
              +{formatCurrency(totalIncome)}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <ArrowUpRight className="w-5 h-5" />
          </div>
        </div>

        {/* Expenses */}
        <div className="p-5 rounded-2xl bg-[#141418] border border-white/[0.08] shadow-lg flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
              Total Outflow
            </span>
            <div className="text-xl sm:text-2xl font-bold font-mono text-rose-400">
              -{formatCurrency(totalExpense)}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
            <ArrowDownLeft className="w-5 h-5" />
          </div>
        </div>

        {/* Net Monthly Balance */}
        <div className="p-5 rounded-2xl bg-[#141418] border border-white/[0.08] shadow-lg flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
              Net Balance
            </span>
            <div
              className={`text-xl sm:text-2xl font-bold font-mono ${
                netBalance >= 0 ? 'text-white' : 'text-rose-400'
              }`}
            >
              {netBalance >= 0 ? '+' : ''}
              {formatCurrency(netBalance)}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white">
            <Wallet className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Charts */}
      {(() => {
        const months = Array.from({ length: 6 }, (_, i) => {
          const d = new Date();
          d.setDate(1);
          d.setMonth(d.getMonth() - (5 - i));
          const ym = d.toISOString().slice(0, 7);
          const inMonth = transactions.filter((t) => (t.date || '').startsWith(ym));
          return {
            label: d.toLocaleDateString(undefined, { month: 'short' }),
            income: inMonth.filter((t) => t.type === 'Income').reduce((a, t) => a + t.amount, 0),
            spent: inMonth.filter((t) => t.type === 'Expense').reduce((a, t) => a + t.amount, 0),
          };
        });
        const ym = new Date().toISOString().slice(0, 7);
        const byCat = Object.entries(
          transactions
            .filter((t) => t.type === 'Expense' && (t.date || '').startsWith(ym))
            .reduce<Record<string, number>>((acc, t) => ({ ...acc, [t.category]: (acc[t.category] || 0) + t.amount }), {})
        )
          .map(([name, value]) => ({ name, value }))
          .sort((a, b) => b.value - a.value);
        const spentThisMonth = byCat.reduce((a, c) => a + c.value, 0);
        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-7">
              <ChartCard title="Income vs spending" subtitle="Last 6 months" color="#34d399">
                <GroupedBars
                  data={months}
                  format={(v) => formatCurrency(v)}
                  series={[
                    { key: 'income', label: 'Income', color: '#34d399' },
                    { key: 'spent', label: 'Spending', color: '#fb7185' },
                  ]}
                />
              </ChartCard>
            </div>
            <div className="lg:col-span-5">
              <ChartCard title="Where it went" subtitle="Spending by category this month" color="#a78bfa">
                <Donut data={byCat} format={(v) => formatCurrency(v)} centerValue={formatCurrency(spentThisMonth)} centerLabel="spent" size={170} />
              </ChartCard>
            </div>
          </div>
        );
      })()}

      {/* Main Budget Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column (8 cols): Monthly Budget Allocation Cards */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/[0.08]">
            <div className="flex items-center gap-3">
              <div>
                <h2 className="text-base font-bold text-white">Monthly Budget Allocation</h2>
                <p className="text-[11px] font-mono text-zinc-400">
                  Click any card to set or adjust category limits
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleAddCategory}
                className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono text-white flex items-center gap-1.5 transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Category</span>
              </button>
            </div>
          </div>

          {/* Clean responsive category cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-3.5">
            {categorySpending.map((cat) => (
              <div
                key={cat.id}
                onClick={() => handleEditCategoryBudget(cat)}
                className="group relative p-4 rounded-2xl bg-[#121216] border border-white/[0.08] hover:border-white/20 transition-all cursor-pointer flex flex-col justify-between space-y-3"
              >
                <div className="flex items-center justify-between">
                  
                  <div className="flex items-center gap-1">
                    <span
                      className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                        cat.pct > 90
                          ? 'bg-rose-500/10 text-rose-400'
                          : cat.pct > 70
                          ? 'bg-amber-500/10 text-amber-400'
                          : 'bg-white/5 text-zinc-400'
                      }`}
                    >
                      {cat.pct}%
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteCategory(cat.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1 text-zinc-500 hover:text-rose-400 transition"
                      title="Delete category"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-semibold text-white group-hover:text-amber-300 transition line-clamp-1">
                    {cat.name}
                  </h4>
                  <div className="mt-1 flex flex-wrap items-baseline justify-between gap-1 text-[11px] font-mono">
                    <span className="text-zinc-200 whitespace-nowrap">{formatCurrency(cat.spent)}</span>
                    <span className="text-zinc-500 whitespace-nowrap">
                      {cat.budget > 0 ? `/ ${formatCurrency(cat.budget)}` : '/ Set target'}
                    </span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full h-1.5 rounded-full bg-white/5 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      cat.pct > 90
                        ? 'bg-rose-500'
                        : cat.pct > 70
                        ? 'bg-amber-400'
                        : 'bg-emerald-400'
                    }`}
                    style={{ width: `${Math.max(4, cat.pct)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column (4 cols): Accounts + Recent Ledger */}
        <div className="lg:col-span-4 space-y-6">
          {/* Accounts Card */}
          <div className="p-5 rounded-2xl bg-[#141418] border border-white/[0.08] space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-white/[0.06]">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-zinc-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                  Accounts & Vaults
                </h3>
              </div>
              <button
                type="button"
                onClick={handleAddAccount}
                className="text-xs font-mono text-zinc-400 hover:text-white transition flex items-center gap-1"
              >
                <Plus className="w-3 h-3" />
                <span>Add</span>
              </button>
            </div>

            <div className="space-y-2">
              {accounts.map((acc) => (
                <div
                  key={acc.id}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.04] text-xs font-mono group"
                >
                  <span className="text-zinc-300">{acc.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-white">{formatCurrency(acc.balance)}</span>
                    <button
                      type="button"
                      onClick={() => handleDeleteAccount(acc.id)}
                      className="opacity-0 group-hover:opacity-100 text-zinc-600 hover:text-rose-400 transition"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Transactions Ledger */}
          <div className="p-5 rounded-2xl bg-[#141418] border border-white/[0.08] space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-white/[0.06]">
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                Recent Transactions
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(true)}
                className="px-2.5 py-1 rounded-lg bg-white text-black font-semibold text-xs flex items-center gap-1 hover:bg-zinc-200 transition"
              >
                <Plus className="w-3 h-3" />
                <span>Transaction</span>
              </button>
            </div>

            {transactions.length === 0 ? (
              <div className="py-8 text-center text-zinc-500 font-mono text-xs">
                No transactions yet.
              </div>
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {transactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.04] flex items-center justify-between gap-3 group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                          tx.type === 'Income'
                            ? 'bg-emerald-500/10 text-emerald-400'
                            : 'bg-rose-500/10 text-rose-400'
                        }`}
                      >
                        {tx.type === 'Income' ? (
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        ) : (
                          <ArrowDownLeft className="w-3.5 h-3.5" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-white truncate">{tx.description}</div>
                        <div className="text-[10px] font-mono text-zinc-500">
                          {tx.category} • {tx.date}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`text-xs font-mono font-bold ${
                          tx.type === 'Income' ? 'text-emerald-400' : 'text-zinc-200'
                        }`}
                      >
                        {tx.type === 'Income' ? '+' : '-'}
                        {formatCurrency(tx.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => deleteItem(tx.id)}
                        className="opacity-0 group-hover:opacity-100 p-1 text-zinc-500 hover:text-rose-400 transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Notion Block Customizer Section */}
      <NotionBlockEditor pageId="budget" />

      {/* Add Transaction Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-[#141418] border border-white/20 rounded-2xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Record Transaction</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-zinc-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddTransaction} className="space-y-3 text-xs font-mono">
              <div>
                <label className="text-zinc-400 block mb-1">Description</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Weekly Groceries, Client Retainer"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-400 block mb-1">Type</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as any)}
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none"
                  >
                    <option value="Expense">Expense (-)</option>
                    <option value="Income">Income (+)</option>
                  </select>
                </div>

                <div>
                  <label className="text-zinc-400 block mb-1">Amount ({currency.code})</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={newAmount || ''}
                    onChange={(e) => setNewAmount(parseFloat(e.target.value) || 0)}
                    placeholder="0.00"
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-400 block mb-1">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="text-zinc-400 block mb-1">Date</label>
                  <input
                    type="date"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-white text-black font-semibold hover:bg-zinc-200 transition"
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
