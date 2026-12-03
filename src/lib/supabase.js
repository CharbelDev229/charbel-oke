// Client Supabase chargé à la demande : le site public reste léger et
// fonctionne avec le contenu par défaut tant que les variables ne sont pas définies.
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(url && key);

let clientPromise = null;

export function getSupabase() {
  if (!isSupabaseConfigured) return Promise.resolve(null);
  clientPromise ??= import('@supabase/supabase-js').then(({ createClient }) =>
    createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true } }),
  );
  return clientPromise;
}

export const MEDIA_BUCKET = 'media';
