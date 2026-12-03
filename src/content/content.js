import { createContext, useContext } from 'react';
import { seedContent, seedProjects } from '../data/seed';
import { getSupabase } from '../lib/supabase';

export const ContentContext = createContext(null);
export const useContent = () => useContext(ContentContext);

const CACHE_KEY = 'co-content-v1';

export const PROJECT_DEFAULTS = {
  slug: '',
  title: '',
  category: 'web',
  year: '',
  client: '',
  kind: { fr: '', en: '' },
  role: { fr: '', en: '' },
  summary: { fr: '', en: '' },
  description: { fr: '', en: '' },
  highlights: { fr: [], en: [] },
  stack: [],
  live_url: '',
  repo_url: '',
  cover: '',
  cover_style: 'mockup',
  tint: '#E4DDD2',
  gallery: [],
  featured: false,
  published: true,
  sort_order: 0,
};

export const GALLERY_ITEM_DEFAULTS = { src: '', size: 'full', fit: 'cover', caption: { fr: '', en: '' } };

const normalizeGalleryItem = (g) => ({ ...GALLERY_ITEM_DEFAULTS, ...g, caption: { fr: '', en: '', ...(g.caption || {}) } });

export function normalizeProject(p) {
  const out = { ...PROJECT_DEFAULTS, ...p };
  for (const k of ['kind', 'role', 'summary', 'description']) out[k] = { fr: '', en: '', ...(p[k] || {}) };
  out.highlights = { fr: [], en: [], ...(p.highlights || {}) };
  out.stack = Array.isArray(p.stack) ? p.stack : [];
  out.gallery = (Array.isArray(p.gallery) ? p.gallery : []).filter((g) => g?.src).map(normalizeGalleryItem);
  if (!out.cover) out.cover_style = 'type';
  return out;
}

export const seedState = {
  content: seedContent,
  projects: seedProjects.map(normalizeProject),
  source: 'seed',
};

export function readCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.content || !Array.isArray(parsed.projects)) return null;
    return { ...parsed, content: { ...seedContent, ...parsed.content }, source: 'cache' };
  } catch {
    return null;
  }
}

function writeCache(state) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ content: state.content, projects: state.projects }));
  } catch {
    // quota ou navigation privée : sans conséquence
  }
}

/**
 * Lit le contenu publié dans Supabase. Renvoie null si la base n'est pas
 * configurée, pas initialisée ou injoignable : le site garde alors le contenu par défaut.
 */
export async function fetchRemoteContent() {
  const sb = await getSupabase();
  if (!sb) return null;
  const [projects, content] = await Promise.all([
    sb.from('projects').select('*').eq('published', true).order('sort_order', { ascending: true }),
    sb.from('site_content').select('key, value'),
  ]);
  if (projects.error || content.error) return null;
  if (!projects.data.length && !content.data.length) return null;

  const merged = { ...seedContent };
  for (const row of content.data) merged[row.key] = row.value;
  const state = { content: merged, projects: projects.data.map(normalizeProject), source: 'db' };
  writeCache(state);
  return state;
}
