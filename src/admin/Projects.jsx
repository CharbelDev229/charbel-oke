import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Plus, Star, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { getSupabase } from '../lib/supabase';
import { normalizeProject } from '../content/content';
import ProjectCover from '../components/ProjectCover';
import { CATEGORY_OPTIONS } from './schemas';
import { errorMessage } from './db';

const CATEGORY = Object.fromEntries(CATEGORY_OPTIONS);

async function fetchProjects() {
  const sb = await getSupabase();
  const { data, error } = await sb.from('projects').select('*').order('sort_order', { ascending: true });
  if (error) toast.error(errorMessage(error));
  return (data || []).map((p) => ({ ...normalizeProject(p), id: p.id }));
}

export default function Projects() {
  const [projects, setProjects] = useState(null);

  const load = useCallback(async () => setProjects(await fetchProjects()), []);

  useEffect(() => {
    let active = true;
    fetchProjects().then((list) => active && setProjects(list));
    return () => {
      active = false;
    };
  }, []);

  const update = async (id, patch, message) => {
    const sb = await getSupabase();
    const { error } = await sb.from('projects').update(patch).eq('id', id);
    if (error) toast.error(errorMessage(error));
    else if (message) toast.success(message);
    await load();
  };

  // Échange l'ordre avec le voisin, puis renumérote proprement toute la liste.
  const move = async (index, dir) => {
    const j = index + dir;
    if (j < 0 || j >= projects.length) return;
    const next = [...projects];
    [next[index], next[j]] = [next[j], next[index]];
    setProjects(next);
    const sb = await getSupabase();
    const results = await Promise.all(
      next.map((p, i) => (p.sort_order === i + 1 ? null : sb.from('projects').update({ sort_order: i + 1 }).eq('id', p.id))),
    );
    const failed = results.find((r) => r?.error);
    if (failed) toast.error(errorMessage(failed.error));
    await load();
  };

  const remove = async (project) => {
    if (!window.confirm(`Supprimer définitivement « ${project.title} » ?`)) return;
    const sb = await getSupabase();
    const { error } = await sb.from('projects').delete().eq('id', project.id);
    if (error) toast.error(errorMessage(error));
    else toast.success('Projet supprimé');
    await load();
  };

  return (
    <div className="a-page">
      <header className="a-page__head">
        <div>
          <p className="a-eyebrow">Projets</p>
          <h1 className="a-title">{projects ? `${projects.length} projets` : 'Projets'}</h1>
        </div>
        <Link to="/admin/projets/nouveau" className="a-btn">
          <Plus size={16} /> Nouveau projet
        </Link>
      </header>

      {projects && !projects.length && (
        <div className="a-card a-muted">
          Aucun projet en base. Depuis le tableau de bord, importe le contenu actuel ou crée un premier projet.
        </div>
      )}

      <ul className="a-projects">
        {(projects || []).map((p, i) => (
          <li key={p.id} className={`a-card a-project${p.published ? '' : ' is-draft'}`}>
            <div className="a-project__thumb">
              <ProjectCover project={p} />
            </div>
            <div className="a-project__info">
              <Link to={`/admin/projets/${p.id}`} className="a-project__title">
                {p.title}
              </Link>
              <p className="a-muted">
                {CATEGORY[p.category] || p.category}
                {p.year && ` · ${p.year}`}
                {!p.published && ' · brouillon'}
                {p.featured && ' · travaux choisis'}
              </p>
            </div>
            <div className="a-project__tools">
              <button type="button" className="a-btn a-btn--ghost a-btn--icon" onClick={() => move(i, -1)} disabled={i === 0} title="Monter">
                <ArrowUp size={15} />
              </button>
              <button
                type="button"
                className="a-btn a-btn--ghost a-btn--icon"
                onClick={() => move(i, 1)}
                disabled={i === projects.length - 1}
                title="Descendre"
              >
                <ArrowDown size={15} />
              </button>
              <button
                type="button"
                className={`a-btn a-btn--ghost a-btn--icon${p.featured ? ' is-on' : ''}`}
                onClick={() => update(p.id, { featured: !p.featured })}
                title={p.featured ? 'Retirer des travaux choisis' : 'Ajouter aux travaux choisis'}
              >
                <Star size={15} />
              </button>
              <button
                type="button"
                className="a-btn a-btn--ghost a-btn--icon"
                onClick={() => update(p.id, { published: !p.published }, p.published ? 'Projet masqué' : 'Projet publié')}
                title={p.published ? 'Masquer du site' : 'Publier'}
              >
                {p.published ? <Eye size={15} /> : <EyeOff size={15} />}
              </button>
              <Link to={`/admin/projets/${p.id}`} className="a-btn a-btn--ghost a-btn--icon" title="Modifier">
                <Pencil size={15} />
              </Link>
              <button type="button" className="a-btn a-btn--ghost a-btn--icon a-btn--danger" onClick={() => remove(p)} title="Supprimer">
                <Trash2 size={15} />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
