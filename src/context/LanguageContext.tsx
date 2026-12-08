import React, { createContext, useContext, useMemo } from 'react';
import { useApp, Language } from '../state/AppContext';
import en from '../i18n/en';
import hi from '../i18n/hi';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  strings: typeof en;
  t: (key: string, replacements?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { language, setLanguage, strings } = useApp();

  const t = useMemo(() => {
    return (path: string, replacements?: Record<string, string | number>): string => {
      const keys = path.split('.');
      let current: any = language === 'hi' ? hi : en;

      for (const k of keys) {
        if (current && typeof current === 'object' && k in current) {
          current = current[k];
        } else {
          // Fallback to English
          let fallback: any = en;
          for (const fbKey of keys) {
            if (fallback && typeof fallback === 'object' && fbKey in fallback) {
              fallback = fallback[fbKey];
            } else {
              return path;
            }
          }
          current = fallback;
          break;
        }
      }

      if (typeof current !== 'string') {
        return path;
      }

      let result = current;
      if (replacements) {
        for (const [key, val] of Object.entries(replacements)) {
          result = result.replace(new RegExp(`\\{${key}\\}`, 'g'), String(val));
        }
      }
      return result;
    };
  }, [language]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, strings, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    // Graceful fallback if used outside LanguageProvider
    return {
      language: 'en',
      setLanguage: () => {},
      strings: en,
      t: (path: string) => path,
    };
  }
  return context;
};

export default LanguageContext;
