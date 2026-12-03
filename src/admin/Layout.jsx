import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { ExternalLink, FolderKanban, Inbox, LayoutDashboard, LogOut } from 'lucide-react';
import { getSupabase } from '../lib/supabase';
import { useAuth } from './auth';
import { SECTIONS } from './schemas';

export default function Layout() {
  const { session, signOut } = useAuth();
  const { pathname } = useLocation();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    let active = true;
    getSupabase().then(async (sb) => {
      const { count } = await sb.from('messages').select('id', { count: 'exact', head: true }).eq('read', false);
      if (active) setUnread(count || 0);
    });
    return () => {
      active = false;
    };
  }, [pathname]);

  const link = ({ isActive }) => `a-nav__link${isActive ? ' is-active' : ''}`;

  return (
    <div className="a-shell">
      <aside className="a-side">
        <div className="a-side__brand">
          <span className="a-side__mark">CO</span>
          <div>
            <strong>Portfolio</strong>
            <span className="a-muted">Administration</span>
          </div>
        </div>

        <nav className="a-nav">
          <NavLink to="/admin" end className={link}>
            <LayoutDashboard size={17} /> Tableau de bord
          </NavLink>
          <NavLink to="/admin/projets" className={link}>
            <FolderKanban size={17} /> Projets
          </NavLink>
          <NavLink to="/admin/messages" className={link}>
            <Inbox size={17} /> Messages
            {unread > 0 && <span className="a-badge">{unread}</span>}
          </NavLink>
          <p className="a-nav__group">Contenu du site</p>
          {Object.entries(SECTIONS).map(([key, s]) => (
            <NavLink key={key} to={`/admin/contenu/${key}`} className={link}>
              {s.label}
            </NavLink>
          ))}
        </nav>

        <div className="a-side__foot">
          <a href="/" target="_blank" rel="noreferrer" className="a-nav__link">
            <ExternalLink size={16} /> Voir le site
          </a>
          <p className="a-side__user" title={session.user.email}>
            {session.user.email}
          </p>
          <button type="button" className="a-nav__link" onClick={signOut}>
            <LogOut size={16} /> Se déconnecter
          </button>
        </div>
      </aside>

      <main className="a-main">
        <Outlet />
      </main>
    </div>
  );
}
