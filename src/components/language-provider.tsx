"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  DEFAULT_LOCALE,
  LOCALES,
  LOCALE_STORAGE_KEY,
  messages,
  type Dict,
  type Locale,
} from "@/lib/i18n";

interface LanguageContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  toggle: () => void;
  /** Resolved dictionary for the active locale. */
  t: Dict;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);
  const firstRun = useRef(true);

  // Hydrate from localStorage (or the browser language on first visit).
  // Runs once after mount — it must be an effect (not lazy initial state) so the
  // server and first client render agree; the update here is intentional.
  useEffect(() => {
    let next: Locale | null = null;
    try {
      const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (stored && (LOCALES as string[]).includes(stored)) {
        next = stored as Locale;
      }
    } catch {
      /* localStorage may be unavailable */
    }
    if (!next) {
      const browser = navigator.language?.toLowerCase() ?? "";
      next = browser && !browser.startsWith("pt") ? "en" : "pt";
    }
    if (next !== DEFAULT_LOCALE) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time client hydration
      setLocaleState(next);
    }
  }, []);

  // Keep <html lang> in sync for a11y / SEO.
  useEffect(() => {
    document.documentElement.lang = locale === "pt" ? "pt-BR" : "en";
  }, [locale]);

  // Gentle cross-fade of the page content whenever the language changes.
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    const root = document.documentElement;
    root.style.setProperty("--lang-fade", "0.55");
    const id = window.setTimeout(() => root.style.setProperty("--lang-fade", "1"), 180);
    return () => window.clearTimeout(id);
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      /* ignore */
    }
  }, []);

  const toggle = useCallback(() => {
    setLocaleState((current) => {
      const next: Locale = current === "pt" ? "en" : "pt";
      try {
        window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  const value = useMemo<LanguageContextValue>(
    () => ({ locale, setLocale, toggle, t: messages[locale] }),
    [locale, setLocale, toggle]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useI18n(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useI18n must be used within <LanguageProvider>");
  return ctx;
}
