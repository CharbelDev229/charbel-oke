import { useEffect, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { useLanguage } from '../i18n/language';
import { useContent } from '../content/content';
import { gsap, useGSAP, MOTION_OK } from '../motion/gsap';
import { scrollToTarget } from '../motion/scroll';

function formatTime(timeZone) {
  const options = { hour: '2-digit', minute: '2-digit' };
  try {
    return new Intl.DateTimeFormat('fr-FR', { ...options, timeZone }).format(new Date());
  } catch {
    return new Intl.DateTimeFormat('fr-FR', { ...options, timeZone: 'Africa/Lagos' }).format(new Date());
  }
}

function useLocalTime(timeZone) {
  const [time, setTime] = useState(() => formatTime(timeZone));
  useEffect(() => {
    const id = window.setInterval(() => setTime(formatTime(timeZone)), 30_000);
    return () => window.clearInterval(id);
  }, [timeZone]);
  return time;
}

export default function Footer() {
  const { t } = useLanguage();
  const { content } = useContent();
  const { profile } = content;
  const root = useRef(null);
  const time = useLocalTime(profile.timezone || 'Africa/Porto-Novo');

  // Le grand nom monte lettre par lettre au rythme du défilement.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          '.footer__giant span',
          { yPercent: 105 },
          {
            yPercent: 0,
            ease: 'none',
            stagger: 0.04,
            scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom bottom', scrub: 0.6 },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const letters = profile.name.split('');
  const lastSpace = profile.name.lastIndexOf(' ');

  return (
    <footer className="site-footer" ref={root}>
      <div className="container">
        <div className="footer__row">
          <div className="footer__col">
            <a className="footer__email" href={`mailto:${profile.email}`}>
              {profile.email}
            </a>
            <p className="footer__muted">
              {t.footer.local} — {profile.location} · {time}
            </p>
          </div>
          <ul className="footer__links">
            <li>
              <a href={profile.socials.github} target="_blank" rel="noreferrer">
                GitHub
              </a>
            </li>
            <li>
              <a href={profile.socials.linkedin} target="_blank" rel="noreferrer">
                LinkedIn
              </a>
            </li>
            <li>
              <a href={profile.whatsapp} target="_blank" rel="noreferrer">
                WhatsApp
              </a>
            </li>
            <li>
              <a href={profile.cv_url} download>
                {t.nav.cv}
              </a>
            </li>
          </ul>
        </div>

        <p className="footer__giant" aria-label={profile.name}>
          {letters.map((ch, i) => (
            <span key={i} aria-hidden="true" className={lastSpace > 0 && i > lastSpace ? 'is-italic' : undefined}>
              {ch === ' ' ? ' ' : ch}
            </span>
          ))}
        </p>

        <div className="footer__bottom">
          <span>
            © {new Date().getFullYear()} {profile.name}
          </span>
          <span className="footer__muted">{t.footer.built}</span>
          <button type="button" className="footer__top" onClick={() => scrollToTarget(0)}>
            {t.footer.top} <ArrowUp size={14} />
          </button>
        </div>
      </div>
    </footer>
  );
}
