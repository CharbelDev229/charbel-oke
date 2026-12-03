import { useRef } from 'react';
import { useLanguage } from '../i18n/language';
import { useContent } from '../content/content';
import { gsap, useGSAP, MOTION_OK } from '../motion/gsap';
import SectionHead from '../components/SectionHead';
import Ornament from '../decor/Ornament';
import { drawOrnament } from '../decor/motion';

/** Manifeste dont les mots s'allument au fil du défilement, puis chiffres clés. */
export default function About() {
  const { t, l, lang } = useLanguage();
  const { content, projects } = useContent();
  const { about, experience } = content;
  const root = useRef(null);

  const words = l(about.manifesto).split(/\s+/).filter(Boolean);
  const facts = [
    [experience.filter((e) => e.kind === 'work').length, t.about.facts.internships],
    [experience.filter((e) => e.kind === 'event').length, t.about.facts.hackathons],
    [projects.length, t.about.facts.projects],
    [about.languages.length, t.about.facts.languages],
  ];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          '.manifesto__word',
          { opacity: 0.14 },
          {
            opacity: 1,
            ease: 'none',
            stagger: 0.08,
            scrollTrigger: { trigger: '.manifesto', start: 'top 78%', end: 'bottom 42%', scrub: true },
          },
        );

        // L'arche se trace en même temps que le manifeste, puis remonte doucement.
        const arch = root.current.querySelector('.about__arch');
        gsap
          .timeline({ scrollTrigger: { trigger: '.manifesto', start: 'top 80%', end: 'bottom 45%', scrub: 0.8 } })
          .add(drawOrnament(arch, { from: 0.7 }));
        gsap.fromTo(
          arch,
          { yPercent: 18 },
          {
            yPercent: -22,
            ease: 'none',
            scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true },
          },
        );

        // Les compteurs avancent avec le défilement.
        gsap.utils.toArray('.fact__num').forEach((el) => {
          const target = Number(el.dataset.value);
          const counter = { v: 0 };
          el.textContent = '00';
          gsap.to(counter, {
            v: target,
            ease: 'none',
            scrollTrigger: { trigger: el, start: 'top 92%', end: 'top 60%', scrub: 0.5 },
            onUpdate: () => {
              el.textContent = String(Math.round(counter.v)).padStart(2, '0');
            },
          });
        });

        gsap.from('.fact', {
          y: 50,
          opacity: 0,
          stagger: 0.08,
          ease: 'power2.out',
          scrollTrigger: { trigger: '.facts', start: 'top 95%', end: 'top 65%', scrub: 0.6 },
        });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [lang, words.length, projects.length] },
  );

  return (
    <section id="a-propos" className="about section" ref={root}>
      <div className="container">
        <SectionHead index="01" label={t.about.label} />
        <Ornament name="arch" className="about__arch" />

        <p className="manifesto">
          {words.map((w, i) => (
            <span key={`${lang}-${i}`} className="manifesto__word">
              {w}{' '}
            </span>
          ))}
        </p>

        <dl className="facts">
          {facts.map(([value, label]) => (
            <div className="fact" key={label}>
              <dt className="fact__label">{label}</dt>
              <dd className="fact__num" data-value={value}>
                {String(value).padStart(2, '0')}
              </dd>
            </div>
          ))}
        </dl>

        <div className="about__meta">
          <div>
            <h3 className="eyebrow">{t.about.education}</h3>
            <p>{l(about.education)}</p>
          </div>
          <div>
            <h3 className="eyebrow">{t.about.languages}</h3>
            <p>{about.languages.join(' · ')}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
