import { useCallback, useEffect, useMemo, useState } from 'react';
import { getSupabase } from '../lib/supabase';
import { AuthContext } from './auth';

async function resolve(sb, session) {
  if (!session) return { session: null, isAdmin: false };
  const { data, error } = await sb.rpc('is_admin');
  return { session, isAdmin: !error && data === true };
}

export default function AuthProvider({ children }) {
  const [state, setState] = useState({ loading: true, session: null, isAdmin: false, recovery: false });

  useEffect(() => {
    let active = true;
    let subscription = null;

    getSupabase().then(async (sb) => {
      const { data } = await sb.auth.getSession();
      const next = await resolve(sb, data.session);
      if (active) setState((s) => ({ ...s, ...next, loading: false }));

      ({ data: { subscription } } = sb.auth.onAuthStateChange((event, session) => {
        // Pas d'appel Supabase directement dans ce rappel (recommandation officielle).
        window.setTimeout(async () => {
          const resolved = await resolve(sb, session);
          if (!active) return;
          setState((s) => ({
            ...s,
            ...resolved,
            loading: false,
            recovery: event === 'PASSWORD_RECOVERY' ? true : event === 'SIGNED_OUT' ? false : s.recovery,
          }));
        }, 0);
      }));
    });

    return () => {
      active = false;
      subscription?.unsubscribe();
    };
  }, []);

  const signOut = useCallback(async () => {
    const sb = await getSupabase();
    await sb.auth.signOut();
  }, []);

  const endRecovery = useCallback(() => setState((s) => ({ ...s, recovery: false })), []);

  const value = useMemo(() => ({ ...state, signOut, endRecovery }), [state, signOut, endRecovery]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
