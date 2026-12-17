import React, { createContext, useContext, useEffect, useState } from 'react';
import { translations } from './translations';
import type { Language } from '../types/models';

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: (typeof translations)['en'] | (typeof translations)['bn'];
  pick: (en?: string | null, bn?: string | null, fallbackEn?: string, fallbackBn?: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>(() => {
    const saved = typeof window !== 'undefined' ? window.localStorage.getItem('kasc_lang') : null;
    return saved === 'bn' ? 'bn' : 'en';
  });

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem('kasc_lang', lang);
    } catch {
      // Ignore storage access errors
    }
  }, [lang]);

  const setLang = (next: Language) => setLangState(next);
  const toggleLang = () => setLangState((prev) => (prev === 'en' ? 'bn' : 'en'));

  const pick = (
    en?: string | null,
    bn?: string | null,
    fallbackEn = '',
    fallbackBn = '',
  ): string => {
    if (lang === 'bn') {
      return (bn && bn.trim()) || (en && en.trim()) || fallbackBn || fallbackEn;
    }
    return (en && en.trim()) || (bn && bn.trim()) || fallbackEn || fallbackBn;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t: translations[lang], pick }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
