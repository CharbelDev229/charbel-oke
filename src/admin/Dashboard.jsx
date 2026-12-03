import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DatabaseZap, FolderKanban, Inbox, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { getSupabase } from '../lib/supabase';
import { errorMessage, importSeed } from './db';

async function fetchStats() {
  const sb = await getSupabase();
  const [projects, published, content, unread] = await Promise.all([
    sb.from('projects').select('id', { count: 'exact', head: true }),
    sb.from('projects').select('id', { count: 'exact', head: true }).eq('published', true),
    sb.from('site_content').select('key', { count: 'exact', head: true }),
    sb.from('messages').select('id', { count: 'exact', head: true }).eq('read', false),
  ]);
  return {
    projects: projects.count || 0,
    published: published.count || 0,
    content: content.count || 0,
    unread: unread.count || 0,
  };
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => setStats(await fetchStats()), []);

  useEffect(() => {
    let active = true;
    fetchStats().then((s) => active && setStats(s));
    return () => {
      active = false;
    };
  }, []);

  const onImport = async () => {
    if (!window.confirm('Copier le contenu actuel du site (projets, textes, parcours…) dans la base ?')) return;
    setBusy(true);
    try {
      await importSeed();
      toast.success('Contenu importé. Le site lit maintenant la base.');
      await load();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const empty = stats && stats.projects === 0 && stats.content === 0;

  return (
    <div className="a-page">
      <header className="a-page__head">
        <div>
          <p className="a-eyebrow">Tableau de bord</p>
          <h1 className="a-title">Bonjour Charbel</h1>
        </div>
        <Link to="/admin/projets/nouveau" className="a-btn">
          <Plus size={16} /> Nouveau projet
        </Link>
      </header>

      {empty && (
        <div className="a-card a-callout">
          <DatabaseZap size={22} />
          <div>
            <h2 className="a-subtitle">La base est vide</h2>
            <p className="a-muted">
              Le site affiche pour l'instant le contenu par défaut. Importe-le dans la base pour pouvoir le modifier ici.
            </p>
          </div>
          <button type="button" className="a-btn" onClick={onImport} disabled={busy}>
            {busy ? 'Import…' : 'Importer le contenu actuel'}
          </button>
        </div>
      )}

      <div className="a-stats">
        <Link to="/admin/projets" className="a-card a-stat">
          <FolderKanban size={18} />
          <span className="a-stat__num">{stats ? stats.projects : '—'}</span>
          <span className="a-muted">projets · {stats ? stats.published : '—'} publiés</span>
        </Link>
        <Link to="/admin/messages" className="a-card a-stat">
          <Inbox size={18} />
          <span className="a-stat__num">{stats ? stats.unread : '—'}</span>
          <span className="a-muted">messages non lus</span>
        </Link>
        <div className="a-card a-stat">
          <DatabaseZap size={18} />
          <span className="a-stat__num">{stats ? `${stats.content}/6` : '—'}</span>
          <span className="a-muted">sections de contenu en base</span>
        </div>
      </div>

      <div className="a-card">
        <h2 className="a-subtitle">Comment ça marche</h2>
        <ul className="a-bullets">
          <li>Chaque enregistrement est en ligne immédiatement : les visiteurs voient la nouvelle version au prochain chargement.</li>
          <li>Les projets non publiés restent visibles ici, jamais sur le site.</li>
          <li>Les images envoyées sont stockées dans Supabase (bucket « media »). Préfère le WebP, 1600 px de large maximum.</li>
        </ul>
      </div>
    </div>
  );
}
