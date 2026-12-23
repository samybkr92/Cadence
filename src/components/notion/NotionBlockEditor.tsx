'use client';

import React, { useState, useEffect } from 'react';
import {
  Heading1,
  Heading2,
  Heading3,
  AlignLeft,
  CheckSquare,
  List,
  Table as TableIcon,
  MessageSquare,
  Quote,
  Image as ImageIcon,
  Minus,
  Trash2,
  ChevronUp,
  ChevronDown,
  Plus,
  Palette,
  Sparkles,
  Lightbulb,
} from 'lucide-react';

export interface BlockItem {
  id: string;
  type: 'h1' | 'h2' | 'h3' | 'text' | 'todo' | 'bullet' | 'quote' | 'callout' | 'image' | 'table' | 'divider';
  content?: string;
  color?: string;
  checked?: boolean;
  icon?: string;
  url?: string;
  caption?: string;
  headers?: string[];
  rows?: string[][];
}

const BLOCK_COLORS: Record<string, { text: string; bg: string; border: string }> = {
  default: { text: '#f4f4f6', bg: 'transparent', border: 'border-white/[0.08]' },
  gray: { text: '#9ca3af', bg: 'rgba(255, 255, 255, 0.04)', border: 'border-white/10' },
  brown: { text: '#fcd34d', bg: '#2e261d', border: 'border-[#523e28]' },
  orange: { text: '#fdba74', bg: '#382218', border: 'border-[#663520]' },
  yellow: { text: '#fef08a', bg: '#332e18', border: 'border-[#594d1f]' },
  green: { text: '#86efac', bg: '#1c2e22', border: 'border-[#2d5238]' },
  blue: { text: '#93c5fd', bg: '#1a273b', border: 'border-[#294266]' },
  purple: { text: '#d8b4fe', bg: '#2b1d38', border: 'border-[#4e2e6b]' },
  pink: { text: '#f472b6', bg: '#331929', border: 'border-[#5c2447]' },
  red: { text: '#fca5a5', bg: '#331919', border: 'border-[#5c2424]' },
};

interface NotionBlockEditorProps {
  pageId: string;
}

export function NotionBlockEditor({ pageId }: NotionBlockEditorProps) {
  const storageKey = `cadence_blocks_${pageId}`;
  const [blocks, setBlocks] = useState<BlockItem[]>([]);
  const [mounted, setMounted] = useState<boolean>(false);
  const [addingImage, setAddingImage] = useState<boolean>(false);
  const [imageUrlDraft, setImageUrlDraft] = useState<string>('');

  useEffect(() => {
    setMounted(true);
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setBlocks(parsed);
      }
    } catch {}
  }, [storageKey]);

  const updateBlocks = (updater: (prev: BlockItem[]) => BlockItem[]) => {
    setBlocks((prev) => {
      const next = updater(prev);
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const saveBlocks = (next: BlockItem[]) => updateBlocks(() => next);

  const handleAddImageBlock = (e: React.FormEvent) => {
    e.preventDefault();
    const url = imageUrlDraft.trim();
    if (!url) return;
    const id = `blk_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    updateBlocks((prev) => [...prev, { id, type: 'image', color: 'default', url, caption: '' }]);
    setImageUrlDraft('');
    setAddingImage(false);
  };

  const handleAddBlock = (type: BlockItem['type']) => {
    const id = `blk_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    let newBlock: BlockItem = { id, type, color: 'default' };

    if (type === 'h1') newBlock.content = 'Heading 1';
    else if (type === 'h2') newBlock.content = 'Heading 2';
    else if (type === 'h3') newBlock.content = 'Heading 3';
    else if (type === 'text') newBlock.content = '';
    else if (type === 'todo') {
      newBlock.content = '';
      newBlock.checked = false;
    } else if (type === 'bullet') newBlock.content = '';
    else if (type === 'quote') newBlock.content = '“Write quote here...”';
    else if (type === 'callout') {
      newBlock.icon = '';
      newBlock.content = 'Highlight key thoughts or principles here...';
      newBlock.color = 'yellow';
    } else if (type === 'image') {
      setAddingImage((v) => !v);
      return;
    } else if (type === 'table') {
      newBlock.headers = ['Name', 'Category', 'Status', 'Notes'];
      newBlock.rows = [['', '', '', '']];
    }

    updateBlocks((prev) => [...prev, newBlock]);
  };

  const handleUpdateContent = (id: string, content: string) => {
    updateBlocks((prev) => prev.map((b) => (b.id === id ? { ...b, content } : b)));
  };

  const handleUpdateColor = (id: string, color: string) => {
    updateBlocks((prev) => prev.map((b) => (b.id === id ? { ...b, color } : b)));
  };

  const handleToggleTodo = (id: string) => {
    saveBlocks(blocks.map((b) => (b.id === id ? { ...b, checked: !b.checked } : b)));
  };

  const handleDeleteBlock = (id: string) => {
    saveBlocks(blocks.filter((b) => b.id !== id));
  };

  const handleMoveBlock = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= blocks.length) return;
    const copy = [...blocks];
    const [removed] = copy.splice(index, 1);
    copy.splice(target, 0, removed);
    saveBlocks(copy);
  };

  // Table helpers
  const handleAddTableRow = (id: string) => {
    saveBlocks(
      blocks.map((b) => {
        if (b.id !== id || b.type !== 'table') return b;
        const colCount = b.headers?.length || 3;
        const newRows = [...(b.rows || []), Array(colCount).fill('')];
        return { ...b, rows: newRows };
      })
    );
  };

  const handleAddTableCol = (id: string) => {
    saveBlocks(
      blocks.map((b) => {
        if (b.id !== id || b.type !== 'table') return b;
        const nextColName = `Column ${(b.headers?.length || 0) + 1}`;
        const newHeaders = [...(b.headers || []), nextColName];
        const newRows = (b.rows || []).map((r) => [...r, '']);
        return { ...b, headers: newHeaders, rows: newRows };
      })
    );
  };

  const handleUpdateHeader = (id: string, colIdx: number, val: string) => {
    saveBlocks(
      blocks.map((b) => {
        if (b.id !== id || b.type !== 'table') return b;
        const newHeaders = [...(b.headers || [])];
        newHeaders[colIdx] = val;
        return { ...b, headers: newHeaders };
      })
    );
  };

  const handleUpdateCell = (id: string, rowIdx: number, colIdx: number, val: string) => {
    saveBlocks(
      blocks.map((b) => {
        if (b.id !== id || b.type !== 'table') return b;
        const newRows = (b.rows || []).map((row, rI) => {
          if (rI !== rowIdx) return row;
          const copy = [...row];
          copy[colIdx] = val;
          return copy;
        });
        return { ...b, rows: newRows };
      })
    );
  };

  const handleDeleteTableRow = (id: string, rowIdx: number) => {
    saveBlocks(
      blocks.map((b) => {
        if (b.id !== id || b.type !== 'table') return b;
        const newRows = (b.rows || []).filter((_, idx) => idx !== rowIdx);
        return { ...b, rows: newRows };
      })
    );
  };

  if (!mounted) return null;

  return (
    <div className="cad-block-editor w-full mt-6 space-y-3">
      {/* Notion Toolbar Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-zinc-400">Add a block</span>
        </div>

        {/* Inserter buttons */}
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-black/60 border border-white/10 shadow-lg">
          <button
            type="button"
            onClick={() => handleAddBlock('h1')}
            title="Heading 1"
            className="px-2 py-1 rounded text-xs font-bold text-zinc-300 hover:text-white hover:bg-white/10 transition"
          >
            H1
          </button>
          <button
            type="button"
            onClick={() => handleAddBlock('h2')}
            title="Heading 2"
            className="px-2 py-1 rounded text-xs font-semibold text-zinc-300 hover:text-white hover:bg-white/10 transition"
          >
            H2
          </button>
          <button
            type="button"
            onClick={() => handleAddBlock('h3')}
            title="Heading 3"
            className="px-2 py-1 rounded text-xs text-zinc-300 hover:text-white hover:bg-white/10 transition"
          >
            H3
          </button>
          <button
            type="button"
            onClick={() => handleAddBlock('text')}
            title="Paragraph"
            className="px-2 py-1 rounded text-xs text-zinc-300 hover:text-white hover:bg-white/10 transition"
          >
            Paragraph
          </button>
          <button
            type="button"
            onClick={() => handleAddBlock('todo')}
            title="To-do Checkbox"
            className="px-2 py-1 rounded text-xs text-zinc-300 hover:text-white hover:bg-white/10 transition flex items-center gap-1"
          >
            <CheckSquare className="w-3.5 h-3.5" />
            <span>To-do</span>
          </button>
          <button
            type="button"
            onClick={() => handleAddBlock('bullet')}
            title="Bulleted List"
            className="px-2 py-1 rounded text-xs text-zinc-300 hover:text-white hover:bg-white/10 transition flex items-center gap-1"
          >
            <List className="w-3.5 h-3.5" />
            <span>Bullet</span>
          </button>
          <button
            type="button"
            onClick={() => handleAddBlock('table')}
            title="Table"
            className="px-2 py-1 rounded text-xs font-semibold text-emerald-400 hover:bg-emerald-500/10 transition flex items-center gap-1"
          >
            <TableIcon className="w-3.5 h-3.5" />
            <span>Table</span>
          </button>
          <button
            type="button"
            onClick={() => handleAddBlock('callout')}
            title="Colored Callout"
            className="px-2 py-1 rounded text-xs font-semibold text-amber-400 hover:bg-amber-500/10 transition flex items-center gap-1"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Callout</span>
          </button>
          <button
            type="button"
            onClick={() => handleAddBlock('quote')}
            title="Quote"
            className="px-2 py-1 rounded text-xs italic text-zinc-300 hover:text-white hover:bg-white/10 transition flex items-center gap-1"
          >
            <Quote className="w-3.5 h-3.5" />
            <span>Quote</span>
          </button>
          <button
            type="button"
            onClick={() => handleAddBlock('image')}
            title="Photo Embed"
            className="px-2 py-1 rounded text-xs font-semibold text-cyan-400 hover:bg-cyan-500/10 transition flex items-center gap-1"
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Photo</span>
          </button>
          <button
            type="button"
            onClick={() => handleAddBlock('divider')}
            title="Divider Line"
            className="px-2 py-1 rounded text-xs text-zinc-400 hover:text-white hover:bg-white/10 transition"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {addingImage && (
        <form
          onSubmit={handleAddImageBlock}
          className="flex items-center gap-2 p-2.5 rounded-xl bg-black/50 border border-white/15"
        >
          <input
            autoFocus
            type="url"
            value={imageUrlDraft}
            onChange={(e) => setImageUrlDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setAddingImage(false);
                setImageUrlDraft('');
              }
            }}
            placeholder="Paste image URL (https://...)"
            className="flex-1 bg-transparent text-xs text-white placeholder:text-zinc-500 focus:outline-none px-1.5"
          />
          <button
            type="button"
            onClick={() => {
              setAddingImage(false);
              setImageUrlDraft('');
            }}
            className="px-2.5 py-1 rounded-lg text-xs text-zinc-400 hover:text-white"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!imageUrlDraft.trim()}
            className="px-3 py-1 rounded-lg bg-white text-black text-xs font-semibold disabled:opacity-40"
          >
            Add
          </button>
        </form>
      )}

      {/* Blocks List */}
      <div className={blocks.length ? 'space-y-2' : 'hidden'}>
        {blocks.length === 0 ? null : (
          blocks.map((block, idx) => {
            const c = BLOCK_COLORS[block.color || 'default'] || BLOCK_COLORS.default;

            return (
              <div
                key={block.id}
                className="group relative flex items-start gap-2.5 py-1.5 px-3 rounded-xl transition hover:bg-white/[0.02]"
              >
                {/* Drag / Move & Action Handles */}
                <div className="absolute right-2 top-1.5 z-10 opacity-0 group-hover:opacity-100 flex items-center gap-1 p-1 rounded-lg bg-[#141418] border border-white/[0.08] select-none transition">
                  <button
                    type="button"
                    onClick={() => handleMoveBlock(idx, -1)}
                    disabled={idx === 0}
                    className="p-1 rounded text-zinc-500 hover:text-white disabled:text-zinc-800 disabled:pointer-events-none transition"
                    title="Move up"
                  >
                    <ChevronUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMoveBlock(idx, 1)}
                    disabled={idx === blocks.length - 1}
                    className="p-1 rounded text-zinc-500 hover:text-white disabled:text-zinc-800 disabled:pointer-events-none transition"
                    title="Move down"
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>

                  {/* Color Picker Dropdown */}
                  <select
                    value={block.color || 'default'}
                    onChange={(e) => handleUpdateColor(block.id, e.target.value)}
                    title="Change block color"
                    className="bg-black/80 border border-white/15 rounded text-[10px] font-mono text-zinc-400 px-1 py-0.5 focus:outline-none cursor-pointer"
                  >
                    {Object.keys(BLOCK_COLORS).map((k) => (
                      <option key={k} value={k}>
                        {k}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => handleDeleteBlock(block.id)}
                    className="p-1 rounded text-zinc-500 hover:text-rose-400 transition"
                    title="Delete block"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Main Content Area */}
                <div
                  className="flex-1 min-w-0 rounded-lg p-1"
                  style={{ color: c.text, backgroundColor: c.bg }}
                >
                  {block.type === 'h1' && (
                    <input
                      type="text"
                      value={block.content || ''}
                      onChange={(e) => handleUpdateContent(block.id, e.target.value)}
                      placeholder="Heading 1..."
                      className="w-full bg-transparent border-none text-2xl font-bold font-display-modern focus:outline-none"
                      style={{ color: c.text }}
                    />
                  )}

                  {block.type === 'h2' && (
                    <input
                      type="text"
                      value={block.content || ''}
                      onChange={(e) => handleUpdateContent(block.id, e.target.value)}
                      placeholder="Heading 2..."
                      className="w-full bg-transparent border-none text-xl font-bold font-display-modern focus:outline-none"
                      style={{ color: c.text }}
                    />
                  )}

                  {block.type === 'h3' && (
                    <input
                      type="text"
                      value={block.content || ''}
                      onChange={(e) => handleUpdateContent(block.id, e.target.value)}
                      placeholder="Heading 3..."
                      className="w-full bg-transparent border-none text-base font-semibold focus:outline-none"
                      style={{ color: c.text }}
                    />
                  )}

                  {block.type === 'text' && (
                    <textarea
                      ref={(el) => {
                        if (el) {
                          el.style.height = '';
                          el.style.height = `${el.scrollHeight}px`;
                        }
                      }}
                      rows={1}
                      value={block.content || ''}
                      onChange={(e) => handleUpdateContent(block.id, e.target.value)}
                      onInput={(e: any) => {
                        e.target.style.height = '';
                        e.target.style.height = `${e.target.scrollHeight}px`;
                      }}
                      placeholder="Type text or paragraph..."
                      className="w-full bg-transparent border-none text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none resize-none overflow-hidden"
                      style={{ color: c.text }}
                    />
                  )}

                  {block.type === 'todo' && (
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={block.checked || false}
                        onChange={() => handleToggleTodo(block.id)}
                        className="w-4 h-4 rounded bg-black/40 border-white/20 text-white cursor-pointer shrink-0"
                      />
                      <input
                        type="text"
                        value={block.content || ''}
                        onChange={(e) => handleUpdateContent(block.id, e.target.value)}
                        placeholder="To-do task..."
                        className={`w-full bg-transparent border-none text-sm focus:outline-none ${
                          block.checked ? 'line-through text-zinc-500' : 'text-zinc-200'
                        }`}
                        style={{ color: block.checked ? '#71717a' : c.text }}
                      />
                    </div>
                  )}

                  {block.type === 'bullet' && (
                    <div className="flex items-start gap-2.5">
                      <span className="text-zinc-400 select-none text-sm leading-relaxed">•</span>
                      <input
                        type="text"
                        value={block.content || ''}
                        onChange={(e) => handleUpdateContent(block.id, e.target.value)}
                        placeholder="List item..."
                        className="w-full bg-transparent border-none text-sm text-zinc-200 focus:outline-none"
                        style={{ color: c.text }}
                      />
                    </div>
                  )}

                  {block.type === 'quote' && (
                    <div className="border-l-2 border-white/40 pl-4 py-1">
                      <textarea
                        ref={(el) => {
                          if (el) {
                            el.style.height = '';
                            el.style.height = `${el.scrollHeight}px`;
                          }
                        }}
                        rows={1}
                        value={block.content || ''}
                        onChange={(e) => handleUpdateContent(block.id, e.target.value)}
                        onInput={(e: any) => {
                          e.target.style.height = '';
                          e.target.style.height = `${e.target.scrollHeight}px`;
                        }}
                        placeholder="Quote or principle..."
                        className="w-full bg-transparent border-none text-sm italic font-mono placeholder:text-zinc-600 focus:outline-none resize-none overflow-hidden"
                        style={{ color: c.text }}
                      />
                    </div>
                  )}

                  {block.type === 'callout' && (
                    <div
                      className={`flex items-start gap-3 p-3.5 rounded-xl border ${c.border}`}
                      style={{ backgroundColor: c.bg }}
                    >
                      <Lightbulb className="w-4 h-4 mt-0.5 text-amber-300 shrink-0" />
                      <div className="flex-1">
                        <textarea
                          ref={(el) => {
                            if (el) {
                              el.style.height = '';
                              el.style.height = `${el.scrollHeight}px`;
                            }
                          }}
                          rows={1}
                          value={block.content || ''}
                          onChange={(e) => handleUpdateContent(block.id, e.target.value)}
                          onInput={(e: any) => {
                            e.target.style.height = '';
                            e.target.style.height = `${e.target.scrollHeight}px`;
                          }}
                          placeholder="Callout thought or note..."
                          className="w-full bg-transparent border-none text-xs sm:text-sm font-mono placeholder:text-zinc-500 focus:outline-none resize-none overflow-hidden"
                          style={{ color: c.text }}
                        />
                      </div>
                    </div>
                  )}

                  {block.type === 'image' && (
                    <div className="space-y-2 rounded-2xl overflow-hidden border border-white/10 bg-black/40 p-2.5">
                      <img
                        src={block.url || ''}
                        alt="Notion custom photo"
                        className="w-full max-h-96 object-cover rounded-xl shadow-lg"
                        onError={(e: any) => {
                          e.target.style.display = 'none';
                        }}
                      />
                      <input
                        type="text"
                        value={block.caption || ''}
                        onChange={(e) => {
                          const caption = e.target.value;
                          updateBlocks((prev) => prev.map((b) => (b.id === block.id ? { ...b, caption } : b)));
                        }}
                        placeholder="Write a caption (optional)..."
                        className="w-full bg-transparent text-center text-xs text-zinc-400 placeholder:text-zinc-600 focus:outline-none font-mono"
                      />
                    </div>
                  )}

                  {block.type === 'table' && (
                    <div className="rounded-xl border border-white/10 overflow-hidden bg-[#111116] shadow-xl space-y-2 p-3">
                      <div className="flex items-center justify-between px-1 pb-2 border-b border-white/[0.06]">
                        <span className="text-xs font-mono font-bold text-white flex items-center gap-1.5">
                          <TableIcon className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Table</span>
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleAddTableRow(block.id)}
                            className="px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-[10px] font-mono text-white transition flex items-center gap-1"
                          >
                            <Plus className="w-3 h-3" />
                            <span>Row</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAddTableCol(block.id)}
                            className="px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-[10px] font-mono text-white transition flex items-center gap-1"
                          >
                            <Plus className="w-3 h-3" />
                            <span>Column</span>
                          </button>
                        </div>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs font-mono">
                          <thead>
                            <tr className="border-b border-white/10 bg-white/[0.02]">
                              {(block.headers || ['Col 1', 'Col 2']).map((h, cIdx) => (
                                <th key={cIdx} className="p-2 font-semibold text-zinc-400 border-r border-white/5">
                                  <input
                                    type="text"
                                    value={h}
                                    onChange={(e) => handleUpdateHeader(block.id, cIdx, e.target.value)}
                                    className="w-full bg-transparent border-none text-xs font-semibold text-zinc-300 focus:outline-none"
                                  />
                                </th>
                              ))}
                              <th className="w-8 p-1"></th>
                            </tr>
                          </thead>
                          <tbody>
                            {(block.rows || []).map((row, rIdx) => (
                              <tr
                                key={rIdx}
                                className="hover:bg-white/[0.02] border-b border-white/[0.04] transition group/row"
                              >
                                {(block.headers || []).map((_, cIdx) => (
                                  <td key={cIdx} className="p-2 border-r border-white/5">
                                    <input
                                      type="text"
                                      value={row[cIdx] || ''}
                                      onChange={(e) => handleUpdateCell(block.id, rIdx, cIdx, e.target.value)}
                                      placeholder="Empty"
                                      className="w-full bg-transparent border-none text-xs text-white focus:outline-none"
                                    />
                                  </td>
                                ))}
                                <td className="p-1 text-center">
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteTableRow(block.id, rIdx)}
                                    className="opacity-0 group-hover/row:opacity-100 [@media(hover:none)]:opacity-100 text-zinc-500 hover:text-rose-400 transition text-[10px]"
                                    title="Delete row"
                                  >
                                    ✕
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {block.type === 'divider' && <div className="w-full h-px bg-white/10 my-2" />}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

