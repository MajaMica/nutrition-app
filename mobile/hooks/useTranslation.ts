import { useLanguage } from "../contexts/LanguageContext";
import i18n from "../locales";

export function useTranslation() {
  const { language } = useLanguage();

  const t = (key: string) =>
    i18n.t(key, { locale: language });

  return { t, language };
}
