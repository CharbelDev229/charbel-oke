import { useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { isSupabaseConfigured } from '../lib/supabase';
import AuthProvider from './AuthProvider';
import { useAuth } from './auth';
import Setup from './Setup';
import Login, { NewPassword } from './Login';
import Layout from './Layout';
import Dashboard from './Dashboard';
import Projects from './Projects';
import ProjectEditor from './ProjectEditor';
import ContentEditor from './ContentEditor';
import Messages from './Messages';
import './admin.css';

function Gate() {
  const { loading, session, isAdmin, recovery, signOut } = useAuth();

  if (loading) return <div className="a-center a-muted">Chargement…</div>;
  if (recovery && session) return <NewPassword />;
  if (!session) return <Login />;
  if (!isAdmin) {
    return (
      <div className="a-center">
        <div className="a-card a-card--narrow">
          <h1 className="a-title">Accès refusé</h1>
          <p className="a-muted">
            Le compte <strong>{session.user.email}</strong> est connecté mais n'est pas administrateur. Ajoute-le à la
            table <code>admins</code> (voir le README).
          </p>
          <button type="button" className="a-btn" onClick={signOut}>
            Se déconnecter
          </button>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="projets" element={<Projects />} />
        <Route path="projets/nouveau" element={<ProjectEditor />} />
        <Route path="projets/:id" element={<ProjectEditor />} />
        <Route path="contenu/:section" element={<ContentEditor />} />
        <Route path="messages" element={<Messages />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Route>
    </Routes>
  );
}

export default function AdminApp() {
  // L'administration ne doit pas être indexée.
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    document.title = 'Administration — Portfolio';
    return () => meta.remove();
  }, []);

  return (
    <div className="admin">
      <Toaster position="bottom-right" toastOptions={{ className: 'a-toast' }} />
      {isSupabaseConfigured ? (
        <AuthProvider>
          <Gate />
        </AuthProvider>
      ) : (
        <Setup />
      )}
    </div>
  );
}
