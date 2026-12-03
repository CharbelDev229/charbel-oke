import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '../i18n/language';
import { useContent } from '../content/content';
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from '../motion/gsap';
import { getLenis, scrollToTarget } from '../motion/scroll';
import ThemeToggle from './ThemeToggle';

const NAV = [
  ['work', '#travaux'],
  ['about', '#a-propos'],
  ['journey', '#parcours'],
  ['contact', '#contact'],
];

export default function Header() {
  const { t, lang, toggle } = useLanguage();
  const { content } = useContent();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const header = useRef(null);
  const menu = useRef(null);
  const [open, setOpen] = useState(false);

  const go = (event, hash) => {
    event.preventDefault();
    setOpen(false);
    if (pathname === '/') scrollToTarget(hash);
    else navigate(`/${hash}`);
  };

  const goHome = (event) => {
    setOpen(false);
    if (pathname === '/') {
      event.preventDefault();
      scrollToTarget(0);
    }
  };

  // En-tête qui se masque en descendant et réapparaît en remontant.
  useGSAP(
    () => {
      const el = header.current;
      ScrollTrigger.create({
        start: 'top top-=140',
        end: 'max',
        onUpdate: (self) => el.classList.toggle('is-hidden', self.direction === 1),
        onLeaveBack: () => el.classList.remove('is-hidden'),
      });
      ScrollTrigger.create({
        start: 8,
        end: 'max',
        onToggle: (self) => el.classList.toggle('is-scrolled', self.isActive),
      });
    },
    { scope: header, dependencies: [pathname], revertOnUpdate: true },
  );

  // Menu mobile : verrouille le défilement et anime les liens.
  useEffect(() => {
    const lenis = getLenis();
    if (open) {
      lenis?.stop();
      document.body.style.overflow = 'hidden';
      if (!prefersReducedMotion()) {
        gsap.fromTo(
          menu.current.querySelectorAll('.menu__link'),
          { yPercent: 110 },
          { yPercent: 0, duration: 0.9, stagger: 0.06, ease: 'expo.out', delay: 0.15 },
        );
      }
      const onKey = (e) => e.key === 'Escape' && setOpen(false);
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    }
    lenis?.start();
    document.body.style.overflow = '';
    return undefined;
  }, [open]);

  return (
    <>
      <a className="skip-link" href="#main">
        {t.a11y.skip}
      </a>
      <header className={`site-header${open ? ' is-open' : ''}`} ref={header}>
        <div className="site-header__inner">
          <Link to="/" className="brand" onClick={goHome} aria-label={t.a11y.home}>
            <span className="brand__mark" aria-hidden="true">
              CO
            </span>
            <span className="brand__name">{content.profile.name}</span>
          </Link>

          <nav className="nav" aria-label="Navigation principale">
            {NAV.map(([key, hash]) => (
              <a key={key} href={`/${hash}`} onClick={(e) => go(e, hash)} className="nav__link">
                {t.nav[key]}
              </a>
            ))}
          </nav>

          <div className="site-header__actions">
            <button type="button" className="lang-btn" onClick={toggle} aria-label={t.a11y.lang} title={t.a11y.lang}>
              <span className={lang === 'fr' ? 'is-current' : ''}>FR</span>
              <span aria-hidden="true">/</span>
              <span className={lang === 'en' ? 'is-current' : ''}>EN</span>
            </button>
            <ThemeToggle />
            <a className="header-cv" href={content.profile.cv_url} download>
              {t.nav.cv}
            </a>
            <button
              type="button"
              className="menu-btn"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? t.nav.close : t.nav.menu}
              onClick={() => setOpen((o) => !o)}
            >
              <span className="menu-btn__label">{open ? t.nav.close : t.nav.menu}</span>
              <span className="menu-btn__icon" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <div id="mobile-menu" className={`menu${open ? ' is-open' : ''}`} ref={menu} aria-hidden={!open} inert={!open}>
        <nav className="menu__nav">
          {NAV.map(([key, hash], i) => (
            <a key={key} href={`/${hash}`} onClick={(e) => go(e, hash)} className="menu__item">
              <span className="menu__index">0{i + 1}</span>
              <span className="menu__mask">
                <span className="menu__link">{t.nav[key]}</span>
              </span>
            </a>
          ))}
        </nav>
        <div className="menu__foot">
          <a href={`mailto:${content.profile.email}`}>{content.profile.email}</a>
          <a href={content.profile.cv_url} download>
            {t.hero.cv}
          </a>
        </div>
      </div>
    </>
  );
}
