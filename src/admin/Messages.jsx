import { useEffect, useState } from 'react';
import { Mail, MailOpen, Reply, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { getSupabase } from '../lib/supabase';
import { errorMessage } from './db';

const dateFormat = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short' });

async function fetchMessages() {
  const sb = await getSupabase();
  const { data, error } = await sb.from('messages').select('*').order('created_at', { ascending: false }).limit(200);
  if (error) toast.error(errorMessage(error));
  return data || [];
}

export default function Messages() {
  const [messages, setMessages] = useState(null);

  useEffect(() => {
    let active = true;
    fetchMessages().then((list) => active && setMessages(list));
    return () => {
      active = false;
    };
  }, []);

  const setRead = async (m, read) => {
    const sb = await getSupabase();
    const { error } = await sb.from('messages').update({ read }).eq('id', m.id);
    if (error) toast.error(errorMessage(error));
    setMessages((list) => list.map((x) => (x.id === m.id ? { ...x, read } : x)));
  };

  const remove = async (m) => {
    if (!window.confirm(`Supprimer le message de ${m.name} ?`)) return;
    const sb = await getSupabase();
    const { error } = await sb.from('messages').delete().eq('id', m.id);
    if (error) toast.error(errorMessage(error));
    else setMessages((list) => list.filter((x) => x.id !== m.id));
  };

  const unread = (messages || []).filter((m) => !m.read).length;

  return (
    <div className="a-page">
      <header className="a-page__head">
        <div>
          <p className="a-eyebrow">Messages</p>
          <h1 className="a-title">{messages ? `${unread} non lu${unread > 1 ? 's' : ''}` : 'Messages'}</h1>
          <p className="a-muted">Les messages envoyés depuis le formulaire de contact du site.</p>
        </div>
      </header>

      {messages && !messages.length && <div className="a-card a-muted">Aucun message pour l'instant.</div>}

      <ul className="a-messages">
        {(messages || []).map((m) => (
          <li key={m.id} className={`a-card a-message${m.read ? '' : ' is-unread'}`}>
            <div className="a-message__head">
              <div>
                <strong>{m.name}</strong>{' '}
                <a className="a-link" href={`mailto:${m.email}`}>
                  {m.email}
                </a>
                <p className="a-muted">{dateFormat.format(new Date(m.created_at))}</p>
              </div>
              <div className="a-project__tools">
                <a
                  className="a-btn a-btn--ghost a-btn--icon"
                  title="Répondre"
                  href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject || 'votre message'}`)}`}
                  onClick={() => !m.read && setRead(m, true)}
                >
                  <Reply size={15} />
                </a>
                <button
                  type="button"
                  className="a-btn a-btn--ghost a-btn--icon"
                  title={m.read ? 'Marquer comme non lu' : 'Marquer comme lu'}
                  onClick={() => setRead(m, !m.read)}
                >
                  {m.read ? <Mail size={15} /> : <MailOpen size={15} />}
                </button>
                <button type="button" className="a-btn a-btn--ghost a-btn--icon a-btn--danger" title="Supprimer" onClick={() => remove(m)}>
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
            {m.subject && <p className="a-message__subject">{m.subject}</p>}
            <p className="a-message__body">{m.body}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
