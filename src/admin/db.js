import { getSupabase, MEDIA_BUCKET } from '../lib/supabase';
import { seedContent, seedProjects } from '../data/seed';
import { PROJECT_DEFAULTS } from '../content/content';

export const PROJECT_COLUMNS = Object.keys(PROJECT_DEFAULTS);

export function slugify(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

/** Ne garde que les colonnes connues et nettoie les listes avant envoi. */
export function toProjectRow(project) {
  const row = {};
  for (const key of PROJECT_COLUMNS) row[key] = project[key] ?? PROJECT_DEFAULTS[key];
  row.slug = slugify(row.slug || row.title);
  row.stack = (row.stack || []).map((s) => s.trim()).filter(Boolean);
  row.highlights = {
    fr: (row.highlights?.fr || []).map((s) => s.trim()).filter(Boolean),
    en: (row.highlights?.en || []).map((s) => s.trim()).filter(Boolean),
  };
  for (const key of ['year', 'client', 'live_url', 'repo_url', 'cover', 'tint']) row[key] = (row[key] || '').trim();
  row.gallery = (row.gallery || [])
    .map((g) => ({ ...g, src: (g.src || '').trim() }))
    .filter((g) => g.src);
  if (!row.cover) row.cover_style = 'type';
  return row;
}

/** Envoie un fichier dans le bucket public et renvoie son URL. */
export async function uploadMedia(file, folder = 'uploads') {
  const sb = await getSupabase();
  const ext = (file.name.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '');
  const base = slugify(file.name.replace(/\.[^.]+$/, '')) || 'fichier';
  const path = `${folder}/${Date.now()}-${base}.${ext}`;
  const { error } = await sb.storage
    .from(MEDIA_BUCKET)
    .upload(path, file, { cacheControl: '31536000', upsert: false, contentType: file.type || undefined });
  if (error) throw error;
  return sb.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl;
}

/** Copie le contenu actuel du site (src/data/seed.js) dans la base. */
export async function importSeed() {
  const sb = await getSupabase();
  const content = Object.entries(seedContent).map(([key, value]) => ({ key, value }));
  const c = await sb.from('site_content').upsert(content, { onConflict: 'key' });
  if (c.error) throw c.error;
  const p = await sb.from('projects').upsert(seedProjects.map(toProjectRow), { onConflict: 'slug' });
  if (p.error) throw p.error;
}

export function errorMessage(error) {
  if (!error) return 'Erreur inconnue';
  if (error.code === '23505') return 'Cette adresse (slug) est déjà utilisée par un autre projet.';
  if (error.code === '42501' || /row-level security/i.test(error.message)) return "Action refusée : ce compte n'est pas administrateur.";
  return error.message || String(error);
}
