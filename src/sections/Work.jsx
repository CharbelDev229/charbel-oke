import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../i18n/language';
import { useContent } from '../content/content';
import { gsap, useGSAP, MOTION_OK, DESKTOP } from '../motion/gsap';
import { scrollToTarget } from '../motion/scroll';
import SectionHead from '../components/SectionHead';
import ProjectCover from '../components/ProjectCover';

/**
 * Travaux choisis : sur grand écran, la section est épinglée et la piste de
 * projets défile horizontalement au rythme du défilement vertical (scrub),
 * avec une parallaxe sur chaque visuel.
 */
export default function Work() {
  const { t, l } = useLanguage();
  const { projects } = useContent();
  const featured = projects.filter((p) => p.featured);
  const list = featured.length ? featured : projects.slice(0, 6);
  const root = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(`${DESKTOP} and ${MOTION_OK}`, () => {
        const section = root.current;
        const track = section.querySelector('.work__track');
        const current = section.querySelector('.work__count-current');
        const distance = () => Math.max(0, track.scrollWidth - section.clientWidth);

        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const n = list.length;
              const i = Math.min(n, Math.floor(self.progress * n) + 1);
              current.textContent = String(i).padStart(2, '0');
            },
          },
        });
        tl.to(track, { x: () => -distance() }, 0).fromTo('.work__bar-fill', { scaleX: 0 }, { scaleX: 1 }, 0);

        section.querySelectorAll('.work-card').forEach((card) => {
          gsap.fromTo(
            card.querySelector('.cover__media'),
            { xPercent: 8 },
            {
              xPercent: -8,
              ease: 'none',
              scrollTrigger: { trigger: card, containerAnimation: tl, start: 'left right', end: 'right left', scrub: true },
            },
          );
          gsap.from(card.querySelector('.work-card__meta'), {
            y: 40,
            opacity: 0,
            ease: 'power2.out',
            scrollTrigger: { trigger: card, containerAnimation: tl, start: 'left 95%', end: 'left 60%', scrub: true },
          });
        });
      });

      mm.add(`(max-width: 899px) and ${MOTION_OK}`, () => {
        gsap.utils.toArray('.work-card').forEach((card) => {
          gsap.from(card, {
            y: 70,
            opacity: 0,
            ease: 'power2.out',
            scrollTrigger: { trigger: card, start: 'top 98%', end: 'top 62%', scrub: 0.6 },
          });
        });
      });

      return () => mm.revert();
    },
    { scope: root, dependencies: [list.length] },
  );

  return (
    <section id="travaux" className="work" ref={root}>
      <div className="work__pin">
        <div className="container work__head">
          <SectionHead index="02" label={t.work.label} />
          <p className="work__intro">{t.work.intro}</p>
          <div className="work__progress" aria-hidden="true">
            <span className="work__count">
              <span className="work__count-current">01</span> / {String(list.length).padStart(2, '0')}
            </span>
            <span className="work__bar">
              <span className="work__bar-fill" />
            </span>
          </div>
        </div>

        <ul className="work__track">
          {list.map((p, i) => (
            <li key={p.slug} className="work-card">
              <Link to={`/projets/${p.slug}`} className="work-card__link">
                <ProjectCover project={p} eager={i < 2} />
                <div className="work-card__meta">
                  <span className="work-card__num">{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <h3 className="work-card__title">{p.title}</h3>
                    <p className="work-card__kind">
                      {l(p.kind)}
                      {p.year && ` · ${p.year}`}
                    </p>
                  </div>
                  <span className="work-card__arrow" aria-hidden="true">
                    <ArrowUpRight size={20} strokeWidth={1.5} />
                  </span>
                </div>
              </Link>
            </li>
          ))}
          <li className="work-end">
            <a
              href="#projets"
              onClick={(e) => {
                e.preventDefault();
                scrollToTarget('#projets');
              }}
            >
              <span>{t.index.label}</span>
              <span className="work-end__count">({projects.length})</span>
              <ArrowDown size={28} strokeWidth={1.25} />
            </a>
          </li>
        </ul>
      </div>
    </section>
  );
}
