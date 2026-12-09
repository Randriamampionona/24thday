"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { copy, DEFAULT_LOCALE, LOCALES, type Copy, type Locale } from "@/content/birthday";

const KEY = "miora24.locale";

type Ctx = { locale: Locale; t: Copy; setLocale: (l: Locale) => void };
const LocaleContext = createContext<Ctx>({ locale: DEFAULT_LOCALE, t: copy[DEFAULT_LOCALE], setLocale: () => {} });

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);

  // Restore the last choice (or ?lang=en / ?lang=fr) after hydration.
  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("lang");
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(KEY);
    } catch {
      /* storage can be blocked */
    }
    const pick = [fromUrl, saved].find((v): v is Locale => v === "fr" || v === "en");
    if (pick) setLocaleState(pick);
  }, []);

  useEffect(() => {
    document.documentElement.lang = LOCALES.find((l) => l.id === locale)?.tag ?? "fr-FR";
  }, [locale]);

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l);
    try {
      localStorage.setItem(KEY, l);
    } catch {
      /* ignore */
    }
  }, []);

  return <LocaleContext.Provider value={{ locale, t: copy[locale], setLocale }}>{children}</LocaleContext.Provider>;
}

export const useLocale = () => useContext(LocaleContext);
export const useT = () => useContext(LocaleContext).t;
