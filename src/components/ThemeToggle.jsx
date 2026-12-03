import { useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useLanguage } from '../i18n/language';

const currentTheme = () => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');

export default function ThemeToggle() {
  const { t } = useLanguage();
  const [theme, setTheme] = useState(currentTheme);

  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next === 'dark' ? '#12110e' : '#f4f1ea');
    try {
      localStorage.setItem('co-theme', next);
    } catch {
      // ignore
    }
    setTheme(next);
  };

  return (
    <button type="button" className="icon-btn" onClick={toggle} aria-label={t.a11y.theme} title={t.a11y.theme}>
      {theme === 'dark' ? <Sun size={17} strokeWidth={1.6} /> : <Moon size={17} strokeWidth={1.6} />}
    </button>
  );
}
