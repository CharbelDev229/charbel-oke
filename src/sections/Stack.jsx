import { useRef } from 'react';
import { useLanguage } from '../i18n/language';
import { useContent } from '../content/content';
import { gsap, useGSAP, MOTION_OK } from '../motion/gsap';
import SectionHead from '../components/SectionHead';

/** Deux bandeaux d'outils qui glissent en sens inverse au rythme du défilement. */
export default function Stack() {
  const { t, l } = useLanguage();
  const { content } = useContent();
  const groups = content.skills || [];
  const root = useRef(null);

  const all = groups.flatMap((g) => g.items);
  const half = Math.ceil(all.length / 2);
  const rows = [all.slice(0, half), all.slice(half)];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const st = { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: 0.8 };
        gsap.fromTo('.marquee--a .marquee__inner', { xPercent: 0 }, { xPercent: -28, ease: 'none', scrollTrigger: st });
        gsap.fromTo('.marquee--b .marquee__inner', { xPercent: -28 }, { xPercent: 0, ease: 'none', scrollTrigger: st });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [all.length] },
  );

  return (
    <section className="stack section" ref={root}>
      <div className="container">
        <SectionHead index="06" label={t.stack.label} />
      </div>

      <div className="marquees" aria-hidden="true">
        {rows.map((row, r) => (
          <div className={`marquee marquee--${r ? 'b' : 'a'}`} key={r}>
            <div className="marquee__inner">
              {[...row, ...row].map((item, i) => (
                <span key={i} className="marquee__item">
                  {item}
                  <span className="marquee__sep">✦</span>
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="container">
        <dl className="skills">
          {groups.map((g, i) => (
            <div className="skills__group" key={i}>
              <dt className="eyebrow">{l(g.group)}</dt>
              <dd>
                <ul>
                  {g.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
