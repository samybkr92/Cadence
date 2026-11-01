'use client';

import React, { useState } from 'react';
import {
  Table as TableIcon,
  Kanban,
  LayoutGrid,
  ArrowUpDown,
  Search,
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  MoreHorizontal,
  ChevronDown,
} from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';

export type ViewMode = 'table' | 'board' | 'cards';

export interface ColumnDef<T> {
  key: keyof T | string;
  header: string;
  width?: string;
  render?: (item: T) => React.ReactNode;
}

interface NotionTableProps<T extends { id: string }> {
  title: string;
  subtitle?: string;
  items: T[];
  columns: ColumnDef<T>[];
  groupByKey?: keyof T;
  groups?: string[];
  onAddItem: () => void;
  onDeleteItem: (id: string) => void;
  onUpdateItem?: (id: string, updates: Partial<T>) => void;
  renderCard?: (item: T) => React.ReactNode;
  emptyMessage?: string;
}

export function NotionTable<T extends { id: string }>({
  title,
  subtitle,
  items,
  columns,
  groupByKey,
  groups = ['Backlog', 'In Progress', 'Completed'],
  onAddItem,
  onDeleteItem,
  onUpdateItem,
  renderCard,
  emptyMessage = 'No records in this database yet.',
}: NotionTableProps<T>) {
  const { theme } = useTheme();
  const [viewMode, setViewMode] = useState<ViewMode>('table');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortField, setSortField] = useState<string | null>(null);
  const [sortAsc, setSortAsc] = useState<boolean>(true);

  // Filter
  const filteredItems = items.filter((item: any) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    const str = Object.values(item).join(' ').toLowerCase();
    return str.includes(q);
  });

  // Sort
  const sortedItems = [...filteredItems].sort((a: any, b: any) => {
    if (!sortField) return 0;
    const valA = a[sortField];
    const valB = b[sortField];
    if (valA === valB) return 0;
    if (valA == null) return 1;
    if (valB == null) return -1;
    if (typeof valA === 'number' && typeof valB === 'number') {
      return sortAsc ? valA - valB : valB - valA;
    }
    return sortAsc
      ? String(valA).localeCompare(String(valB))
      : String(valB).localeCompare(String(valA));
  });

  const toggleSort = (field: string) => {
    if (sortField === field) {
      if (sortAsc) setSortAsc(false);
      else {
        setSortField(null);
        setSortAsc(true);
      }
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  return (
    <div className="w-full space-y-4">
      {/* Top Database Toolbar (Notion Style) */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-white/[0.08] pb-3">
        {/* View Mode Switcher Tabs */}
        <div className="flex items-center gap-1 bg-white/[0.04] p-1 rounded-xl border border-white/[0.06] w-fit">
          <button
            onClick={() => setViewMode('table')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition-all ${
              viewMode === 'table'
                ? 'bg-white text-black font-semibold shadow-sm'
                : 'text-zinc-400 hover:text-white hover:bg-white/[0.06]'
            }`}
          >
            <TableIcon className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Table</span>
          </button>
          <button
            onClick={() => setViewMode('board')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition-all ${
              viewMode === 'board'
                ? 'bg-white text-black font-semibold shadow-sm'
                : 'text-zinc-400 hover:text-white hover:bg-white/[0.06]'
            }`}
          >
            <Kanban className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Board</span>
          </button>
          <button
            onClick={() => setViewMode('cards')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition-all ${
              viewMode === 'cards'
                ? 'bg-white text-black font-semibold shadow-sm'
                : 'text-zinc-400 hover:text-white hover:bg-white/[0.06]'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Gallery</span>
          </button>
        </div>

        {/* Search & Actions */}
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              placeholder="Filter database..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-white/[0.03] border border-white/[0.08] rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/30 font-mono w-48 sm:w-60"
            />
          </div>

          <button
            onClick={onAddItem}
            style={{ backgroundColor: theme.hex, color: theme.key === 'monochrome' ? '#000000' : '#ffffff' }}
            className="px-3.5 py-1.5 rounded-lg font-semibold text-xs flex items-center gap-1.5 shadow-sm hover:opacity-90 transition active:scale-95"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2} />
            <span>New</span>
          </button>
        </div>
      </div>

      {/* VIEW: NOTION SPREADSHEET TABLE */}
      {viewMode === 'table' && (
        <div className="w-full overflow-x-auto rounded-xl border border-white/[0.08] bg-white/[0.01]">
          <table className="w-full text-left border-collapse font-sans text-xs">
            <thead>
              <tr className="border-b border-white/[0.08] bg-white/[0.02] text-zinc-400 font-mono text-[11px] uppercase tracking-wider">
                {columns.map((col) => (
                  <th
                    key={String(col.key)}
                    style={{ width: col.width }}
                    onClick={() => toggleSort(String(col.key))}
                    className="py-2.5 px-4 font-semibold cursor-pointer select-none hover:text-white transition group"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>{col.header}</span>
                      <ArrowUpDown className="w-3 h-3 text-zinc-600 group-hover:text-zinc-300 transition" />
                      {sortField === String(col.key) && (
                        <span className="text-[9px] text-zinc-200">
                          {sortAsc ? '▲' : '▼'}
                        </span>
                      )}
                    </div>
                  </th>
                ))}
                <th className="py-2.5 px-3 w-16 text-right"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {sortedItems.length === 0 ? (
                <tr>
                  <td
                    colSpan={columns.length + 1}
                    className="py-12 text-center text-zinc-500 font-mono text-xs"
                  >
                    {emptyMessage}
                  </td>
                </tr>
              ) : (
                sortedItems.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-white/[0.03] transition-colors group"
                  >
                    {columns.map((col) => (
                      <td key={String(col.key)} className="py-2.5 px-4 text-zinc-200 align-middle">
                        {col.render ? col.render(item) : String((item as any)[col.key] ?? '')}
                      </td>
                    ))}
                    <td className="py-2.5 px-3 text-right align-middle">
                      <button
                        onClick={() => onDeleteItem(item.id)}
                        className="opacity-0 group-hover:opacity-100 p-1.5 rounded text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition"
                        title="Delete row"
                      >
                        <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          {/* Quick inline + Add row bar (Notion style) */}
          <div
            onClick={onAddItem}
            className="w-full py-2.5 px-4 border-t border-white/[0.06] flex items-center gap-2 text-zinc-500 hover:text-white hover:bg-white/[0.02] cursor-pointer text-xs font-mono transition"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>+ New row</span>
          </div>
        </div>
      )}

      {/* VIEW: NOTION KANBAN BOARD */}
      {viewMode === 'board' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {groups.map((group) => {
            const groupItems = sortedItems.filter((i: any) => {
              if (groupByKey) {
                return String(i[groupByKey]).toLowerCase() === group.toLowerCase();
              }
              if (i.status) return String(i.status).toLowerCase() === group.toLowerCase();
              if (i.priority) return String(i.priority).toLowerCase() === group.toLowerCase();
              if (i.bucket) return String(i.bucket).toLowerCase() === group.toLowerCase();
              return true;
            });

            return (
              <div
                key={group}
                className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4 flex flex-col space-y-3 min-h-[300px]"
              >
                <div className="flex items-center justify-between pb-2 border-b border-white/[0.06]">
                  <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-zinc-400 font-semibold">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: theme.hex }}
                    />
                    <span>{group}</span>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/[0.06] text-zinc-400">
                    {groupItems.length}
                  </span>
                </div>

                <div className="space-y-2.5 flex-1">
                  {groupItems.length === 0 ? (
                    <div className="h-28 flex items-center justify-center border border-dashed border-white/10 rounded-xl text-zinc-600 font-mono text-[11px]">
                      Empty
                    </div>
                  ) : (
                    groupItems.map((item) => (
                      <div
                        key={item.id}
                        className="p-3.5 rounded-xl border border-white/[0.08] bg-[#0c0d12] hover:border-white/20 transition flex flex-col justify-between space-y-2 shadow-sm"
                      >
                        {renderCard ? (
                          renderCard(item)
                        ) : (
                          <div className="text-sm font-medium text-white">
                            {(item as any).title || (item as any).name}
                          </div>
                        )}
                        <div className="flex items-center justify-end pt-1">
                          <button
                            onClick={() => onDeleteItem(item.id)}
                            className="p-1 rounded text-zinc-500 hover:text-red-400 transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* VIEW: NOTION GALLERY / CARDS */}
      {viewMode === 'cards' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {sortedItems.length === 0 ? (
            <div className="col-span-3 p-12 text-center text-zinc-500 font-mono text-xs border border-dashed border-white/10 rounded-2xl">
              {emptyMessage}
            </div>
          ) : (
            sortedItems.map((item) => (
              <div
                key={item.id}
                className="p-5 rounded-2xl bg-white/[0.02] border border-white/[0.08] hover:border-white/20 transition flex flex-col justify-between space-y-4"
              >
                {renderCard ? (
                  renderCard(item)
                ) : (
                  <div>
                    <h3 className="text-base font-semibold text-white">
                      {(item as any).title || (item as any).name}
                    </h3>
                  </div>
                )}
                <div className="flex items-center justify-end pt-2 border-t border-white/[0.04]">
                  <button
                    onClick={() => onDeleteItem(item.id)}
                    className="p-1.5 rounded text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition"
                  >
                    <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
