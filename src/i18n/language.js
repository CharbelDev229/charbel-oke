import { createContext, useContext } from 'react';

export const LanguageContext = createContext(null);

export const useLanguage = () => useContext(LanguageContext);

/** Renvoie la valeur dans la langue demandée pour un champ bilingue { fr, en }. */
export function pick(value, lang) {
  if (value == null) return '';
  if (typeof value === 'string' || Array.isArray(value)) return value;
  return value[lang] ?? value.fr ?? value.en ?? '';
}

export function initialLanguage() {
  try {
    const saved = localStorage.getItem('co-lang');
    if (saved === 'fr' || saved === 'en') return saved;
  } catch {
    // stockage indisponible : on garde la détection navigateur
  }
  return navigator.language?.toLowerCase().startsWith('en') ? 'en' : 'fr';
}
