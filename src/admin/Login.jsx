import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getSupabase } from '../lib/supabase';
import { useAuth } from './auth';

export default function Login() {
  const [mode, setMode] = useState('login'); // login | reset
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    const { email, password } = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    const sb = await getSupabase();
    if (mode === 'login') {
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) toast.error(error.message === 'Invalid login credentials' ? 'E-mail ou mot de passe incorrect.' : error.message);
    } else {
      const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/admin` });
      if (error) toast.error(error.message);
      else {
        toast.success('Si ce compte existe, un e-mail de réinitialisation vient de partir.');
        setMode('login');
      }
    }
    setBusy(false);
  };

  return (
    <div className="a-center">
      <form className="a-card a-card--narrow a-form" onSubmit={onSubmit}>
        <p className="a-eyebrow">Administration</p>
        <h1 className="a-title">{mode === 'login' ? 'Connexion' : 'Mot de passe oublié'}</h1>
        <label className="a-label" htmlFor="a-email">
          E-mail
        </label>
        <input id="a-email" name="email" type="email" className="a-input" required autoComplete="username" />
        {mode === 'login' && (
          <>
            <label className="a-label" htmlFor="a-password">
              Mot de passe
            </label>
            <input id="a-password" name="password" type="password" className="a-input" required autoComplete="current-password" />
          </>
        )}
        <button className="a-btn a-btn--block" type="submit" disabled={busy}>
          {busy ? '…' : mode === 'login' ? 'Se connecter' : 'Envoyer le lien'}
        </button>
        <div className="a-form__foot">
          <button type="button" className="a-link" onClick={() => setMode(mode === 'login' ? 'reset' : 'login')}>
            {mode === 'login' ? 'Mot de passe oublié ?' : '← Retour à la connexion'}
          </button>
          <Link to="/" className="a-link">
            Voir le site
          </Link>
        </div>
      </form>
    </div>
  );
}

export function NewPassword() {
  const { endRecovery } = useAuth();
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    const { password, confirm } = Object.fromEntries(new FormData(e.currentTarget));
    if (password !== confirm) {
      toast.error('Les deux mots de passe ne correspondent pas.');
      return;
    }
    setBusy(true);
    const sb = await getSupabase();
    const { error } = await sb.auth.updateUser({ password });
    setBusy(false);
    if (error) toast.error(error.message);
    else {
      toast.success('Mot de passe mis à jour.');
      endRecovery();
    }
  };

  return (
    <div className="a-center">
      <form className="a-card a-card--narrow a-form" onSubmit={onSubmit}>
        <p className="a-eyebrow">Administration</p>
        <h1 className="a-title">Nouveau mot de passe</h1>
        <label className="a-label" htmlFor="a-new">
          Nouveau mot de passe
        </label>
        <input id="a-new" name="password" type="password" className="a-input" minLength={10} required autoComplete="new-password" />
        <label className="a-label" htmlFor="a-confirm">
          Confirmer
        </label>
        <input id="a-confirm" name="confirm" type="password" className="a-input" minLength={10} required autoComplete="new-password" />
        <button className="a-btn a-btn--block" type="submit" disabled={busy}>
          Enregistrer
        </button>
      </form>
    </div>
  );
}
