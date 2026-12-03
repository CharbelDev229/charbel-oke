import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../i18n/language';
import { useContent } from '../content/content';
import { CATEGORIES } from '../data/seed';
import { gsap, useGSAP, MOTION_OK, DESKTOP } from '../motion/gsap';
import SectionHead from '../components/SectionHead';
import ProjectCover from '../components/ProjectCover';

/** Index de tous les projets, filtrable, avec aperçu qui suit le curseur. */
export default function ProjectIndex() {
  const { t, l } = useLanguage();
  const { projects } = useContent();
  const [filter, setFilter] = useState('all');
  const [hovered, setHovered] = useState(null);
  const root = useRef(null);
  const preview = useRef(null);

  const counts = useMemo(() => {
    const c = { all: projects.length };
    for (const cat of CATEGORIES) c[cat] = projects.filter((p) => p.category === cat).length;
    return c;
  }, [projects]);

  const list = filter === 'all' ? projects : projects.filter((p) => p.category === filter);
  const filters = ['all', ...CATEGORIES.filter((c) => counts[c] > 0)];

  // Aperçu flottant (grand écran uniquement).
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`${DESKTOP} and ${MOTION_OK}`, () => {
        const el = preview.current;
        const xTo = gsap.quickTo(el, 'x', { duration: 0.7, ease: 'power3' });
        const yTo = gsap.quickTo(el, 'y', { duration: 0.7, ease: 'power3' });
        const move = (e) => {
          xTo(e.clientX);
          yTo(e.clientY);
        };
        window.addEventListener('pointermove', move);
        return () => window.removeEventListener('pointermove', move);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  // Les filets des lignes se tracent au défilement.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          '.index-row__line',
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            stagger: 0.1,
            scrollTrigger: { trigger: '.index__list', start: 'top 88%', end: 'bottom 75%', scrub: 0.5 },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [filter, list.length], revertOnUpdate: true },
  );

  return (
    <section id="projets" className="index section" ref={root}>
      <div className="container">
        <SectionHead index="03" label={t.index.label} className="index__head">
          <div className="filters" role="group" aria-label={t.index.label}>
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                className={`chip${filter === f ? ' is-active' : ''}`}
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
              >
                {f === 'all' ? t.index.all : t.index.categories[f]}
                <sup>{counts[f]}</sup>
              </button>
            ))}
          </div>
        </SectionHead>

        <div className="index__cols" aria-hidden="true">
          <span>{t.index.cols.project}</span>
          <span>{t.index.cols.type}</span>
          <span>{t.index.cols.year}</span>
        </div>

        <ul className="index__list" key={filter} onPointerLeave={() => setHovered(null)}>
          {list.map((p, i) => (
            <li key={p.slug} className="index-row" style={{ '--i': i }}>
              <span className="index-row__line" aria-hidden="true" />
              <Link
                to={`/projets/${p.slug}`}
                className="index-row__link"
                onPointerEnter={() => setHovered(p)}
                onFocus={() => setHovered(p)}
                onBlur={() => setHovered(null)}
              >
                <span className="index-row__num">{String(i + 1).padStart(2, '0')}</span>
                <span className="index-row__title">{p.title}</span>
                <span className="index-row__kind">{l(p.kind)}</span>
                <span className="index-row__year">{p.year || '—'}</span>
                <ArrowUpRight className="index-row__arrow" size={22} strokeWidth={1.4} aria-hidden="true" />
              </Link>
            </li>
          ))}
          {!list.length && <li className="index__empty">{t.index.empty}</li>}
        </ul>
      </div>

      <div className={`index-preview${hovered ? ' is-visible' : ''}`} ref={preview} aria-hidden="true">
        <div className="index-preview__inner">{hovered && <ProjectCover project={hovered} eager />}</div>
      </div>
    </section>
  );
}
