import { useRef } from 'react';
import { useLanguage } from '../i18n/language';
import { useContent } from '../content/content';
import { gsap, useGSAP, MOTION_OK } from '../motion/gsap';
import SectionHead from '../components/SectionHead';

// Illustrations par défaut si le contenu en base n'en précise pas (anciens enregistrements).
const DEFAULT_ILLUSTRATIONS = ['web', 'mobile', 'uiux', 'iot'].map((n) => `/illustrations/${n}.svg`);
const illustrationOf = (service, i) => (service.image === undefined ? DEFAULT_ILLUSTRATIONS[i] : service.image);

/** Cartes empilées : chaque carte se fige puis recule quand la suivante la recouvre. */
export default function Services() {
  const { t, l } = useLanguage();
  const { content } = useContent();
  const services = content.services || [];
  const root = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const cards = gsap.utils.toArray('.service-card');
        cards.forEach((card, i) => {
          // L'illustration monte et se pose pendant que la carte arrive.
          const illu = card.querySelector('.service-card__illu');
          if (illu) {
            gsap.fromTo(
              illu,
              { yPercent: 18, scale: 0.9, rotate: i % 2 ? 3 : -3, opacity: 0 },
              {
                yPercent: 0,
                scale: 1,
                rotate: 0,
                opacity: 1,
                ease: 'power2.out',
                scrollTrigger: { trigger: card, start: 'top 92%', end: 'top 35%', scrub: 0.8 },
              },
            );
          }

          const next = cards[i + 1];
          if (!next) return;
          const top = parseFloat(getComputedStyle(next).top) || 0;
          gsap.to(card, {
            scale: 0.9,
            ease: 'none',
            scrollTrigger: { trigger: next, start: 'top bottom', end: `top ${top}px`, scrub: true },
          });
          // Pendant que la carte recule, son illustration remonte légèrement (sur l'enveloppe,
          // pour ne pas croiser l'animation d'entrée qui agit sur l'image elle-même).
          if (illu) {
            gsap.to(illu.parentElement, {
              yPercent: -10,
              ease: 'none',
              scrollTrigger: { trigger: next, start: 'top bottom', end: `top ${top}px`, scrub: true },
            });
          }
          gsap.to(card.querySelector('.service-card__veil'), {
            opacity: 0.6,
            ease: 'none',
            scrollTrigger: { trigger: next, start: 'top bottom', end: `top ${top}px`, scrub: true },
          });
        });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [services.length] },
  );

  return (
    <section className="services section" ref={root}>
      <div className="container">
        <SectionHead index="04" label={t.services.label} />
        <ol className="services__stack">
          {services.map((s, i) => (
            <li className="service-card" key={i} style={{ '--i': i }}>
              <span className="service-card__num">{String(i + 1).padStart(2, '0')}</span>
              <div className="service-card__body">
                <h3 className="service-card__title">{l(s.title)}</h3>
                <p className="service-card__text">{l(s.text)}</p>
                <ul className="service-card__tools">
                  {(s.tools || []).map((tool) => (
                    <li key={tool}>{tool}</li>
                  ))}
                </ul>
              </div>
              {illustrationOf(s, i) && (
                <div className="service-card__media">
                  <img className="service-card__illu" src={illustrationOf(s, i)} alt="" loading="lazy" decoding="async" />
                </div>
              )}
              <span className="service-card__veil" aria-hidden="true" />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
