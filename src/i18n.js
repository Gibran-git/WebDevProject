// AI-assisted - see AI-USAGE.md #13.
import { createInstance } from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./locales/en.json";
import fr from "./locales/fr.json";

const LANGUAGE_KEY = "exhibito-language";
const DEFAULT_LANGUAGE = "en";
const resources = {
    en: { translation: en },
    fr: { translation: fr },
};

function readLanguage() {
    try {
        const savedLanguage = localStorage.getItem(LANGUAGE_KEY);
        return Object.hasOwn(resources, savedLanguage) ? savedLanguage : DEFAULT_LANGUAGE;
    } catch {
        return DEFAULT_LANGUAGE;
    }
}

const i18n = createInstance();

i18n.on("languageChanged", (language) => {
    document.documentElement.lang = language;

    try {
        localStorage.setItem(LANGUAGE_KEY, language);
    } catch {
        // The language can still change for the current visit when storage is blocked.
    }
});

void i18n.use(initReactI18next).init({
    resources,
    lng: readLanguage(),
    supportedLngs: Object.keys(resources),
    fallbackLng: DEFAULT_LANGUAGE,
    initAsync: false,
    interpolation: { escapeValue: false },
});

export default i18n;
