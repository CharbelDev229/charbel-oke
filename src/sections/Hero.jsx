import { useRef } from 'react';
import { ArrowDown } from 'lucide-react';
import { useLanguage } from '../i18n/language';
import { useContent } from '../content/content';
import { gsap, useGSAP, MOTION_OK } from '../motion/gsap';
import { scrollToTarget } from '../motion/scroll';
import Blob from '../decor/Blob';
import Topo from '../decor/Topo';
import { blobLoop } from '../decor/motion';
import { DEFAULT_PHOTO, DEFAULT_PHOTO_SRCSET, PHOTO_SIZES } from '../data/seed';

/**
 * Hero épinglé : en défilant, le nom s'écarte et le portrait s'ouvre
 * depuis la pastille jusqu'à remplir l'écran (animation « scrub »).
 */
export default function Hero() {
  const { t, l } = useLanguage();
  const { content } = useContent();
  const { profile, hero } = content;
  const root = useRef(null);

  const words = profile.name.trim().split(/\s+/);
  const first = words.slice(0, -1).join(' ') || words[0];
  const last = words.length > 1 ? words[words.length - 1] : '';

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION_OK, () => {
        const section = root.current;
        const slot = section.querySelector('.hero__slot');
        const photo = section.querySelector('.hero__photo');

        // Entrée au chargement
        const intro = gsap.timeline({ defaults: { ease: 'expo.out' } });
        intro
          .from('.hero__word-inner', { yPercent: 115, duration: 1.4, stagger: 0.1 }, 0.1)
          .from('.hero__photo-reveal', { scale: 0, duration: 1.3 }, 0.35)
          .from('.hero__fade', { autoAlpha: 0, y: 18, duration: 1.1, stagger: 0.07 }, 0.55)
          .from('.hero__topo', { autoAlpha: 0, scale: 1.08, duration: 2.2, ease: 'power2.out' }, 0)
          .from('.hero__blob', { scale: 0.3, rotate: -40, autoAlpha: 0, duration: 1.8, stagger: 0.15 }, 0.25);

        // Les formes respirent en continu tant que le hero est visible.
        blobLoop('.hero__blob--a .blob__path', 0, { trigger: section, duration: 5 });
        blobLoop('.hero__blob--b .blob__path', 3, { trigger: section, duration: 4 });

        // Position de la pastille relativement à la section (stable pendant l'épinglage).
        const box = () => {
          const s = section.getBoundingClientRect();
          const p = slot.getBoundingClientRect();
          return { x: p.left - s.left, y: p.top - s.top, w: p.width, h: p.height, W: s.width, H: s.height };
        };
        const mx = () => Math.max(14, window.innerWidth * 0.025);
        const my = () => Math.max(14, window.innerHeight * 0.035);

        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: '+=115%',
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
          },
        });

        tl.fromTo(
          photo,
          { left: 0, top: 0, width: () => box().w, height: () => box().h, borderRadius: () => box().h / 2 },
          {
            left: () => -box().x + mx(),
            top: () => -box().y + my(),
            width: () => box().W - mx() * 2,
            height: () => box().H - my() * 2,
            borderRadius: 22,
            ease: 'power2.inOut',
          },
          0,
        )
          .fromTo('.hero__photo img', { scale: 1.3 }, { scale: 1, ease: 'power1.out' }, 0)
          .to('.hero__word--first', { xPercent: -45, autoAlpha: 0, ease: 'power2.in' }, 0)
          .to('.hero__word--last', { xPercent: 45, autoAlpha: 0, ease: 'power2.in' }, 0)
          .to('.hero__top, .hero__bottom', { autoAlpha: 0, y: -40, duration: 0.35 }, 0)
          .fromTo('.hero__shade', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35 }, 0.6)
          .fromTo('.hero__caption', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.3 }, 0.68)
          // Décor : les courbes de niveau zooment, les formes s'échappent vers les bords.
          .to('.hero__topo .topo__lines', { scale: 1.3, rotate: 8, ease: 'power1.inOut' }, 0)
          .to('.hero__blob--a', { xPercent: 28, yPercent: -24, rotate: 50, scale: 1.25 }, 0)
          .to('.hero__blob--b', { xPercent: -45, yPercent: 35, rotate: -60, scale: 0.8 }, 0)
          .to({}, { duration: 0.15 });
      });

      return () => mm.revert();
    },
    { scope: root, dependencies: [profile.name] },
  );

  return (
    <section className="hero" ref={root}>
      <div className="hero__decor" aria-hidden="true">
        <Topo className="hero__topo" />
        <Blob className="hero__blob hero__blob--a" shape={0} />
        <Blob className="hero__blob hero__blob--b" shape={3} />
      </div>

      <div className="hero__top container">
        <p className="hero__fade hero__role">{l(profile.role)}</p>
        <p className="hero__fade hero__status">
          <span className={`status-dot${profile.available ? '' : ' is-off'}`} aria-hidden="true" />
          {profile.available ? t.hero.available : t.hero.unavailable}
        </p>
      </div>

      <h1 className="hero__name">
        <span className="sr-only">
          {profile.name} — {l(profile.role)}
        </span>
        <span className="hero__name-visual" aria-hidden="true">
          <span className="hero__word hero__word--first">
            <span className="hero__word-inner">{first}</span>
          </span>
          <span className="hero__slot">
            <span className="hero__photo">
              <span className="hero__photo-reveal">
                <img
                  src={profile.photo}
                  srcSet={profile.photo === DEFAULT_PHOTO ? DEFAULT_PHOTO_SRCSET : undefined}
                  sizes={profile.photo === DEFAULT_PHOTO ? PHOTO_SIZES : undefined}
                  alt=""
                  fetchpriority="high"
                  decoding="async"
                />
                <span className="hero__shade" />
              </span>
              <span className="hero__caption">
                <span className="hero__caption-name">{profile.full_name || profile.name}</span>
                {l(hero.caption)}
              </span>
            </span>
          </span>
          {last && (
            <span className="hero__word hero__word--last">
              <span className="hero__word-inner">{last}</span>
            </span>
          )}
        </span>
      </h1>

      <div className="hero__bottom container">
        <p className="hero__fade hero__tagline">{l(hero.tagline)}</p>
        <div className="hero__fade hero__ctas">
          <a
            className="btn"
            href="#travaux"
            onClick={(e) => {
              e.preventDefault();
              scrollToTarget('#travaux');
            }}
          >
            {t.hero.cta}
            <ArrowDown size={16} />
          </a>
          <a className="btn btn--ghost" href={profile.cv_url} download>
            {t.hero.cv}
          </a>
        </div>
      </div>
    </section>
  );
}
