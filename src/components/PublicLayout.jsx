import { useLayoutEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import SmoothScroll from '../motion/SmoothScroll';
import { ScrollTrigger } from '../motion/gsap';
import { scrollToTarget } from '../motion/scroll';
import Header from './Header';
import Footer from './Footer';
import ScrollProgress from './ScrollProgress';

export default function PublicLayout() {
  const { pathname, hash } = useLocation();

  // À chaque changement de page : haut de page, ou ancre demandée (/#contact).
  useLayoutEffect(() => {
    if (hash) {
      const id = window.setTimeout(() => {
        ScrollTrigger.refresh();
        scrollToTarget(hash, { immediate: true });
      }, 60);
      return () => window.clearTimeout(id);
    }
    scrollToTarget(0, { immediate: true });
    return undefined;
  }, [pathname, hash]);

  return (
    <>
      <SmoothScroll />
      <ScrollProgress />
      <Header />
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
