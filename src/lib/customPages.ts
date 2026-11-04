import type { BlockItem } from '@/components/notion/NotionBlockEditor';

export interface CustomPage {
  id: string;
  title: string;
  color: string;
  createdAt: string;
}

const PAGES_KEY = 'cadence_custom_pages';
const HIDDEN_KEY = 'cadence_hidden_modules';
export const PAGES_EVENT = 'cadence:pages-change';

export const PAGE_COLORS = ['#60a5fa', '#4ade80', '#fb7185', '#a78bfa', '#fb923c', '#f472b6', '#38bdf8', '#fbbf24'];

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent(PAGES_EVENT));
  } catch {}
}

export const getPages = () => read<CustomPage[]>(PAGES_KEY, []);
export const getHiddenModules = () => read<string[]>(HIDDEN_KEY, []);
export const setHiddenModules = (hrefs: string[]) => write(HIDDEN_KEY, hrefs);

export function updatePage(id: string, updates: Partial<CustomPage>) {
  write(PAGES_KEY, getPages().map((p) => (p.id === id ? { ...p, ...updates } : p)));
}

export function deletePage(id: string) {
  write(PAGES_KEY, getPages().filter((p) => p.id !== id));
  try {
    localStorage.removeItem(`cadence_blocks_custom_${id}`);
    localStorage.removeItem(`cadence_page_meta_custom_${id}`);
  } catch {}
}

let seq = 0;
const blk = (type: BlockItem['type'], extra: Partial<BlockItem> = {}): BlockItem => ({
  id: `blk_${Date.now()}_${seq++}`,
  type,
  color: 'default',
  ...extra,
});

export interface PageTemplate {
  id: string;
  name: string;
  description: string;
  blocks: () => BlockItem[];
}

export const PAGE_TEMPLATES: PageTemplate[] = [
  { id: 'blank', name: 'Blank page', description: 'Start from scratch.', blocks: () => [] },
  {
    id: 'weekly-review',
    name: 'Weekly review',
    description: 'Look back, then plan the week ahead.',
    blocks: () => [
      blk('h2', { content: 'What went well' }),
      blk('bullet', { content: '' }),
      blk('h2', { content: 'What to improve' }),
      blk('bullet', { content: '' }),
      blk('h2', { content: 'Top 3 for next week' }),
      blk('todo', { content: '', checked: false }),
      blk('todo', { content: '', checked: false }),
      blk('todo', { content: '', checked: false }),
    ],
  },
  {
    id: 'journal',
    name: 'Daily journal',
    description: 'A short daily reflection.',
    blocks: () => [
      blk('h3', { content: 'How I feel today' }),
      blk('text', { content: '' }),
      blk('h3', { content: 'Grateful for' }),
      blk('bullet', { content: '' }),
      blk('h3', { content: 'One thing I learned' }),
      blk('text', { content: '' }),
    ],
  },
  {
    id: 'trip',
    name: 'Trip planner',
    description: 'Itinerary, packing list and budget.',
    blocks: () => [
      blk('h2', { content: 'Itinerary' }),
      blk('table', { headers: ['Day', 'Plan', 'Booked'], rows: [['Day 1', '', ''], ['Day 2', '', '']] }),
      blk('h2', { content: 'Packing list' }),
      blk('todo', { content: 'Passport', checked: false }),
      blk('todo', { content: 'Chargers', checked: false }),
      blk('h2', { content: 'Budget' }),
      blk('table', { headers: ['Item', 'Cost'], rows: [['Flights', ''], ['Stay', '']] }),
    ],
  },
  {
    id: 'meeting',
    name: 'Meeting notes',
    description: 'Agenda, notes and action items.',
    blocks: () => [
      blk('h2', { content: 'Agenda' }),
      blk('bullet', { content: '' }),
      blk('h2', { content: 'Notes' }),
      blk('text', { content: '' }),
      blk('h2', { content: 'Action items' }),
      blk('todo', { content: '', checked: false }),
    ],
  },
  {
    id: 'project',
    name: 'Project',
    description: 'Goal, milestones and open questions.',
    blocks: () => [
      blk('callout', { content: 'What does done look like?', color: 'blue' }),
      blk('h2', { content: 'Milestones' }),
      blk('table', { headers: ['Milestone', 'Due', 'Status'], rows: [['', '', 'Not started']] }),
      blk('h2', { content: 'Open questions' }),
      blk('bullet', { content: '' }),
    ],
  },
];

export function createPage(templateId: string): CustomPage {
  const tpl = PAGE_TEMPLATES.find((t) => t.id === templateId) || PAGE_TEMPLATES[0];
  const pages = getPages();
  const page: CustomPage = {
    id: Math.random().toString(36).slice(2, 10),
    title: tpl.id === 'blank' ? 'Untitled' : tpl.name,
    color: PAGE_COLORS[pages.length % PAGE_COLORS.length],
    createdAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(`cadence_blocks_custom_${page.id}`, JSON.stringify(tpl.blocks()));
  } catch {}
  write(PAGES_KEY, [...pages, page]);
  return page;
}
