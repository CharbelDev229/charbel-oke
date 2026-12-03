import { useLanguage } from '../i18n/language';
import usePageMeta from '../lib/usePageMeta';
import Hero from '../sections/Hero';
import About from '../sections/About';
import Work from '../sections/Work';
import ProjectIndex from '../sections/ProjectIndex';
import Services from '../sections/Services';
import Journey from '../sections/Journey';
import Stack from '../sections/Stack';
import Contact from '../sections/Contact';

export default function Home() {
  const { t } = useLanguage();
  usePageMeta(t.meta.title, t.meta.description);

  return (
    <>
      <Hero />
      <About />
      <Work />
      <ProjectIndex />
      <Services />
      <Journey />
      <Stack />
      <Contact />
    </>
  );
}
