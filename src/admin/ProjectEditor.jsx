import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import { getSupabase } from '../lib/supabase';
import { PROJECT_DEFAULTS, normalizeProject } from '../content/content';
import ProjectCover from '../components/ProjectCover';
import { Fields } from './fields';
import { PROJECT_FIELDS } from './schemas';
import { errorMessage, slugify, toProjectRow } from './db';

export default function ProjectEditor() {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();
  const [project, setProject] = useState(isNew ? structuredClone(PROJECT_DEFAULTS) : null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isNew) return undefined;
    let active = true;
    getSupabase().then(async (sb) => {
      const { data, error } = await sb.from('projects').select('*').eq('id', id).maybeSingle();
      if (!active) return;
      if (error || !data) {
        toast.error(error ? errorMessage(error) : 'Projet introuvable');
        navigate('/admin/projets', { replace: true });
        return;
      }
      setProject({ ...normalizeProject(data), id: data.id });
    });
    return () => {
      active = false;
    };
  }, [id, isNew, navigate]);

  const save = async (e) => {
    e.preventDefault();
    if (!project.title.trim()) {
      toast.error('Le titre est obligatoire.');
      return;
    }
    setSaving(true);
    const sb = await getSupabase();
    const row = toProjectRow(project);
    let result;
    if (isNew) {
      const { data: last } = await sb.from('projects').select('sort_order').order('sort_order', { ascending: false }).limit(1);
      row.sort_order = (last?.[0]?.sort_order || 0) + 1;
      result = await sb.from('projects').insert(row).select('id').single();
    } else {
      result = await sb.from('projects').update(row).eq('id', id).select('id').single();
    }
    setSaving(false);
    if (result.error) {
      toast.error(errorMessage(result.error));
      return;
    }
    toast.success(isNew ? 'Projet créé' : 'Modifications enregistrées');
    setProject((p) => ({ ...p, slug: row.slug }));
    if (isNew) navigate(`/admin/projets/${result.data.id}`, { replace: true });
  };

  if (!project) return <div className="a-page a-muted">Chargement…</div>;

  const preview = normalizeProject(toProjectRow(project));

  return (
    <form className="a-page" onSubmit={save}>
      <header className="a-page__head">
        <div>
          <Link to="/admin/projets" className="a-link">
            <ArrowLeft size={14} /> Projets
          </Link>
          <h1 className="a-title">{isNew ? 'Nouveau projet' : project.title || 'Sans titre'}</h1>
        </div>
        <div className="a-page__actions">
          {!isNew && project.published && (
            <a className="a-btn a-btn--ghost" href={`/projets/${project.slug}`} target="_blank" rel="noreferrer">
              <ExternalLink size={15} /> Voir
            </a>
          )}
          <button className="a-btn" type="submit" disabled={saving}>
            <Save size={16} /> {saving ? 'Enregistrement…' : 'Enregistrer'}
          </button>
        </div>
      </header>

      <div className="a-editor">
        <div className="a-card">
          <Fields
            key={project.id || 'new'}
            fields={PROJECT_FIELDS}
            value={project}
            onChange={setProject}
            placeholders={{ slug: slugify(project.title) }}
          />
        </div>
        <aside className="a-editor__aside">
          <p className="a-eyebrow">Aperçu de la carte</p>
          <ProjectCover project={preview} />
          <p className="a-preview-title">{preview.title || 'Titre du projet'}</p>
          <p className="a-muted">{preview.summary.fr}</p>
        </aside>
      </div>
    </form>
  );
}
