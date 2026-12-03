import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../i18n/language';
import usePageMeta from '../lib/usePageMeta';
import { DECOR_CREDITS } from '../decor/credits';

/**
 * Attribution des visuels Freepik (licence gratuite : l'attribution est obligatoire).
 * Le pied de page renvoie ici par un lien « Crédits ».
 */
export default function Credits() {
  const { t } = useLanguage();
  usePageMeta(`${t.credits.title} — Charbel Oke`, t.credits.intro);

  return (
    <section className="credits container">
      <Link to="/" className="back-link">
        <ArrowLeft size={16} /> {t.notFound.back}
      </Link>
      <h1 className="credits__title">{t.credits.title}</h1>
      <p className="credits__intro">{t.credits.intro}</p>
      <ul className="credits__list">
        {DECOR_CREDITS.map((c) => (
          <li className="credits__item" key={c.key}>
            <span className="eyebrow">{t.footer.creditKinds[c.key]}</span>
            <span className="credits__author">
              {t.footer.by} {c.author} — Freepik
            </span>
            <span className="credits__links">
              {c.links.map((link) => (
                <a key={link.url} href={link.url} target="_blank" rel="noreferrer">
                  {link.label || t.credits.source} <ArrowUpRight size={14} />
                </a>
              ))}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
