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
    <div className="w-full space-y-3">
      {/* Top Database Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-zinc-800/80 pb-3">
        {/* View Mode Switcher */}
        <div className="flex items-center gap-1 bg-zinc-900/60 p-1 rounded-lg border border-zinc-800/80 w-fit">
          <button
            onClick={() => setViewMode('table')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs transition-all ${
              viewMode === 'table'
                ? 'bg-zinc-800 text-zinc-100 font-medium shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40'
            }`}
          >
            <TableIcon className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Table</span>
          </button>
          <button
            onClick={() => setViewMode('board')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs transition-all ${
              viewMode === 'board'
                ? 'bg-zinc-800 text-zinc-100 font-medium shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40'
            }`}
          >
            <Kanban className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Board</span>
          </button>
          <button
            onClick={() => setViewMode('cards')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs transition-all ${
              viewMode === 'cards'
                ? 'bg-zinc-800 text-zinc-100 font-medium shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Gallery</span>
          </button>
        </div>

        {/* Search & Actions */}
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-zinc-900/60 border border-zinc-800/80 rounded-md pl-8 pr-2.5 py-1 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-zinc-600 w-40 sm:w-52"
            />
          </div>

          <button
            onClick={onAddItem}
            style={{ backgroundColor: theme.hex, color: theme.key === 'monochrome' ? '#09090b' : '#ffffff' }}
            className="px-3 py-1 rounded-md font-medium text-xs flex items-center gap-1.5 shadow-sm hover:opacity-90 transition active:scale-95"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2} />
            <span>New</span>
          </button>
        </div>
      </div>

      {/* VIEW: TABLE */}
      {viewMode === 'table' && (
        <div className="w-full overflow-x-auto rounded-lg border border-zinc-800/80 bg-zinc-950/40">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-zinc-800/80 bg-zinc-900/40 text-zinc-400 font-medium">
                {columns.map((col) => (
                  <th
                    key={String(col.key)}
                    style={{ width: col.width }}
                    onClick={() => toggleSort(String(col.key))}
                    className="py-2.5 px-3.5 font-medium cursor-pointer select-none hover:text-zinc-200 transition group"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>{col.header}</span>
                      <ArrowUpDown className="w-3 h-3 text-zinc-600 group-hover:text-zinc-400 transition" />
                      {sortField === String(col.key) && (
                        <span className="text-[10px] text-zinc-200">
                          {sortAsc ? '▲' : '▼'}
                        </span>
                      )}
                    </div>
                  </th>
                ))}
                <th className="py-2.5 px-3 w-12 text-right"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {sortedItems.length === 0 ? (
                <tr>
                  <td
                    colSpan={columns.length + 1}
                    className="py-10 text-center text-zinc-400 text-xs"
                  >
                    {emptyMessage}
                  </td>
                </tr>
              ) : (
                sortedItems.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-zinc-800/30 transition group"
                  >
                    {columns.map((col) => (
                      <td key={String(col.key)} className="py-2.5 px-3.5 text-zinc-300">
                        {col.render ? col.render(item) : String((item as any)[col.key] ?? '')}
                      </td>
                    ))}
                    <td className="py-2.5 px-3 text-right">
                      <button
                        onClick={() => onDeleteItem(item.id)}
                        className="opacity-0 group-hover:opacity-100 p-1 text-zinc-500 hover:text-red-400 rounded transition"
                        title="Delete row"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          {/* Quick Add Row Button */}
          <button
            onClick={onAddItem}
            className="w-full py-2 px-3.5 text-xs text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/30 flex items-center gap-1.5 transition border-t border-zinc-800/60 text-left"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New item</span>
          </button>
        </div>
      )}

      {/* VIEW: BOARD (KANBAN) */}
      {viewMode === 'board' && groupByKey && (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 items-start">
          {groups.map((group) => {
            const groupItems = sortedItems.filter(
              (item: any) => String(item[groupByKey] || '').toLowerCase() === group.toLowerCase()
            );

            return (
              <div
                key={group}
                className="rounded-lg bg-zinc-900/30 border border-zinc-800/70 p-3 space-y-2.5 flex flex-col min-h-[220px]"
              >
                {/* Column Header */}
                <div className="flex items-center justify-between pb-2 border-b border-zinc-800/60">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-zinc-200">{group}</span>
                    <span className="text-[11px] text-zinc-400 bg-zinc-800/70 px-1.5 py-0.2 rounded-full font-mono">
                      {groupItems.length}
                    </span>
                  </div>
                  <button
                    onClick={onAddItem}
                    className="p-1 text-zinc-500 hover:text-zinc-200 rounded transition"
                    title={`Add to ${group}`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Cards in Column */}
                <div className="space-y-2 flex-1">
                  {groupItems.length === 0 ? (
                    <div className="py-8 text-center text-zinc-400 text-xs">
                      Empty
                    </div>
                  ) : (
                    groupItems.map((item) => (
                      <div
                        key={item.id}
                        className="p-3 rounded-md bg-zinc-900/80 border border-zinc-800 hover:border-zinc-700 transition group space-y-2 shadow-sm"
                      >
                        {renderCard ? (
                          renderCard(item)
                        ) : (
                          <div className="space-y-1">
                            <div className="text-xs font-medium text-zinc-100">
                              {(item as any).title || (item as any).name || (item as any).description || 'Item'}
                            </div>
                            {(item as any).category && (
                              <span className="inline-block text-[10px] text-zinc-400 bg-zinc-800 px-1.5 py-0.5 rounded">
                                {(item as any).category}
                              </span>
                            )}
                          </div>
                        )}

                        <div className="flex items-center justify-between pt-1 border-t border-zinc-800/50">
                          <span className="text-[10px] text-zinc-400 font-mono">
                            {(item as any).priority || (item as any).status || ''}
                          </span>
                          <button
                            onClick={() => onDeleteItem(item.id)}
                            className="opacity-0 group-hover:opacity-100 text-zinc-500 hover:text-red-400 transition"
                          >
                            <Trash2 className="w-3 h-3" />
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

      {/* VIEW: CARDS / GALLERY */}
      {viewMode === 'cards' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {sortedItems.length === 0 ? (
            <div className="col-span-full py-12 text-center text-zinc-400 text-xs rounded-lg border border-zinc-800/80 bg-zinc-900/20">
              {emptyMessage}
            </div>
          ) : (
            sortedItems.map((item) => (
              <div
                key={item.id}
                className="p-3.5 rounded-lg bg-zinc-900/50 border border-zinc-800 hover:border-zinc-700 transition group flex flex-col justify-between space-y-3"
              >
                {renderCard ? (
                  renderCard(item)
                ) : (
                  <div className="space-y-1.5">
                    <h4 className="text-xs font-medium text-zinc-100">
                      {(item as any).title || (item as any).name || (item as any).description || 'Item'}
                    </h4>
                    <p className="text-[11px] text-zinc-400 line-clamp-2">
                      {(item as any).notes || (item as any).author || (item as any).targetDate || ''}
                    </p>
                  </div>
                )}

                <div className="flex items-center justify-between pt-2 border-t border-zinc-800/50 text-[11px] text-zinc-400">
                  <span>{(item as any).bucket || (item as any).category || (item as any).status || ''}</span>
                  <button
                    onClick={() => onDeleteItem(item.id)}
                    className="opacity-0 group-hover:opacity-100 text-zinc-500 hover:text-red-400 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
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
