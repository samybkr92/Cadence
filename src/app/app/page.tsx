'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  CheckSquare,
  CalendarCheck,
  Dumbbell,
  Utensils,
  ShoppingCart,
  GraduationCap,
  Cpu,
  BookOpen,
  Wallet,
  Sparkles,
  Target,
  Compass,
  Lightbulb,
  Film,
  Play,
  Pause,
  RotateCcw,
  Clock,
  ArrowRight,
  Flame,
  Check,
  Edit2,
  Square,
  Moon as MoonIcon,
  Salad as SaladIcon,
  Smartphone as SmartphoneIcon,
  Ban as BanIcon,
  Droplet as DropletIcon,
  Laptop as LaptopIcon,
  Dumbbell as DumbbellIcon,
  BookOpen as BookOpenIcon,
} from 'lucide-react';
import { PageCover } from '@/components/notion/PageCover';
import { NotionBlockEditor } from '@/components/notion/NotionBlockEditor';
import { FlipClock } from '@/components/notion/FlipClock';
import { useCadenceModule } from '@/lib/useCadenceModule';

interface TodoItem {
  id: string;
  title: string;
  tag: 'To do' | 'In progress' | 'Done';
  dueDate: string;
}

const CORE_HABITS = [
  { id: 'h1', name: 'Sleep 7-8h', icon: MoonIcon },
  { id: 'h2', name: 'Healthy meals', icon: SaladIcon },
  { id: 'h3', name: 'Screen time ≤ 90m', icon: SmartphoneIcon },
  { id: 'h4', name: 'No bad habits', icon: BanIcon },
  { id: 'h5', name: 'Drink 2L water', icon: DropletIcon },
  { id: 'h6', name: 'Deep Work ≥ 2h', icon: LaptopIcon },
  { id: 'h7', name: 'Exercise 30m', icon: DumbbellIcon },
  { id: 'h8', name: 'Read 30m', icon: BookOpenIcon },
];

export default function WorkspaceOverview() {
  const [workspaceName, setWorkspaceName] = useState<string>('My Workspace');
  const [isEditingTitle, setIsEditingTitle] = useState<boolean>(false);
  const [currentDay, setCurrentDay] = useState<string>('Monday');
  const [todayHabits, setTodayHabits] = useState<Record<string, boolean>>({});
  const [todayClasses, setTodayClasses] = useState<{ time: string; subject: string }[]>([]);

  // Tasks from real user module
  const { items: todos, updateItem } = useCadenceModule<TodoItem>('todos');

  // Pomodoro timer
  const [timerSeconds, setTimerSeconds] = useState<number>(25 * 60);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [pomodorosDone, setPomodorosDone] = useState<number>(0);

  useEffect(() => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const day = days[new Date().getDay()];
    setCurrentDay(day);

    // Load saved workspace name and habits
    try {
      const savedTitle = localStorage.getItem('cadence_workspace_title');
      if (savedTitle) setWorkspaceName(savedTitle);
      const saved = localStorage.getItem('cadence_today_habits');
      if (saved) setTodayHabits(JSON.parse(saved));

      // Load today's classes from study timetable
      const savedSched = localStorage.getItem('cadence_study_schedule');
      if (savedSched) {
        const parsed = JSON.parse(savedSched);
        const daySlots = parsed[day];
        if (daySlots) {
          const entries = Object.entries(daySlots)
            .filter(([_, cell]: any) => cell && cell.code)
            .map(([slot, cell]: any) => ({ time: slot, subject: cell.code }));
          setTodayClasses(entries);
        }
      }
    } catch (e) {}
  }, []);

  const handleSaveTitle = (val: string) => {
    setWorkspaceName(val);
    try {
      localStorage.setItem('cadence_workspace_title', val);
    } catch (e) {}
  };

  // Timer interval
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (timerRunning && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev - 1);
      }, 1000);
    } else if (timerSeconds === 0) {
      setTimerRunning(false);
      setPomodorosDone((p) => p + 1);
      setTimerSeconds(25 * 60);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timerRunning, timerSeconds]);

  const toggleTodayHabit = (id: string) => {
    const updated = { ...todayHabits, [id]: !todayHabits[id] };
    setTodayHabits(updated);
    try {
      localStorage.setItem('cadence_today_habits', JSON.stringify(updated));
    } catch (e) {}
  };

  const habitsCompletedCount = Object.values(todayHabits).filter(Boolean).length;
  const habitPct = Math.round((habitsCompletedCount / CORE_HABITS.length) * 100);
  const pendingTodos = todos.filter((t) => t.tag !== 'Done');

  const formatTimer = (s: number) => {
    const mins = Math.floor(s / 60)
      .toString()
      .padStart(2, '0');
    const secs = (s % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };

  return (
    <div className="w-full min-h-full p-4 sm:p-6 lg:p-10 max-w-7xl mx-auto flex flex-col space-y-8">
      {/* Notion Cover Banner with Editable Title */}
      <div className="relative">
        <PageCover
          pageId="overview"
          title={workspaceName}
          subtitle=""
          coverGradient="from-[#1d2738] via-[#151a24] to-[#111114]"
        />

      </div>

      {/* Hero Grid: Flip Clock & Today's Schedule & Habits */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Column: FlipClock + Pomodoro Focus */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          {/* Flip Clock Card */}
          <div className="p-6 rounded-2xl bg-[#141418] border border-white/[0.08] shadow-xl flex flex-col items-center justify-center">
            <FlipClock color="black" />
          </div>

          {/* Pomodoro Focus Timer Card */}
          <div className="flex-1 p-5 rounded-2xl bg-[#18181d] border border-white/[0.08] shadow-lg flex flex-col items-center justify-between space-y-4">
            <div className="w-full flex items-center justify-between">
              <span className="text-sm font-medium text-zinc-300 flex items-center gap-1.5">Focus timer
              </span>
              <span className="text-xs font-mono text-zinc-500">{pomodorosDone} sessions done</span>
            </div>

            <div className="text-4xl font-mono font-extrabold tracking-tight text-white py-2">
              {formatTimer(timerSeconds)}
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setTimerRunning(!timerRunning)}
                className={`px-5 py-2 rounded-xl text-xs font-mono font-bold transition flex items-center gap-2 ${
                  timerRunning
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    : 'bg-white text-black hover:bg-zinc-200'
                }`}
              >
                {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{timerRunning ? 'Pause' : 'Start Focus'}</span>
              </button>
              <button
                onClick={() => {
                  setTimerRunning(false);
                  setTimerSeconds(25 * 60);
                }}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Today's Schedule & Habits */}
        <div className="lg:col-span-8 flex flex-col space-y-6">
          {/* Today's Schedule / Timetable */}
          <div className="p-5 rounded-2xl bg-[#121216] border border-white/[0.08] shadow-lg space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-white">
                  Today&apos;s Schedule — {currentDay}
                </h3>
              </div>
              <Link
                href="/app/study"
                className="text-xs font-mono text-blue-400 hover:text-blue-300 flex items-center gap-1 transition"
              >
                <span>Open timetable</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            {todayClasses.length === 0 ? (
              <div className="py-8 text-center text-zinc-500 font-mono text-xs border border-dashed border-white/5 rounded-xl">
                No classes or events scheduled for {currentDay}.{' '}
                <Link href="/app/study" className="text-zinc-300 underline hover:text-white">
                  Add events in your timetable →
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {todayClasses.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-[#18181d] border border-white/[0.05] flex items-center justify-between"
                  >
                    <div>
                      <div className="text-sm font-semibold text-zinc-200">{item.subject}</div>
                      <div className="text-xs font-mono text-zinc-500 mt-0.5">{item.time}</div>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-blue-500/20 text-blue-300 border border-blue-500/30">
                      Class
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Today's Habit Tracker Matrix */}
          <div className="p-5 rounded-2xl bg-[#121216] border border-white/[0.08] shadow-lg space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-white">Today&apos;s Habits Check-in</h3>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono text-emerald-400 font-bold">
                  {habitsCompletedCount}/{CORE_HABITS.length} done ({habitPct}%)
                </span>
                <Link
                  href="/app/habits"
                  className="text-xs font-mono text-zinc-400 hover:text-white transition"
                >
                  View month
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {CORE_HABITS.map((habit) => {
                const done = Boolean(todayHabits[habit.id]);
                return (
                  <button
                    key={habit.id}
                    onClick={() => toggleTodayHabit(habit.id)}
                    className={`p-3 rounded-xl border text-left transition flex items-center justify-between ${
                      done
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                        : 'bg-[#18181d] border-white/[0.06] text-zinc-400 hover:text-white hover:border-white/15'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <habit.icon className="w-4 h-4 shrink-0" />
                      <span className="text-xs font-medium line-clamp-1">{habit.name}</span>
                    </div>
                    <div
                      className={`w-4 h-4 rounded flex items-center justify-center shrink-0 ${
                        done ? 'bg-emerald-500 text-black' : 'border border-zinc-600'
                      }`}
                    >
                      {done && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Real Pending Tasks */}
          {pendingTodos.length > 0 && (
            <div className="p-5 rounded-2xl bg-[#121216] border border-white/[0.08] shadow-lg space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-white">Active Tasks</h3>
                </div>
                <Link
                  href="/app/todos"
                  className="text-xs font-mono text-zinc-400 hover:text-white transition"
                >
                  View All ({todos.length}) →
                </Link>
              </div>

              <div className="divide-y divide-white/[0.05]">
                {pendingTodos.slice(0, 4).map((task) => (
                  <div key={task.id} className="py-2.5 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <button
                        onClick={() => updateItem(task.id, { tag: 'Done' })}
                        className="text-zinc-600 hover:text-emerald-400 transition"
                      >
                        <Square className="w-4 h-4" />
                      </button>
                      <span className="text-sm text-zinc-200">{task.title}</span>
                    </div>
                    <span className="text-xs font-mono text-zinc-500">{task.dueDate}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Notion Quick Navigation Gallery */}
      <div className="space-y-4">
        <h3 className="text-xs font-mono uppercase tracking-widest text-zinc-500 font-semibold">
          Your spaces
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          {[
            { title: 'Tasks', icon: CheckSquare, color: '#60a5fa', href: '/app/todos', desc: 'To-dos and projects' },
            { title: 'Habits', icon: CalendarCheck, color: '#4ade80', href: '/app/habits', desc: 'Daily check-ins' },
            { title: 'Workouts', icon: Dumbbell, color: '#fb7185', href: '/app/gym', desc: 'Sessions and sets' },
            { title: 'Study', icon: GraduationCap, color: '#a78bfa', href: '/app/study', desc: 'Timetable' },
            { title: 'Groceries', icon: ShoppingCart, color: '#facc15', href: '/app/groceries', desc: 'Shopping list' },
            { title: 'Watchlist', icon: Film, color: '#f87171', href: '/app/movies', desc: 'Films and shows' },
            { title: 'Budget', icon: Wallet, color: '#34d399', href: '/app/budget', desc: 'Spending' },
            { title: 'Wishlist', icon: Sparkles, color: '#c084fc', href: '/app/wishlist', desc: 'Saving for' },
            { title: 'Skills', icon: Cpu, color: '#38bdf8', href: '/app/skills', desc: 'Certifications' },
            { title: 'Reading', icon: BookOpen, color: '#f472b6', href: '/app/books', desc: 'Books' },
            { title: 'Meals', icon: Utensils, color: '#fb923c', href: '/app/meals', desc: 'Weekly plan' },
            { title: 'Goals', icon: Target, color: '#fbbf24', href: '/app/goals', desc: 'This month' },
          ].map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className="p-4 rounded-2xl bg-[#121216] border border-white/[0.06] hover:border-white/[0.18] hover:bg-white/[0.02] transition flex flex-col justify-between space-y-2 group"
            >
              <item.icon className="w-5 h-5" style={{ color: item.color }} />
              <div>
                <div className="text-xs font-semibold text-white transition line-clamp-1">
                  {item.title}
                </div>
                <div className="text-[10px] font-mono text-zinc-500 mt-0.5">{item.desc}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Notion Block Customizer Section */}
      <NotionBlockEditor pageId="overview" />
    </div>
  );
}
