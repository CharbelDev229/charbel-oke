import { useRef } from 'react';
import { useLanguage } from '../i18n/language';
import { useContent } from '../content/content';
import { gsap, ScrollTrigger, useGSAP, MOTION_OK } from '../motion/gsap';
import SectionHead from '../components/SectionHead';

/** Frise : la ligne se dessine au défilement et allume chaque étape au passage. */
export default function Journey() {
  const { t, l } = useLanguage();
  const { content } = useContent();
  const items = content.experience || [];
  const root = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          '.journey__fill',
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: { trigger: '.journey__wrap', start: 'top 60%', end: 'bottom 60%', scrub: 0.4 },
          },
        );
        gsap.utils.toArray('.step').forEach((step) => {
          ScrollTrigger.create({ trigger: step, start: 'top 60%', end: 'max', toggleClass: 'is-active' });
          gsap.from(step.querySelector('.step__body'), {
            y: 36,
            opacity: 0,
            ease: 'power2.out',
            scrollTrigger: { trigger: step, start: 'top 92%', end: 'top 62%', scrub: 0.5 },
          });
        });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [items.length] },
  );

  return (
    <section id="parcours" className="journey section" ref={root}>
      <div className="container">
        <SectionHead index="05" label={t.journey.label} />
        <div className="journey__wrap">
        <span className="journey__rail" aria-hidden="true">
          <span className="journey__fill" />
        </span>
        <ol className="journey__list">
          {items.map((item, i) => (
            <li className="step" key={i}>
              <span className="step__dot" aria-hidden="true" />
              <span className="step__period">{item.period}</span>
              <div className="step__body">
                <span className={`step__kind step__kind--${item.kind}`}>{t.journey.kinds[item.kind] || item.kind}</span>
                <h3 className="step__title">{l(item.title)}</h3>
                <p className="step__org">
                  {item.org}
                  {l(item.place) && <span> — {l(item.place)}</span>}
                </p>
                {l(item.text) && <p className="step__text">{l(item.text)}</p>}
              </div>
            </li>
          ))}
        </ol>
        </div>
      </div>
    </section>
  );
}
