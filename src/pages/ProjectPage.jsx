import { Fragment, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Github } from 'lucide-react';
import { useLanguage } from '../i18n/language';
import { useContent } from '../content/content';
import usePageMeta from '../lib/usePageMeta';
import { gsap, useGSAP, MOTION_OK } from '../motion/gsap';
import ProjectCover from '../components/ProjectCover';
import NotFound from './NotFound';

const SPAN = { full: 6, half: 3, third: 2 };

/** Ajoute à chaque image sa position dans sa rangée (grille de 6), pour décaler l'animation. */
function withColumns(items) {
  let cursor = 0;
  return items.map((g) => {
    const span = SPAN[g.size] || 6;
    if (cursor + span > 6) cursor = 0;
    const col = Math.round(cursor / span);
    cursor = (cursor + span) % 6;
    return { ...g, col };
  });
}

export default function ProjectPage() {
  const { slug } = useParams();
  const { t, l, lang } = useLanguage();
  const { projects, content } = useContent();
  const root = useRef(null);

  const index = projects.findIndex((p) => p.slug === slug);
  const project = projects[index];
  const next = projects.length > 1 ? projects[(index + 1) % projects.length] : null;

  usePageMeta(
    project ? `${project.title} — ${content.profile.name}` : t.project.notFound,
    project ? l(project.summary) : t.project.notFoundText,
  );

  useGSAP(
    () => {
      if (!project) return undefined;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap
          .timeline({ defaults: { ease: 'expo.out' } })
          .from('.project__title-word', { yPercent: 110, duration: 1.3, stagger: 0.06 }, 0.05)
          .from('.project__fade', { y: 24, autoAlpha: 0, duration: 1, stagger: 0.07 }, 0.3);

        // Le visuel s'ouvre bord à bord en entrant dans l'écran.
        gsap.fromTo(
          '.project__cover-wrap',
          { clipPath: 'inset(0% 7% 0% 7% round 28px)' },
          {
            clipPath: 'inset(0% 0% 0% 0% round 0px)',
            ease: 'none',
            scrollTrigger: { trigger: '.project__cover-wrap', start: 'top 90%', end: 'top 10%', scrub: 0.6 },
          },
        );
        gsap.fromTo(
          '.project__cover-wrap .cover__media',
          { scale: 1.14, yPercent: -4 },
          {
            scale: 1,
            yPercent: 4,
            ease: 'none',
            scrollTrigger: { trigger: '.project__cover-wrap', start: 'top bottom', end: 'bottom top', scrub: true },
          },
        );
        gsap.utils.toArray('.project__body > *').forEach((block) => {
          gsap.from(block, {
            y: 50,
            opacity: 0,
            ease: 'power2.out',
            scrollTrigger: { trigger: block, start: 'top 95%', end: 'top 65%', scrub: 0.6 },
          });
        });
        // Galerie : chaque image s'ouvre (clip-path) et se pose en se dézoomant ;
        // dans une rangée, les cases de droite arrivent avec un léger décalage.
        gsap.utils.toArray('.shot').forEach((shot) => {
          const lag = Number(shot.dataset.col || 0);
          gsap
            .timeline({
              defaults: { ease: 'none' },
              scrollTrigger: { trigger: shot, start: 'top 96%', end: 'top 42%', scrub: 0.7 },
            })
            .fromTo(
              shot.querySelector('.shot__frame'),
              { clipPath: 'inset(14% 9% 0% 9% round 44px)', y: 70 + lag * 55 },
              { clipPath: 'inset(0% 0% 0% 0% round 18px)', y: 0 },
              0,
            )
            .fromTo(shot.querySelector('.shot__img'), { scale: 1.16 }, { scale: 1 }, 0);
        });
        gsap.fromTo(
          '.next-project__title',
          { xPercent: 12 },
          {
            xPercent: 0,
            ease: 'none',
            scrollTrigger: { trigger: '.next-project', start: 'top bottom', end: 'center center', scrub: 0.6 },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [slug, lang, Boolean(project)], revertOnUpdate: true },
  );

  if (!project) return <NotFound title={t.project.notFound} text={t.project.notFoundText} />;

  const paragraphs = l(project.description).split(/\n\s*\n/).filter(Boolean);
  const highlights = l(project.highlights) || [];
  const gallery = withColumns(project.gallery);
  const meta = [
    [t.project.role, l(project.role)],
    [t.project.year, project.year],
    [t.project.client, project.client],
    [t.project.stack, project.stack.join(', ')],
  ].filter(([, v]) => v);

  return (
    <article className="project" ref={root} key={slug}>
      <header className="container project__head">
        <Link to="/#projets" className="back-link project__fade">
          <ArrowLeft size={16} /> {t.project.back}
        </Link>
        <p className="eyebrow project__fade">
          {l(project.kind)}
          {project.year && ` — ${project.year}`}
        </p>
        <h1 className="project__title">
          {project.title.split(' ').map((w, i) => (
            // L'espace reste hors du masque : dans un inline-block, il serait supprimé.
            <Fragment key={i}>
              {i > 0 && ' '}
              <span className="line-mask">
                <span className="project__title-word">{w}</span>
              </span>
            </Fragment>
          ))}
        </h1>
        <div className="project__intro">
          <p className="project__summary project__fade">{l(project.summary)}</p>
          {(project.live_url || project.repo_url) && (
            <div className="project__actions project__fade">
              {project.live_url && (
                <a className="btn" href={project.live_url} target="_blank" rel="noreferrer">
                  {t.project.live} <ArrowUpRight size={16} />
                </a>
              )}
              {project.repo_url && (
                <a className="btn btn--ghost" href={project.repo_url} target="_blank" rel="noreferrer">
                  <Github size={16} /> {t.project.code}
                </a>
              )}
            </div>
          )}
        </div>
        {meta.length > 0 && (
          <dl className="project__meta project__fade">
            {meta.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </header>

      <div className="project__cover-wrap">
        <ProjectCover project={project} eager className="cover--hero" />
      </div>

      <div className="container project__body">
        <section className="project__about">
          <h2 className="eyebrow">{t.project.about}</h2>
          <div className="project__desc">
            {paragraphs.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
        </section>
        {highlights.length > 0 && (
          <section className="project__highlights">
            <h2 className="eyebrow">{t.project.highlights}</h2>
            <ul>
              {highlights.map((h, i) => (
                <li key={i}>
                  <span className="project__hl-num">{String(i + 1).padStart(2, '0')}</span>
                  {h}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {gallery.length > 0 && (
        <section
          className="container project__gallery"
          aria-labelledby="project-gallery"
          style={{ '--tint': project.tint || '#E4DDD2' }}
        >
          <h2 className="eyebrow project__gallery-title" id="project-gallery">
            {t.project.gallery}
          </h2>
          {gallery.map((g, i) => {
            const caption = l(g.caption);
            return (
              <figure className={`shot shot--${g.size} shot--${g.fit}`} data-col={g.col} key={`${g.src}-${i}`}>
                <div className="shot__frame">
                  <img
                    className="shot__img"
                    src={g.src}
                    alt={caption || `${project.title} — ${i + 1}/${gallery.length}`}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                {caption && <figcaption className="shot__caption">{caption}</figcaption>}
              </figure>
            );
          })}
        </section>
      )}

      {next && next.slug !== project.slug && (
        <Link to={`/projets/${next.slug}`} className="next-project">
          <div className="container">
            <span className="eyebrow">{t.project.next}</span>
            <span className="next-project__row">
              <span className="next-project__title">{next.title}</span>
              <span className="next-project__thumb">
                <ProjectCover project={next} />
              </span>
            </span>
          </div>
        </Link>
      )}
    </article>
  );
}
