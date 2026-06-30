import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Lang, TranslationKey, t as translate } from "../i18n";

interface I18nState {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: TranslationKey) => string;
}

export const useI18n = create<I18nState>()(
  persist(
    (set, get) => ({
      lang: "es",
      setLang: (lang) => set({ lang }),
      t: (key) => translate(get().lang, key),
    }),
    { name: "servisend-lang" }
  )
);
