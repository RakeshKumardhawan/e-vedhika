import { useEffect, useState, type ReactNode } from "react";

export type SiteLang = "en" | "te";

export function getSiteLang(): SiteLang {
  if (typeof window === "undefined") return "en";
  try {
    const saved = localStorage.getItem("evedhika_lang");
    if (saved === "te" || saved === "en") return saved;
  } catch {
    // ignore storage access issues
  }
  return "en";
}

export function setSiteLangGlobal(nextLang: SiteLang): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem("evedhika_lang", nextLang);
    document.documentElement.lang = nextLang;
    window.dispatchEvent(new CustomEvent("ev-lang-changed", { detail: nextLang }));
  } catch {
    // ignore
  }
}

/**
 * Reactive hook returning current site language ('en' by default) + boolean helpers.
 * Automatically updates all components when the user toggles ENG / తెలుగు in the header.
 */
export function useSiteLang(): {
  lang: SiteLang;
  isEn: boolean;
  isTe: boolean;
  setLang: (next: SiteLang) => void;
} {
  const [lang, setLangState] = useState<SiteLang>(getSiteLang);

  useEffect(() => {
    const handleEvent = (e: Event) => {
      const custom = (e as CustomEvent<SiteLang>).detail;
      if (custom === "en" || custom === "te") {
        setLangState(custom);
      } else {
        setLangState(getSiteLang());
      }
    };
    const handleStorage = (e: StorageEvent) => {
      if (e.key === "evedhika_lang") {
        setLangState(getSiteLang());
      }
    };
    window.addEventListener("ev-lang-changed", handleEvent);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener("ev-lang-changed", handleEvent);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  return {
    lang,
    isEn: lang === "en",
    isTe: lang === "te",
    setLang: setSiteLangGlobal,
  };
}

/** Concise bilingual helper: returns English by default, Telugu when user switches to 'te'. */
export function tx(isEn: boolean, enText: string, teText: string): string;
export function tx(isEn: boolean, enNode: ReactNode, teNode: ReactNode): ReactNode;
export function tx(isEn: boolean, enContent: ReactNode, teContent: ReactNode): ReactNode {
  return isEn ? enContent : teContent;
}
