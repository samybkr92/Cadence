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
import { localDateKey, localYearMonth } from '@/lib/dates';
import { useAppearance, formatDatePref, confirmDeleteIfEnabled } from '@/lib/appearance';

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

const DEFAULT_ACCOUNTS: Account[] = [
  { id: 'acc_main', name: 'Main Account', balance: 0, type: 'Checking' },
  { id: 'acc_cash', name: 'Cash Reserve', balance: 0, type: 'Cash' },
];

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
    date: raw.date || localDateKey(),
    notes: raw.notes || '',
    createdAt: raw.createdAt,
  };
}

export default function BudgetPage() {
  const { currency, formatCurrency } = useCurrency();
  const { appearance } = useAppearance();
  const { items: transactions, loading, addItem, deleteItem, updateItem } = useCadenceModule<Transaction>(
    'budget',
    normalizeTransaction
  );

  // Accounts state (hydrated safely after mount)
  const [accounts, setAccounts] = useState<Account[]>(DEFAULT_ACCOUNTS);
  const [categories, setCategories] = useState<BudgetCategory[]>(CLEAN_DEFAULT_CATEGORIES);

  // Inline states (replacing browser prompt() / confirm())
  const [addingAccount, setAddingAccount] = useState(false);
  const [accNameDraft, setAccNameDraft] = useState('');
  const [accBalanceDraft, setAccBalanceDraft] = useState('');
  const [editingAccId, setEditingAccId] = useState<string | null>(null);
  const [editingAccBalance, setEditingAccBalance] = useState('');

  const [addingCategory, setAddingCategory] = useState(false);
  const [catNameDraft, setCatNameDraft] = useState('');
  const [catBudgetDraft, setCatBudgetDraft] = useState('');
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editingCatBudget, setEditingCatBudget] = useState('');

  useEffect(() => {
    try {
      localStorage.removeItem('cadence_budget_accounts');
      const savedAcc = localStorage.getItem('cadence_budget_accounts_v11');
      if (savedAcc) {
        const parsed = JSON.parse(savedAcc);
        if (Array.isArray(parsed)) setAccounts(parsed);
      }
      localStorage.removeItem('cadence_budget_categories');
      localStorage.removeItem('cadence_budget_categories_v10');
      const savedCat = localStorage.getItem('cadence_budget_categories_v11');
      if (savedCat) {
        const parsed = JSON.parse(savedCat);
        if (Array.isArray(parsed) && parsed.length > 0) setCategories(parsed);
      }
    } catch {}
  }, []);

  const saveAccounts = (updated: Account[]) => {
    setAccounts(updated);
    try {
      localStorage.setItem('cadence_budget_accounts_v11', JSON.stringify(updated));
    } catch {}
  };

  const handleAddAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accNameDraft.trim()) return;
    const balance = parseFloat(accBalanceDraft) || 0;
    const newAcc: Account = {
      id: `acc_${Date.now().toString(36)}`,
      name: accNameDraft.trim(),
      balance,
      type: 'Account',
    };
    saveAccounts([...accounts, newAcc]);
    setAccNameDraft('');
    setAccBalanceDraft('');
    setAddingAccount(false);
  };

  const commitAccountBalance = () => {
    if (!editingAccId) return;
    const val = parseFloat(editingAccBalance);
    if (!isNaN(val)) {
      saveAccounts(accounts.map((a) => (a.id === editingAccId ? { ...a, balance: val } : a)));
    }
    setEditingAccId(null);
  };

  const handleDeleteAccount = (id: string) => {
    saveAccounts(accounts.filter((a) => a.id !== id));
  };

  const saveCategories = (updated: BudgetCategory[]) => {
    setCategories(updated);
    try {
      localStorage.setItem('cadence_budget_categories_v11', JSON.stringify(updated));
    } catch {}
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!catNameDraft.trim()) return;
    const budget = Math.max(0, parseFloat(catBudgetDraft) || 0);
    const newCat: BudgetCategory = {
      id: `cat_${Date.now().toString(36)}`,
      name: catNameDraft.trim(),
      budget,
      icon: '',
    };
    saveCategories([...categories, newCat]);
    setCatNameDraft('');
    setCatBudgetDraft('');
    setAddingCategory(false);
  };

  const commitCategoryBudget = () => {
    if (!editingCatId) return;
    const nextVal = Math.max(0, parseFloat(editingCatBudget) || 0);
    saveCategories(categories.map((c) => (c.id === editingCatId ? { ...c, budget: nextVal } : c)));
    setEditingCatId(null);
  };

  const handleDeleteCategory = (id: string) => {
    saveCategories(categories.filter((c) => c.id !== id));
  };

  // Add / Edit Transaction Modal
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [editingTxId, setEditingTxId] = useState<string | null>(null);
  const [newDesc, setNewDesc] = useState<string>('');
  const [newAmount, setNewAmount] = useState<string>('');
  const [newType, setNewType] = useState<'Expense' | 'Income'>('Expense');
  const [newCategory, setNewCategory] = useState<string>('Groceries');
  const [newDate, setNewDate] = useState<string>(() => localDateKey());

  const openNewTransaction = () => {
    setEditingTxId(null);
    setNewDesc('');
    setNewAmount('');
    setNewType('Expense');
    setNewCategory(categories[0]?.name || 'Groceries');
    setNewDate(localDateKey());
    setShowAddModal(true);
  };

  const openEditTransaction = (tx: Transaction) => {
    setEditingTxId(tx.id);
    setNewDesc(tx.description);
    setNewAmount(String(tx.amount));
    setNewType(tx.type);
    setNewCategory(tx.category);
    setNewDate(tx.date || localDateKey());
    setShowAddModal(true);
  };

  useEffect(() => {
    const onQuick = (e: Event) => {
      if ((e as CustomEvent).detail?.module === 'finance') openNewTransaction();
    };
    window.addEventListener('cadence:quick-create', onQuick);
    if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('quick') === '1') {
      openNewTransaction();
    }
    return () => window.removeEventListener('cadence:quick-create', onQuick);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!showAddModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowAddModal(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showAddModal]);

  const handleAddTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(newAmount);
    if (!newDesc.trim() || isNaN(amt) || amt <= 0) return;

    const payload = {
      description: newDesc.trim(),
      amount: amt,
      type: newType,
      category: newCategory,
      date: newDate,
    };
    if (editingTxId) {
      await updateItem(editingTxId, payload);
    } else {
      await addItem(payload);
    }

    setEditingTxId(null);
    setNewDesc('');
    setNewAmount('');
    setShowAddModal(false);
  };

  // Calculations (current month for monthly view & allocation)
  const currentYm = localYearMonth();
  const currentMonthTx = transactions.filter((t) => (t.date || '').startsWith(currentYm));

  const totalIncome = currentMonthTx
    .filter((t) => t.type === 'Income')
    .reduce((sum, t) => sum + (t.amount || 0), 0);

  const totalExpense = currentMonthTx
    .filter((t) => t.type === 'Expense')
    .reduce((sum, t) => sum + (t.amount || 0), 0);

  const netBalance = totalIncome - totalExpense;

  // Category spending for the current month
  const categorySpending = categories.map((cat) => {
    const spent = currentMonthTx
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
          const ym = localYearMonth(d);
          const inMonth = transactions.filter((t) => (t.date || '').startsWith(ym));
          return {
            label: d.toLocaleDateString(undefined, { month: 'short' }),
            income: inMonth.filter((t) => t.type === 'Income').reduce((a, t) => a + t.amount, 0),
            spent: inMonth.filter((t) => t.type === 'Expense').reduce((a, t) => a + t.amount, 0),
          };
        });
        const ym = localYearMonth();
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
                onClick={() => setAddingCategory((v) => !v)}
                className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono text-white flex items-center gap-1.5 transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{addingCategory ? 'Cancel' : 'Category'}</span>
              </button>
            </div>
          </div>

          {addingCategory && (
            <form
              onSubmit={handleAddCategory}
              className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.08] flex flex-col sm:flex-row gap-2.5 text-xs font-mono"
            >
              <input
                autoFocus
                required
                value={catNameDraft}
                onChange={(e) => setCatNameDraft(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Escape') setAddingCategory(false); }}
                placeholder="Category name (e.g. Travel)"
                className="flex-1 bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-white/30"
              />
              <input
                type="number"
                step="any"
                min="0"
                value={catBudgetDraft}
                onChange={(e) => setCatBudgetDraft(e.target.value)}
                placeholder={`Monthly target (${currency.code})`}
                className="sm:w-44 bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-white/30"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-white text-black font-semibold hover:bg-zinc-200 transition shrink-0"
              >
                Add
              </button>
            </form>
          )}

          {/* Clean responsive category cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-3.5">
            {categorySpending.map((cat) => {
              const isEditingThis = editingCatId === cat.id;
              return (
                <div
                  key={cat.id}
                  onClick={() => {
                    if (!isEditingThis) {
                      setEditingCatId(cat.id);
                      setEditingCatBudget(cat.budget > 0 ? String(cat.budget) : '');
                    }
                  }}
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
                        className="opacity-0 group-hover:opacity-100 [@media(hover:none)]:opacity-100 p-1 text-zinc-500 hover:text-rose-400 transition"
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
                    {isEditingThis ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          commitCategoryBudget();
                        }}
                        onClick={(e) => e.stopPropagation()}
                        className="mt-1.5 flex items-center gap-1.5"
                      >
                        <input
                          autoFocus
                          type="number"
                          step="any"
                          min="0"
                          value={editingCatBudget}
                          onChange={(e) => setEditingCatBudget(e.target.value)}
                          onBlur={commitCategoryBudget}
                          onKeyDown={(e) => { if (e.key === 'Escape') setEditingCatId(null); }}
                          placeholder={`Target (${currency.code})`}
                          className="w-full bg-black/60 border border-white/20 rounded-lg px-2 py-1 text-[11px] font-mono text-white focus:outline-none"
                        />
                      </form>
                    ) : (
                      <div className="mt-1 flex flex-wrap items-baseline justify-between gap-1 text-[11px] font-mono">
                        <span className="text-zinc-200 whitespace-nowrap">{formatCurrency(cat.spent)}</span>
                        <span className="text-zinc-500 whitespace-nowrap">
                          {cat.budget > 0 ? `/ ${formatCurrency(cat.budget)}` : '/ Set target'}
                        </span>
                      </div>
                    )}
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
                      style={{ width: `${cat.pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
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
                onClick={() => setAddingAccount((v) => !v)}
                className="text-xs font-mono text-zinc-400 hover:text-white transition flex items-center gap-1"
              >
                <Plus className="w-3 h-3" />
                <span>{addingAccount ? 'Cancel' : 'Add'}</span>
              </button>
            </div>

            {addingAccount && (
              <form onSubmit={handleAddAccount} className="space-y-2 text-xs font-mono pb-2 border-b border-white/[0.06]">
                <input
                  autoFocus
                  required
                  value={accNameDraft}
                  onChange={(e) => setAccNameDraft(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Escape') setAddingAccount(false); }}
                  placeholder="Account name (e.g. Savings)"
                  className="w-full bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-white focus:outline-none"
                />
                <div className="flex gap-2">
                  <input
                    type="number"
                    step="any"
                    value={accBalanceDraft}
                    onChange={(e) => setAccBalanceDraft(e.target.value)}
                    placeholder="Starting balance"
                    className="flex-1 bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-white focus:outline-none"
                  />
                  <button type="submit" className="px-3 py-1.5 rounded-lg bg-white text-black font-semibold hover:bg-zinc-200">
                    Save
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-2">
              {accounts.map((acc) => {
                const isEditingAcc = editingAccId === acc.id;
                return (
                  <div
                    key={acc.id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.04] text-xs font-mono group gap-2"
                  >
                    <span className="text-zinc-300 truncate">{acc.name}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      {isEditingAcc ? (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            commitAccountBalance();
                          }}
                        >
                          <input
                            autoFocus
                            type="number"
                            step="any"
                            value={editingAccBalance}
                            onChange={(e) => setEditingAccBalance(e.target.value)}
                            onBlur={commitAccountBalance}
                            onKeyDown={(e) => { if (e.key === 'Escape') setEditingAccId(null); }}
                            className="w-24 bg-black/60 border border-white/20 rounded-md px-2 py-0.5 text-right text-white focus:outline-none"
                          />
                        </form>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingAccId(acc.id);
                            setEditingAccBalance(String(acc.balance));
                          }}
                          title="Click to update balance"
                          className="font-semibold text-white hover:text-amber-300 transition"
                        >
                          {formatCurrency(acc.balance)}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteAccount(acc.id)}
                        className="opacity-0 group-hover:opacity-100 [@media(hover:none)]:opacity-100 text-zinc-600 hover:text-rose-400 transition"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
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
                onClick={openNewTransaction}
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
                    onClick={() => openEditTransaction(tx)}
                    title="Click to edit transaction"
                    className="p-2.5 rounded-xl bg-white/[0.02] hover:bg-white/[0.04] border border-white/[0.04] flex items-center justify-between gap-3 group cursor-pointer transition"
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
                          {tx.category} • {formatDatePref(tx.date, appearance.dateFormat)}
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
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirmDeleteIfEnabled(tx.description, appearance.confirmDelete)) {
                            deleteItem(tx.id);
                          }
                        }}
                        className="opacity-0 group-hover:opacity-100 [@media(hover:none)]:opacity-100 p-1 text-zinc-500 hover:text-rose-400 transition"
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
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setShowAddModal(false)}
        >
          <div
            className="max-w-md w-full bg-[#141418] border border-white/20 rounded-2xl p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">
                {editingTxId ? 'Edit Transaction' : 'Record Transaction'}
              </h3>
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
                  autoFocus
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
                    min="0.01"
                    required
                    value={newAmount}
                    onChange={(e) => setNewAmount(e.target.value)}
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
