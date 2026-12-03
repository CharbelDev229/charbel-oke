import { useEffect, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { RotateCcw, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import { getSupabase } from '../lib/supabase';
import { seedContent } from '../data/seed';
import { Fields, ListEditor } from './fields';
import { SECTIONS } from './schemas';
import { errorMessage } from './db';

function cleanTags(value) {
  // Retire les entrées vides laissées par la saisie (« React, , Vue »).
  if (Array.isArray(value)) return value.map(cleanTags).filter((v) => v !== '');
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, cleanTags(v)]));
  return typeof value === 'string' ? value.trim() : value;
}

export default function ContentEditor() {
  const { section: key } = useParams();
  const section = SECTIONS[key];
  const [state, setState] = useState({ key: null, value: null, inDb: false, rev: 0 });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!section) return undefined;
    let active = true;
    getSupabase().then(async (sb) => {
      const { data, error } = await sb.from('site_content').select('value').eq('key', key).maybeSingle();
      if (!active) return;
      if (error) toast.error(errorMessage(error));
      setState((s) => ({ key, value: structuredClone(data?.value ?? seedContent[key]), inDb: Boolean(data), rev: s.rev + 1 }));
    });
    return () => {
      active = false;
    };
  }, [key, section]);

  if (!section) return <Navigate to="/admin" replace />;
  if (state.key !== key) return <div className="a-page a-muted">Chargement…</div>;

  const setValue = (value) => setState((s) => ({ ...s, value }));

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    const sb = await getSupabase();
    const { error } = await sb.from('site_content').upsert({ key, value: cleanTags(state.value) }, { onConflict: 'key' });
    setSaving(false);
    if (error) toast.error(errorMessage(error));
    else {
      toast.success(`${section.label} enregistré`);
      setState((s) => ({ ...s, inDb: true }));
    }
  };

  const reset = () => {
    if (!window.confirm('Remplacer le formulaire par le contenu par défaut ? (rien n’est enregistré tant que tu ne cliques pas sur Enregistrer)')) return;
    setState((s) => ({ ...s, value: structuredClone(seedContent[key]), rev: s.rev + 1 }));
  };

  return (
    <form className="a-page" onSubmit={save}>
      <header className="a-page__head">
        <div>
          <p className="a-eyebrow">Contenu du site</p>
          <h1 className="a-title">{section.label}</h1>
          <p className="a-muted">{section.description}</p>
          {!state.inDb && <p className="a-note">Pas encore en base : le site affiche le contenu par défaut ci-dessous.</p>}
        </div>
        <div className="a-page__actions">
          <button type="button" className="a-btn a-btn--ghost" onClick={reset} title="Recharger le contenu par défaut">
            <RotateCcw size={15} /> Par défaut
          </button>
          <button className="a-btn" type="submit" disabled={saving}>
            <Save size={16} /> {saving ? 'Enregistrement…' : 'Enregistrer'}
          </button>
        </div>
      </header>

      <div className="a-card">
        {section.list ? (
          <ListEditor key={`${key}-${state.rev}`} section={section} items={state.value || []} onChange={setValue} />
        ) : (
          <Fields key={`${key}-${state.rev}`} fields={section.fields} value={state.value || {}} onChange={setValue} />
        )}
      </div>
    </form>
  );
}
