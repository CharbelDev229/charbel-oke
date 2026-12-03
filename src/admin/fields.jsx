import { useId, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, ChevronDown, ExternalLink, Plus, Trash2, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import { errorMessage, uploadMedia } from './db';
import { getPath, setPath } from './path';

const LANGS = ['fr', 'en'];

function TagsInput({ id, value, onChange }) {
  const [raw, setRaw] = useState(() => (value || []).join(', '));
  return (
    <input
      id={id}
      className="a-input"
      value={raw}
      onChange={(e) => {
        setRaw(e.target.value);
        onChange(e.target.value.split(',').map((s) => s.trim()));
      }}
    />
  );
}

function LinesInput({ id, value, onChange, rows = 4 }) {
  const [raw, setRaw] = useState(() => (value || []).join('\n'));
  return (
    <textarea
      id={id}
      className="a-input"
      rows={rows}
      value={raw}
      onChange={(e) => {
        setRaw(e.target.value);
        onChange(e.target.value.split('\n'));
      }}
    />
  );
}

function UploadField({ id, value, onChange, folder, accept, preview }) {
  const input = useRef(null);
  const [busy, setBusy] = useState(false);

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      toast.error('Fichier trop lourd (8 Mo maximum).');
      return;
    }
    setBusy(true);
    try {
      onChange(await uploadMedia(file, folder));
      toast.success('Fichier envoyé');
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="a-upload">
      {preview && value && <img className="a-upload__preview" src={value} alt="" />}
      <div className="a-upload__row">
        <input id={id} className="a-input" value={value || ''} placeholder="https://… ou /chemin" onChange={(e) => onChange(e.target.value)} />
        <button type="button" className="a-btn a-btn--ghost" onClick={() => input.current.click()} disabled={busy}>
          <Upload size={15} /> {busy ? 'Envoi…' : 'Envoyer'}
        </button>
        {value && (
          <a className="a-btn a-btn--ghost a-btn--icon" href={value} target="_blank" rel="noreferrer" title="Ouvrir">
            <ExternalLink size={15} />
          </a>
        )}
      </div>
      <input ref={input} type="file" accept={accept || 'image/*'} hidden onChange={onFile} />
    </div>
  );
}

/** Rend un champ de formulaire à partir de sa description (voir schemas.js). */
export function Field({ field, value, onChange, placeholder }) {
  const id = useId();
  const { type } = field;
  let control;

  if (type === 'bool') {
    return (
      <div className={`a-field${field.half ? ' a-field--half' : ''}`}>
        <label className="a-switch">
          <input type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} />
          <span className="a-switch__track" aria-hidden="true" />
          <span>{field.label}</span>
        </label>
      </div>
    );
  }

  if (type === 'i18n' || type === 'i18n-area' || type === 'i18n-lines') {
    // Une valeur encore en texte simple (ancien format, ex. le lieu du parcours) vaut pour les deux langues.
    const v = typeof value === 'string' ? { fr: value, en: value } : value || {};
    control = (
      <div className="a-i18n">
        {LANGS.map((lang) => (
          <div className="a-i18n__item" key={lang}>
            <span className="a-i18n__lang">{lang.toUpperCase()}</span>
            {type === 'i18n' && (
              <input
                id={lang === 'fr' ? id : undefined}
                className="a-input"
                value={v[lang] || ''}
                onChange={(e) => onChange({ ...v, [lang]: e.target.value })}
              />
            )}
            {type === 'i18n-area' && (
              <textarea
                id={lang === 'fr' ? id : undefined}
                className="a-input"
                rows={field.rows || 3}
                value={v[lang] || ''}
                onChange={(e) => onChange({ ...v, [lang]: e.target.value })}
              />
            )}
            {type === 'i18n-lines' && (
              <LinesInput id={lang === 'fr' ? id : undefined} value={v[lang]} onChange={(lines) => onChange({ ...v, [lang]: lines })} />
            )}
          </div>
        ))}
      </div>
    );
  } else if (type === 'select') {
    control = (
      <select id={id} className="a-input" value={value || ''} onChange={(e) => onChange(e.target.value)}>
        {field.options.map(([v, label]) => (
          <option key={v} value={v}>
            {label}
          </option>
        ))}
      </select>
    );
  } else if (type === 'tags') {
    control = <TagsInput id={id} value={value} onChange={onChange} />;
  } else if (type === 'textarea') {
    control = <textarea id={id} className="a-input" rows={field.rows || 4} value={value || ''} onChange={(e) => onChange(e.target.value)} />;
  } else if (type === 'color') {
    control = (
      <div className="a-color">
        <input type="color" value={/^#[0-9a-f]{6}$/i.test(value) ? value : '#e4ddd2'} onChange={(e) => onChange(e.target.value)} aria-label={field.label} />
        <input id={id} className="a-input" value={value || ''} onChange={(e) => onChange(e.target.value)} />
      </div>
    );
  } else if (type === 'list') {
    control = <ListEditor section={field} items={Array.isArray(value) ? value : []} onChange={onChange} />;
  } else if (type === 'image' || type === 'file') {
    control = <UploadField id={id} value={value} onChange={onChange} folder={field.folder} accept={field.accept} preview={type === 'image'} />;
  } else {
    control = (
      <input
        id={id}
        className="a-input"
        type={type === 'url' ? 'url' : type === 'email' ? 'email' : 'text'}
        required={field.required}
        placeholder={placeholder}
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
      />
    );
  }

  return (
    <div className={`a-field${field.half ? ' a-field--half' : ''}`}>
      <label className="a-label" htmlFor={id}>
        {field.label}
      </label>
      {control}
      {field.help && <p className="a-help">{field.help}</p>}
    </div>
  );
}

/** Formulaire complet d'un objet selon une liste de champs. */
export function Fields({ fields, value, onChange, placeholders = {} }) {
  return (
    <div className="a-grid">
      {fields.map((field) => (
        <Field
          key={field.key}
          field={field}
          value={getPath(value, field.key)}
          placeholder={placeholders[field.key]}
          onChange={(v) => onChange(setPath(value, field.key, v))}
        />
      ))}
    </div>
  );
}

/** Liste d'éléments repliables, réordonnables (services, parcours, compétences). */
export function ListEditor({ section, items, onChange }) {
  const [open, setOpen] = useState(0);

  const move = (i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
    setOpen(j);
  };

  return (
    <div className="a-list">
      {items.map((item, i) => (
        <div className={`a-list__item${open === i ? ' is-open' : ''}`} key={i}>
          <div className="a-list__head">
            <button type="button" className="a-list__toggle" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>
              <ChevronDown size={16} />
              <span className="a-list__num">{String(i + 1).padStart(2, '0')}</span>
              {section.itemLabel(item)}
            </button>
            <div className="a-list__tools">
              <button type="button" className="a-btn a-btn--ghost a-btn--icon" onClick={() => move(i, -1)} disabled={i === 0} title="Monter">
                <ArrowUp size={15} />
              </button>
              <button type="button" className="a-btn a-btn--ghost a-btn--icon" onClick={() => move(i, 1)} disabled={i === items.length - 1} title="Descendre">
                <ArrowDown size={15} />
              </button>
              <button
                type="button"
                className="a-btn a-btn--ghost a-btn--icon a-btn--danger"
                title="Supprimer"
                onClick={() => {
                  if (!window.confirm('Supprimer cet élément ?')) return;
                  setOpen(-1);
                  onChange(items.filter((_, k) => k !== i));
                }}
              >
                <Trash2 size={15} />
              </button>
            </div>
          </div>
          {open === i && (
            <div className="a-list__body">
              <Fields fields={section.item} value={item} onChange={(v) => onChange(items.map((it, k) => (k === i ? v : it)))} />
            </div>
          )}
        </div>
      ))}
      <button
        type="button"
        className="a-btn a-btn--ghost"
        onClick={() => {
          onChange([...items, structuredClone(section.empty)]);
          setOpen(items.length);
        }}
      >
        <Plus size={15} /> Ajouter
      </button>
    </div>
  );
}
