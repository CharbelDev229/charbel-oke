import { useCallback, useEffect, useMemo, useState } from 'react';
import { LanguageContext, initialLanguage, pick } from './language';
import { strings } from './strings';

export default function LanguageProvider({ children }) {
  const [lang, setLang] = useState(initialLanguage);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem('co-lang', lang);
    } catch {
      // ignore
    }
  }, [lang]);

  const toggle = useCallback(() => setLang((l) => (l === 'fr' ? 'en' : 'fr')), []);
  const l = useCallback((value) => pick(value, lang), [lang]);

  const value = useMemo(() => ({ lang, setLang, toggle, t: strings[lang], l }), [lang, toggle, l]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
