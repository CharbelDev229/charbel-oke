import { useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { gsap, useGSAP } from '../motion/gsap';

/** Fine barre de progression liée au défilement (scrub). */
export default function ScrollProgress() {
  const bar = useRef(null);
  const { pathname } = useLocation();

  useGSAP(
    () => {
      gsap.fromTo(
        bar.current,
        { scaleX: 0 },
        { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } },
      );
    },
    { dependencies: [pathname], revertOnUpdate: true },
  );

  return <div className="scroll-progress" ref={bar} aria-hidden="true" />;
}
