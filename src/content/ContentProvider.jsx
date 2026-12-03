import { useEffect, useState } from 'react';
import { isSupabaseConfigured } from '../lib/supabase';
import { ContentContext, fetchRemoteContent, readCache, seedState } from './content';

export default function ContentProvider({ children }) {
  // Affichage immédiat (contenu par défaut ou dernière version en cache),
  // puis remplacement par la version de la base dès qu'elle arrive.
  const [state, setState] = useState(() => (isSupabaseConfigured && readCache()) || seedState);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let cancelled = false;
    fetchRemoteContent()
      .then((remote) => {
        if (remote && !cancelled) setState(remote);
      })
      .catch(() => {
        // réseau indisponible : on garde ce qui est affiché
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return <ContentContext.Provider value={state}>{children}</ContentContext.Provider>;
}
