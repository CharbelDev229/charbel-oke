import { useEffect } from 'react';

/** Met à jour le titre de l'onglet et la meta description de la page courante. */
export default function usePageMeta(title, description) {
  useEffect(() => {
    if (title) document.title = title;
    if (description) document.querySelector('meta[name="description"]')?.setAttribute('content', description);
  }, [title, description]);
}
