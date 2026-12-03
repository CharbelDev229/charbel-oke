import { useRef, useState } from 'react';
import { ArrowUpRight, Send } from 'lucide-react';
import { useLanguage } from '../i18n/language';
import { useContent } from '../content/content';
import { getSupabase, isSupabaseConfigured } from '../lib/supabase';
import { gsap, useGSAP, MOTION_OK } from '../motion/gsap';
import SectionHead from '../components/SectionHead';
import Blob from '../decor/Blob';
import Ornament from '../decor/Ornament';
import Topo from '../decor/Topo';
import { blobShape, drawOrnament } from '../decor/motion';

export default function Contact() {
  const { t } = useLanguage();
  const { content } = useContent();
  const { profile } = content;
  const root = useRef(null);
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          '.contact__marquee-inner',
          { xPercent: 0 },
          {
            xPercent: -33.333,
            ease: 'none',
            scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: 0.8 },
          },
        );
        gsap.from('.contact__col', {
          y: 60,
          opacity: 0,
          stagger: 0.12,
          ease: 'power2.out',
          scrollTrigger: { trigger: '.contact__grid', start: 'top 95%', end: 'top 60%', scrub: 0.6 },
        });

        // Décor : la forme change de contour et tourne, les courbes de niveau glissent.
        const decor = { trigger: root.current, start: 'top bottom', end: 'bottom bottom', scrub: 1 };
        gsap
          .timeline({ defaults: { ease: 'none' }, scrollTrigger: decor })
          .fromTo('.contact__blob', { rotate: -30, scale: 0.75 }, { rotate: 40, scale: 1, duration: 3 }, 0)
          .to('.contact__blob .blob__path', { morphSVG: blobShape(2) }, 0)
          .to('.contact__blob .blob__path', { morphSVG: blobShape(4) }, 1)
          .to('.contact__blob .blob__path', { morphSVG: blobShape(5) }, 2);
        gsap.fromTo(
          '.contact__topo .topo__lines',
          { yPercent: -8, rotate: -4 },
          { yPercent: 8, rotate: 4, ease: 'none', scrollTrigger: { ...decor, end: 'bottom top' } },
        );
        gsap
          .timeline({ scrollTrigger: { trigger: '.contact__bend', start: 'top 98%', end: 'top 55%', scrub: 0.8 } })
          .add(drawOrnament(root.current.querySelector('.contact__bend'), { from: 0.5, rotate: -90 }));
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const onSubmit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    if (data.website) return; // pot de miel anti-robots

    if (!isSupabaseConfigured) {
      const subject = encodeURIComponent(data.subject || 'Contact depuis le portfolio');
      const body = encodeURIComponent(`${data.message}\n\n— ${data.name} (${data.email})`);
      window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
      return;
    }

    setStatus('sending');
    try {
      const sb = await getSupabase();
      const { error } = await sb.from('messages').insert({
        name: data.name.trim(),
        email: data.email.trim(),
        subject: data.subject?.trim() || null,
        body: data.message.trim(),
      });
      if (error) throw error;
      form.reset();
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  };

  const marquee = `${t.contact.marquee} — `;

  return (
    <section id="contact" className="contact section" ref={root}>
      <div className="contact__decor" aria-hidden="true">
        <Topo className="contact__topo" />
        <Blob className="contact__blob" shape={1} />
      </div>

      <div className="contact__marquee" aria-hidden="true">
        <div className="contact__marquee-inner">
          <span>{marquee}</span>
          <span>{marquee}</span>
          <span>{marquee}</span>
        </div>
      </div>

      <div className="container contact__grid">
        <div className="contact__col">
          <SectionHead index="07" label={t.contact.label} />
          <p className="contact__lead">{t.contact.lead}</p>
          <a className="contact__email" href={`mailto:${profile.email}`}>
            {profile.email}
            <ArrowUpRight size={28} strokeWidth={1.25} aria-hidden="true" />
          </a>
          <ul className="contact__socials">
            <li>
              <a href={profile.socials.linkedin} target="_blank" rel="noreferrer">
                LinkedIn <ArrowUpRight size={14} />
              </a>
            </li>
            <li>
              <a href={profile.socials.github} target="_blank" rel="noreferrer">
                GitHub <ArrowUpRight size={14} />
              </a>
            </li>
            <li>
              <a href={profile.whatsapp} target="_blank" rel="noreferrer">
                WhatsApp <ArrowUpRight size={14} />
              </a>
            </li>
            {profile.socials.facebook && (
              <li>
                <a href={profile.socials.facebook} target="_blank" rel="noreferrer">
                  Facebook <ArrowUpRight size={14} />
                </a>
              </li>
            )}
          </ul>
          <Ornament name="bend" className="contact__bend" />
        </div>

        <form className="contact__col contact-form" onSubmit={onSubmit}>
          <div className="field">
            <input id="c-name" name="name" required maxLength={120} placeholder=" " autoComplete="name" />
            <label htmlFor="c-name">{t.contact.form.name}</label>
          </div>
          <div className="field">
            <input id="c-email" name="email" type="email" required maxLength={200} placeholder=" " autoComplete="email" />
            <label htmlFor="c-email">{t.contact.form.email}</label>
          </div>
          <div className="field">
            <input id="c-subject" name="subject" maxLength={200} placeholder=" " />
            <label htmlFor="c-subject">{t.contact.form.subject}</label>
          </div>
          <div className="field">
            <textarea id="c-message" name="message" required maxLength={5000} rows={5} placeholder=" " />
            <label htmlFor="c-message">{t.contact.form.message}</label>
          </div>
          <div className="hp" aria-hidden="true">
            <label htmlFor="c-website">Website</label>
            <input id="c-website" name="website" tabIndex={-1} autoComplete="off" />
          </div>

          <button className="btn btn--block" type="submit" disabled={status === 'sending'}>
            {status === 'sending' ? t.contact.form.sending : t.contact.form.send}
            <Send size={16} />
          </button>
          <p className={`form-status form-status--${status}`} role="status" aria-live="polite">
            {status === 'sent' && t.contact.form.sent}
            {status === 'error' && t.contact.form.error}
            {status === 'idle' && !isSupabaseConfigured && t.contact.form.mailto}
          </p>
        </form>
      </div>
    </section>
  );
}
