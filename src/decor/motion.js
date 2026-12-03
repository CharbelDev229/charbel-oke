import { gsap, ScrollTrigger } from '../motion/gsap';
import { BLOBS } from './shapes';

export const blobShape = (i) => BLOBS[((i % BLOBS.length) + BLOBS.length) % BLOBS.length];

/**
 * Morphing ambiant : la forme passe d'un tracé à l'autre en boucle,
 * uniquement quand `trigger` est à l'écran.
 */
export function blobLoop(path, start, { trigger, duration = 4.5 } = {}) {
  const tl = gsap.timeline({ repeat: -1, defaults: { ease: 'sine.inOut', duration } });
  for (let k = 1; k <= BLOBS.length; k++) tl.to(path, { morphSVG: blobShape(start + k) });
  if (trigger) {
    ScrollTrigger.create({
      trigger,
      start: 'top bottom',
      end: 'bottom top',
      onToggle: (self) => (self.isActive ? tl.play() : tl.pause()),
    });
  }
  return tl;
}

/**
 * Révèle une composition linéaire trait par trait (de l'extérieur vers l'intérieur),
 * puis ses points. À placer dans une timeline « scrub ».
 */
export function drawOrnament(svg, { from = 0.55, rotate = 0 } = {}) {
  const lines = svg.querySelectorAll('.ornament__line');
  const dots = svg.querySelectorAll('.ornament__dot');
  const tl = gsap.timeline({ defaults: { ease: 'none' } });
  if (rotate) tl.fromTo(svg, { rotate }, { rotate: 0, duration: 1.6 }, 0);
  tl.fromTo(
    lines,
    { opacity: 0, scale: from, transformOrigin: '50% 50%' },
    { opacity: 1, scale: 1, duration: 0.6, stagger: 0.12 },
    0,
  );
  if (dots.length) {
    tl.fromTo(
      dots,
      { scale: 0, transformOrigin: '50% 50%' },
      { scale: 1, duration: 0.3, stagger: 0.1, ease: 'back.out(2.4)' },
      '>-0.25',
    );
  }
  return tl;
}
