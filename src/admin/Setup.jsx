import { Link } from 'react-router-dom';

export default function Setup() {
  return (
    <div className="a-center">
      <div className="a-card a-card--wide">
        <p className="a-eyebrow">Administration</p>
        <h1 className="a-title">Le backend n'est pas encore branché</h1>
        <p className="a-muted">
          Le site fonctionne avec le contenu par défaut (<code>src/data/seed.js</code>). Pour modifier le contenu en ligne
          depuis cette page, connecte Supabase en quatre étapes :
        </p>
        <ol className="a-steps">
          <li>
            Crée un projet gratuit sur <a href="https://supabase.com" target="_blank" rel="noreferrer">supabase.com</a>.
          </li>
          <li>
            Dans <strong>SQL Editor</strong>, exécute le fichier <code>supabase/schema.sql</code> du dépôt.
          </li>
          <li>
            Dans <strong>Authentication › Users</strong>, crée ton compte (e-mail + mot de passe), puis exécute la requête
            indiquée à la fin de <code>schema.sql</code> pour le déclarer administrateur.
          </li>
          <li>
            Ajoute <code>VITE_SUPABASE_URL</code> et <code>VITE_SUPABASE_ANON_KEY</code> dans <code>.env.local</code> et dans
            les variables d'environnement Vercel, puis redéploie.
          </li>
        </ol>
        <p className="a-muted">Le détail est dans le README.</p>
        <Link to="/" className="a-btn a-btn--ghost">
          ← Retour au site
        </Link>
      </div>
    </div>
  );
}
