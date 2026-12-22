import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { translate, type Key, type Lang } from "@/lib/tpc.i18n";

const STORAGE_KEY = "tpc-lang";

type LanguageValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: Key) => string;
};

const LanguageContext = createContext<LanguageValue>({
  lang: "en",
  setLang: () => {},
  t: (key) => translate(key, "en"),
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("en");

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "en" || saved === "ne") setLang(saved);
  }, []);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, lang);
    document.documentElement.lang = lang === "ne" ? "ne" : "en";
    document.documentElement.setAttribute("data-lang", lang);
  }, [lang]);

  const t = useCallback((key: Key) => translate(key, lang), [lang]);

  const value = useMemo<LanguageValue>(
    () => ({ lang, setLang, t }),
    [lang, t],
  );

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
