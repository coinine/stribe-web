import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type Locale = 'zh-CN' | 'en-US';

const LANG_KEY = 'stribe_lang';

function readInitialLocale(): Locale {
  try {
    const stored = localStorage.getItem(LANG_KEY);
    if (stored === 'zh-CN' || stored === 'en-US') {
      return stored;
    }
  } catch {
    // ignore storage errors
  }
  return 'zh-CN';
}

interface I18nContextValue {
  locale: Locale;
  isZh: boolean;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
  t: <T>(zh: T, en: T) => T;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(readInitialLocale);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title =
      locale === 'zh-CN'
        ? 'Stribe — Rust 内部 App 分发平台 | Android · iOS · HarmonyOS'
        : 'Stribe — Internal App Distribution Platform in Rust | Android · iOS · HarmonyOS';
    try {
      localStorage.setItem(LANG_KEY, locale);
    } catch {
      // ignore storage errors
    }
  }, [locale]);

  const setLocale = (next: Locale) => setLocaleState(next);
  const toggleLocale = () => setLocaleState((prev) => (prev === 'zh-CN' ? 'en-US' : 'zh-CN'));
  const t = <T,>(zh: T, en: T): T => (locale === 'zh-CN' ? zh : en);

  return (
    <I18nContext.Provider value={{ locale, isZh: locale === 'zh-CN', setLocale, toggleLocale, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used within I18nProvider');
  }
  return ctx;
}
