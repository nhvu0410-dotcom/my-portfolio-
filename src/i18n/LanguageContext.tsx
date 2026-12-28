import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  translations,
  type Language,
  type TranslationContent,
} from "./translations";

const STORAGE_KEY = "portfolio-language";
const SUPPORTED: Language[] = ["en", "vi", "zh"];

function detectLanguage(): Language {
  try {
    const saved = localStorage.getItem(STORAGE_KEY) as Language | null;
    if (saved && SUPPORTED.includes(saved)) return saved;
  } catch {
    // Ignore storage access errors in private browsing.
  }
  const browserLanguages = navigator.languages || [navigator.language];
  const matched = browserLanguages
    .map((tag) => tag.split("-")[0].toLowerCase())
    .find((tag): tag is Language => SUPPORTED.includes(tag as Language));
  return matched ?? "en";
}

interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: TranslationContent;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(detectLanguage);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Ignore storage access errors.
    }
  };

  useEffect(() => {
    const t = translations[language];
    document.documentElement.lang = language === "zh" ? "zh-Hans" : language;
    document.title = t.meta.title;
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute("content", t.meta.description);
  }, [language]);

  const value = useMemo(
    () => ({
      language,
      setLanguage,
      t: translations[language],
    }),
    [language]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
}
