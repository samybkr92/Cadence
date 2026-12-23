'use client';

import React, { useMemo, useState } from 'react';
import { Plus, Trash2, Check, List, Columns3, Calendar, Circle, CircleDot, Pencil } from 'lucide-react';
import { useCadenceModule } from '@/lib/useCadenceModule';
import { PageCover } from '@/components/notion/PageCover';
import { daysUntil, parseLocalDate } from '@/lib/dates';

type Status = 'To do' | 'In progress' | 'Done';

interface TodoItem {
  id: string;
  title: string;
  tag: Status;
  dueDate: string;
  notes?: string;
  completed?: boolean;
  createdAt?: string;
}

const STATUSES: Status[] = ['To do', 'In progress', 'Done'];

const STATUS_STYLE: Record<Status, { color: string; label: string }> = {
  'To do': { color: '#a1a1aa', label: 'To do' },
  'In progress': { color: '#60a5fa', label: 'In progress' },
  Done: { color: '#4ade80', label: 'Done' },
};

function normalizeTodo(raw: any): TodoItem {
  let tag: Status = 'To do';
  if (raw.tag === 'In progress') tag = 'In progress';
  if (raw.tag === 'Done' || raw.completed === true) tag = 'Done';
  return {
    id: raw.id || `todo_${Date.now()}`,
    title: raw.title || 'Untitled task',
    tag,
    dueDate: raw.dueDate || '',
    notes: raw.notes || '',
    completed: tag === 'Done',
    createdAt: raw.createdAt,
  };
}

import { useAppearance, formatDatePref, confirmDeleteIfEnabled } from '@/lib/appearance';

function formatDue(due: string, fmt: ReturnType<typeof useAppearance>['appearance']['dateFormat'] = 'pretty') {
  if (!due) return '';
  const d = parseLocalDate(due);
  if (!d) return due;
  const diff = daysUntil(due);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff === -1) return 'Yesterday';
  return formatDatePref(due, fmt);
}

function isOverdue(t: TodoItem) {
  if (!t.dueDate || t.tag === 'Done') return false;
  const diff = daysUntil(t.dueDate);
  return diff !== null && diff < 0;
}

export default function TasksPage() {
  const { appearance } = useAppearance();
  const safeDelete = (id: string, title: string) => {
    if (confirmDeleteIfEnabled(title, appearance.confirmDelete)) deleteItem(id);
  };
  const { items: todos, loading, addItem, deleteItem, updateItem } = useCadenceModule<TodoItem>(
    'todos',
    normalizeTodo
  );

  const [view, setView] = useState<'list' | 'board'>('list');
  const [filter, setFilter] = useState<'All' | Status>('All');
  const [title, setTitle] = useState('');
  const [due, setDue] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dropCol, setDropCol] = useState<Status | null>(null);
  const inputRef = React.useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    const focusInput = () => inputRef.current?.focus();
    const onQuick = (e: Event) => {
      if ((e as CustomEvent).detail?.module === 'todo') focusInput();
    };
    window.addEventListener('cadence:quick-create', onQuick);
    if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('quick') === '1') {
      setTimeout(focusInput, 50);
    }
    return () => window.removeEventListener('cadence:quick-create', onQuick);
  }, []);

  const counts = useMemo(() => {
    const c: Record<Status, number> = { 'To do': 0, 'In progress': 0, Done: 0 };
    todos.forEach((t) => c[t.tag]++);
    return c;
  }, [todos]);
  const total = todos.length;
  const pct = total ? Math.round((counts.Done / total) * 100) : 0;
  const overdue = todos.filter(isOverdue).length;

  const visible = useMemo(() => {
    const order: Record<Status, number> = { 'In progress': 0, 'To do': 1, Done: 2 };
    return todos
      .filter((t) => filter === 'All' || t.tag === filter)
      .sort((a, b) => {
        if (order[a.tag] !== order[b.tag]) return order[a.tag] - order[b.tag];
        return (a.dueDate || '9999-99-99').localeCompare(b.dueDate || '9999-99-99');
      });
  }, [todos, filter]);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await addItem({ title: title.trim(), tag: 'To do', dueDate: due, completed: false });
    setTitle('');
    setDue('');
  };

  const commitRename = () => {
    if (!editingId) return;
    const clean = editingTitle.trim();
    if (clean) updateItem(editingId, { title: clean });
    setEditingId(null);
    setEditingTitle('');
  };

  const setStatus = (t: TodoItem, tag: Status) => updateItem(t.id, { tag, completed: tag === 'Done' });
  const toggleDone = (t: TodoItem) => setStatus(t, t.tag === 'Done' ? 'To do' : 'Done');

  const stats = [
    { label: 'Open', value: counts['To do'], color: '#a1a1aa' },
    { label: 'In progress', value: counts['In progress'], color: '#60a5fa' },
    { label: 'Completed', value: `${pct}%`, color: '#4ade80' },
    { label: 'Overdue', value: overdue, color: '#fb7185' },
  ];

  return (
    <div className="w-full min-h-full p-4 sm:p-6 lg:p-10 max-w-6xl mx-auto flex flex-col gap-6">
      <PageCover pageId="todos" title="Tasks" subtitle="Everything on your plate.">
        <div className="flex items-center gap-1 p-1 rounded-full bg-white/[0.05]">
          {([
            ['list', 'List', List],
            ['board', 'Board', Columns3],
          ] as const).map(([id, label, Icon]) => (
            <button
              key={id}
              onClick={() => setView(id)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition ${
                view === id ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>
      </PageCover>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-[22px] p-5 border"
            style={{
              background: `linear-gradient(160deg, ${s.color}1f, ${s.color}08 70%)`,
              borderColor: `${s.color}26`,
            }}
          >
            <div className="text-xs text-zinc-400">{s.label}</div>
            <div className="mt-2 text-3xl font-semibold tracking-tight tabular-nums" style={{ color: s.color }}>
              {s.value}
            </div>
          </div>
        ))}
      </div>

      {/* Quick add */}
      <form
        onSubmit={add}
        className="flex items-center gap-2 p-2 pl-4 rounded-[20px] bg-white/[0.04] border border-white/[0.06] focus-within:border-white/20 transition"
      >
        <Plus className="w-4 h-4 text-zinc-500 shrink-0" />
        <input
          ref={inputRef}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a task"
          className="flex-1 min-w-0 bg-transparent border-none text-sm text-white placeholder:text-zinc-500 focus:outline-none"
        />
        <label title="Due date" className="flex items-center gap-1.5 px-2 sm:px-3 py-2 rounded-xl text-xs text-zinc-400 hover:bg-white/[0.05] cursor-pointer">
          <Calendar className="w-3.5 h-3.5" />
          <input
            type="date"
            value={due}
            onChange={(e) => setDue(e.target.value)}
            className="bg-transparent border-none text-xs text-zinc-300 focus:outline-none [color-scheme:dark] w-[22px] sm:w-[110px]"
          />
        </label>
        <button
          type="submit"
          disabled={!title.trim()}
          className="px-4 py-2 rounded-full bg-white text-black text-sm font-semibold disabled:opacity-40 transition"
        >
          Add
        </button>
      </form>

      {view === 'list' ? (
        <div className="rounded-[24px] bg-white/[0.025] border border-white/[0.06] overflow-hidden">
          <div className="flex items-center gap-1 p-2 border-b border-white/[0.05]">
            {(['All', ...STATUSES] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition flex items-center gap-1.5 ${
                  filter === f ? 'bg-white/[0.1] text-white' : 'text-zinc-500 hover:text-zinc-200'
                }`}
              >
                {f}
                <span className="text-zinc-500 tabular-nums">{f === 'All' ? total : counts[f]}</span>
              </button>
            ))}
          </div>

          {loading ? (
            <div className="p-4 space-y-2">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-12 rounded-xl bg-white/[0.04] animate-pulse" />
              ))}
            </div>
          ) : visible.length === 0 ? (
            <div className="py-16 flex flex-col items-center text-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-white/[0.06] flex items-center justify-center">
                <Check className="w-5 h-5 text-zinc-400" />
              </div>
              <div className="text-sm font-medium text-white">
                {total === 0 ? 'No tasks yet' : 'Nothing here'}
              </div>
              <div className="text-sm text-zinc-500">
                {total === 0 ? 'Add your first task above to get started.' : 'Try another filter.'}
              </div>
            </div>
          ) : (
            <ul className="divide-y divide-white/[0.04]">
              {visible.map((t) => {
                const done = t.tag === 'Done';
                const late = isOverdue(t);
                const isEditing = editingId === t.id;
                return (
                  <li key={t.id} className="group flex items-center gap-3 px-4 py-3 hover:bg-white/[0.02] transition">
                    <button
                      onClick={() => toggleDone(t)}
                      aria-label={done ? 'Mark as not done' : 'Mark as done'}
                      className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition ${
                        done ? 'bg-emerald-400 border-emerald-400' : 'border-zinc-600 hover:border-zinc-300'
                      }`}
                    >
                      {done && <Check className="w-3 h-3 text-black" strokeWidth={3} />}
                    </button>
                    {isEditing ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          commitRename();
                        }}
                        className="flex-1 min-w-0"
                      >
                        <input
                          autoFocus
                          value={editingTitle}
                          onChange={(e) => setEditingTitle(e.target.value)}
                          onBlur={commitRename}
                          onKeyDown={(e) => {
                            if (e.key === 'Escape') {
                              setEditingId(null);
                              setEditingTitle('');
                            }
                          }}
                          className="w-full bg-black/40 border border-white/20 rounded-lg px-2.5 py-1 text-sm text-white focus:outline-none"
                        />
                      </form>
                    ) : (
                      <span
                        onDoubleClick={() => {
                          setEditingId(t.id);
                          setEditingTitle(t.title);
                        }}
                        title="Double-click to rename"
                        className={`flex-1 min-w-0 truncate text-sm ${done ? 'text-zinc-500 line-through' : 'text-zinc-100'}`}
                      >
                        {t.title}
                      </span>
                    )}
                    {t.dueDate && (
                      <span className={`text-xs tabular-nums ${late ? 'text-rose-400' : 'text-zinc-500'}`}>
                        {formatDue(t.dueDate, appearance.dateFormat)}
                      </span>
                    )}
                    <select
                      value={t.tag}
                      onChange={(e) => setStatus(t, e.target.value as Status)}
                      className="text-xs font-medium rounded-full px-2.5 py-1 border-none focus:outline-none cursor-pointer"
                      style={{ background: `${STATUS_STYLE[t.tag].color}1f`, color: STATUS_STYLE[t.tag].color }}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s} className="bg-zinc-900 text-white">
                          {s}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => {
                        setEditingId(t.id);
                        setEditingTitle(t.title);
                      }}
                      aria-label="Rename task"
                      className="opacity-0 group-hover:opacity-100 [@media(hover:none)]:opacity-100 p-1.5 rounded-lg text-zinc-500 hover:text-white hover:bg-white/[0.05] transition"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => safeDelete(t.id, t.title)}
                      aria-label="Delete task"
                      className="opacity-0 group-hover:opacity-100 [@media(hover:none)]:opacity-100 p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-white/[0.05] transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {STATUSES.map((s) => {
            const col = todos.filter((t) => t.tag === s);
            const { color } = STATUS_STYLE[s];
            const Icon = s === 'Done' ? Check : s === 'In progress' ? CircleDot : Circle;
            const isDrop = dropCol === s && draggingId !== null;
            return (
              <div
                key={s}
                onDragOver={(e) => {
                  if (draggingId) {
                    e.preventDefault();
                    if (dropCol !== s) setDropCol(s);
                  }
                }}
                onDragLeave={() => {
                  if (dropCol === s) setDropCol(null);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (draggingId) {
                    const target = todos.find((t) => t.id === draggingId);
                    if (target && target.tag !== s) setStatus(target, s);
                  }
                  setDraggingId(null);
                  setDropCol(null);
                }}
                className={`rounded-[24px] p-3 border flex flex-col gap-2 min-h-[260px] transition ${
                  isDrop ? 'bg-white/[0.05] border-white/30' : 'bg-white/[0.025] border-white/[0.06]'
                }`}
              >
                <div className="flex items-center justify-between px-2 py-1">
                  <span className="flex items-center gap-2 text-sm font-medium text-white">
                    <Icon className="w-4 h-4" style={{ color }} />
                    {s}
                  </span>
                  <span className="text-xs text-zinc-500 tabular-nums">{col.length}</span>
                </div>
                {col.length === 0 && (
                  <div className="flex-1 rounded-2xl bg-white/[0.02] flex items-center justify-center text-xs text-zinc-600">
                    No tasks
                  </div>
                )}
                {col.map((t) => (
                  <div
                    key={t.id}
                    draggable
                    onDragStart={() => setDraggingId(t.id)}
                    onDragEnd={() => {
                      setDraggingId(null);
                      setDropCol(null);
                    }}
                    className={`group rounded-2xl p-3 bg-white/[0.04] hover:bg-white/[0.06] transition cursor-grab active:cursor-grabbing ${
                      draggingId === t.id ? 'opacity-50' : ''
                    }`}
                  >
                    <div className={`text-sm ${s === 'Done' ? 'text-zinc-500 line-through' : 'text-zinc-100'}`}>{t.title}</div>
                    <div className="mt-2 flex items-center justify-between">
                      <span className={`text-xs ${isOverdue(t) ? 'text-rose-400' : 'text-zinc-500'}`}>{formatDue(t.dueDate, appearance.dateFormat)}</span>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 [@media(hover:none)]:opacity-100 transition">
                        {STATUSES.filter((x) => x !== s).map((x) => (
                          <button
                            key={x}
                            onClick={() => setStatus(t, x)}
                            className="px-2 py-0.5 rounded-full text-[11px] text-zinc-300 bg-white/[0.06] hover:bg-white/[0.12]"
                          >
                            {x}
                          </button>
                        ))}
                        <button onClick={() => safeDelete(t.id, t.title)} aria-label="Delete task" className="p-1 text-zinc-500 hover:text-rose-400">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
