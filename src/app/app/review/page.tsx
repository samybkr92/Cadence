'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  BarChart3,
  Download,
  Printer,
  CheckSquare,
  GraduationCap,
  Wallet,
  Target,
  BookOpen,
  CalendarCheck,
  Crown,
} from 'lucide-react';
import { PageCover } from '@/components/notion/PageCover';
import { useCadenceModule } from '@/lib/useCadenceModule';
import { useHabits } from '@/lib/habits';
import { useCurrency } from '@/context/CurrencyContext';
import { usePlan } from '@/lib/billing';
import { localYearMonth } from '@/lib/dates';

function downloadCsv(filename: string, rows: (string | number)[][]) {
  const escape = (v: string | number) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = rows.map((r) => r.map(escape).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function WeeklyReviewPage() {
  const { items: todos } = useCadenceModule<any>('todos', (r) => r);
  const { items: txs } = useCadenceModule<any>('budget', (r) => r);
  const { items: goals } = useCadenceModule<any>('goals', (r) => r);
  const { items: books } = useCadenceModule<any>('books', (r) => r);
  const { habits, matrix, today } = useHabits();
  const { formatCurrency } = useCurrency();
  const { planDef } = usePlan();
  const [subjects, setSubjects] = useState<any[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('cadence_study_subjects');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setSubjects(parsed);
      }
    } catch {}
  }, []);

  const ym = localYearMonth();

  const stats = useMemo(() => {
    const doneTasks = todos.filter((t: any) => t.tag === 'Done' || t.completed).length;
    const openTasks = todos.length - doneTasks;

    const monthTx = txs.filter((t: any) => String(t.date || '').startsWith(ym));
    const income = monthTx
      .filter((t: any) => t.type === 'Income')
      .reduce((s: number, t: any) => s + (Number(t.amount) || 0), 0);
    const expenses = monthTx
      .filter((t: any) => t.type === 'Expense')
      .reduce((s: number, t: any) => s + (Number(t.amount) || 0), 0);

    const habitsDoneToday = habits.filter((h) => matrix[today]?.[h.id]).length;

    const allCh = subjects.flatMap((s: any) => (Array.isArray(s.chapters) ? s.chapters : []));
    const chDone = allCh.filter((c: any) => c.status === 'done' || c.completed).length;
    const loggedMins = allCh.reduce((s: number, c: any) => s + (Number(c.loggedMinutes) || 0), 0);

    const avgGoal = goals.length
      ? Math.round(
          goals.reduce(
            (s: number, g: any) =>
              s + Math.min(100, ((Number(g.currentValue ?? g.progress) || 0) / Math.max(1, Number(g.targetValue ?? g.target) || 1)) * 100),
            0
          ) / goals.length
        )
      : 0;

    const booksFinished = books.filter((b: any) => b.status === 'Completed').length;

    return {
      doneTasks,
      openTasks,
      income,
      expenses,
      net: income - expenses,
      habitsDoneToday,
      habitsTotal: habits.length,
      chDone,
      chTotal: allCh.length,
      loggedMins,
      avgGoal,
      booksFinished,
      booksTotal: books.length,
    };
  }, [todos, txs, ym, habits, matrix, today, subjects, goals, books]);

  const exportTasksCsv = () => {
    downloadCsv(`cadence_tasks_${ym}.csv`, [
      ['Title', 'Status', 'Due Date'],
      ...todos.map((t: any) => [t.title || '', t.tag || (t.completed ? 'Done' : 'To do'), t.dueDate || '']),
    ]);
  };

  const exportBudgetCsv = () => {
    downloadCsv(`cadence_budget_${ym}.csv`, [
      ['Date', 'Description', 'Type', 'Category', 'Amount'],
      ...txs.map((t: any) => [t.date || '', t.description || t.title || '', t.type || '', t.category || '', Number(t.amount) || 0]),
    ]);
  };

  const exportStudyCsv = () => {
    const rows: (string | number)[][] = [['Subject', 'Chapter', 'Status', 'Priority', 'Mastery', 'Logged Minutes', 'Next Review']];
    subjects.forEach((s: any) => {
      (s.chapters || []).forEach((c: any) => {
        rows.push([
          s.code || s.name || '',
          c.name || '',
          c.status || '',
          c.priority || '',
          c.mastery ?? '',
          c.loggedMinutes ?? 0,
          c.nextReviewDate || '',
        ]);
      });
    });
    downloadCsv(`cadence_study_${ym}.csv`, rows);
  };

  const exportGoalsCsv = () => {
    downloadCsv(`cadence_goals_${ym}.csv`, [
      ['Title', 'Current', 'Target', 'Unit', 'Progress %'],
      ...goals.map((g: any) => {
        const cur = Number(g.currentValue ?? g.progress) || 0;
        const tgt = Math.max(1, Number(g.targetValue ?? g.target) || 1);
        return [g.title || '', cur, tgt, g.unit || '', Math.min(100, Math.round((cur / tgt) * 100))];
      }),
    ]);
  };

  const exportHabitsCsv = () => {
    const daysInMonth = new Date(Number(ym.slice(0, 4)), Number(ym.slice(5, 7)), 0).getDate();
    const header = ['Habit', ...Array.from({ length: daysInMonth }, (_, i) => `D${i + 1}`)];
    const rows = habits.map((h) => [
      h.name,
      ...Array.from({ length: daysInMonth }, (_, i) => (matrix[i + 1]?.[h.id] ? '1' : '0')),
    ]);
    downloadCsv(`cadence_habits_${ym}.csv`, [header, ...rows]);
  };

  return (
    <div className="w-full min-h-full p-4 sm:p-6 lg:p-10 max-w-6xl mx-auto flex flex-col gap-6">
      <PageCover
        pageId="review"
        title="Weekly Review"
        subtitle="Cross-module snapshot, progress trends, and CSV / PDF exports."
      >
        <div className="flex flex-wrap items-center gap-2 no-print">
          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-black text-xs font-semibold hover:bg-zinc-200 transition"
          >
            <Printer className="w-3.5 h-3.5" /> Save PDF
          </button>
          <Link
            href="/app/settings?tab=billing"
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.06] border border-white/[0.1] text-xs text-zinc-200 hover:bg-white/[0.12] transition"
          >
            <Crown className="w-3.5 h-3.5 text-amber-400" /> {planDef.name}
          </Link>
        </div>
      </PageCover>

      {/* Summary Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="cad-card p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <CheckSquare className="w-4 h-4 text-blue-400" /> Tasks
          </div>
          <div className="text-3xl font-bold text-white tabular-nums">
            {stats.doneTasks}<span className="text-lg text-zinc-500 font-normal">/{stats.doneTasks + stats.openTasks}</span>
          </div>
          <p className="text-xs text-zinc-500">{stats.openTasks} open remaining</p>
        </div>

        <div className="cad-card p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <CalendarCheck className="w-4 h-4 text-emerald-400" /> Habits today
          </div>
          <div className="text-3xl font-bold text-white tabular-nums">
            {stats.habitsDoneToday}<span className="text-lg text-zinc-500 font-normal">/{stats.habitsTotal}</span>
          </div>
          <p className="text-xs text-zinc-500">
            {stats.habitsTotal ? `${Math.round((stats.habitsDoneToday / stats.habitsTotal) * 100)}% checked in today` : 'No habits yet'}
          </p>
        </div>

        <div className="cad-card p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <GraduationCap className="w-4 h-4 text-violet-400" /> Study mastery
          </div>
          <div className="text-3xl font-bold text-white tabular-nums">
            {stats.chDone}<span className="text-lg text-zinc-500 font-normal">/{stats.chTotal}</span>
          </div>
          <p className="text-xs text-zinc-500">
            {Math.floor(stats.loggedMins / 60)}h {stats.loggedMins % 60}m logged across {subjects.length} subject{subjects.length === 1 ? '' : 's'}
          </p>
        </div>

        <div className="cad-card p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <Wallet className="w-4 h-4 text-emerald-400" /> Cashflow ({ym})
          </div>
          <div className={`text-3xl font-bold tabular-nums ${stats.net >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {formatCurrency(stats.net)}
          </div>
          <p className="text-xs text-zinc-500">
            In {formatCurrency(stats.income)} · Out {formatCurrency(stats.expenses)}
          </p>
        </div>

        <div className="cad-card p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <Target className="w-4 h-4 text-amber-400" /> Goals average
          </div>
          <div className="text-3xl font-bold text-white tabular-nums">{stats.avgGoal}%</div>
          <p className="text-xs text-zinc-500">{goals.length} active goal{goals.length === 1 ? '' : 's'}</p>
        </div>

        <div className="cad-card p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <BookOpen className="w-4 h-4 text-pink-400" /> Reading
          </div>
          <div className="text-3xl font-bold text-white tabular-nums">
            {stats.booksFinished}<span className="text-lg text-zinc-500 font-normal">/{stats.booksTotal}</span>
          </div>
          <p className="text-xs text-zinc-500">Books finished on your shelf</p>
        </div>
      </div>

      {/* Export Center */}
      <section className="cad-card p-5 space-y-3 no-print">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-sky-400" /> Export reports (CSV / PDF)
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">Download clean spreadsheets for Excel, Google Sheets, or Notion.</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2.5 pt-1">
          <button
            type="button"
            onClick={exportTasksCsv}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] text-xs text-white transition"
          >
            <Download className="w-3.5 h-3.5" /> Tasks CSV
          </button>
          <button
            type="button"
            onClick={exportHabitsCsv}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] text-xs text-white transition"
          >
            <Download className="w-3.5 h-3.5" /> Habits CSV
          </button>
          <button
            type="button"
            onClick={exportGoalsCsv}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] text-xs text-white transition"
          >
            <Download className="w-3.5 h-3.5" /> Goals CSV
          </button>
          <button
            type="button"
            onClick={exportBudgetCsv}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] text-xs text-white transition"
          >
            <Download className="w-3.5 h-3.5" /> Budget CSV
          </button>
          <button
            type="button"
            onClick={exportStudyCsv}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] text-xs text-white transition"
          >
            <Download className="w-3.5 h-3.5" /> Study Chapters CSV
          </button>
        </div>
      </section>
    </div>
  );
}
