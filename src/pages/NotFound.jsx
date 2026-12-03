import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useLanguage } from '../i18n/language';
import usePageMeta from '../lib/usePageMeta';

export default function NotFound({ title, text }) {
  const { t } = useLanguage();
  const heading = title || t.notFound.title;
  usePageMeta(`${heading} — Charbel Oke`, text || t.notFound.text);

  return (
    <section className="not-found container">
      <p className="not-found__code" aria-hidden="true">
        404
      </p>
      <h1 className="not-found__title">{heading}</h1>
      <p className="not-found__text">{text || t.notFound.text}</p>
      <Link to="/" className="btn">
        <ArrowLeft size={16} /> {t.notFound.back}
      </Link>
    </section>
  );
}
