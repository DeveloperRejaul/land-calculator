import i18n from 'i18next';
import type {LanguageDetectorAsyncModule} from 'i18next';
import {initReactI18next} from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {STRINGS} from '@src/core/i18n/strings';
import type {Lang} from '@src/core/types';

export const LANGUAGES: {code: Lang; name: string}[] = [
  {code: 'en', name: 'English'},
  {code: 'bn', name: 'বাংলা'},
  {code: 'hi', name: 'हिन्दी'},
];
const CODES: Lang[] = LANGUAGES.map(l => l.code);
const STORAGE_KEY = 'user-language';

/** Bangla is the default; the user can switch to English or Hindi in Settings. */
export const DEFAULT_LANGUAGE: Lang = 'bn';

const languageDetector: LanguageDetectorAsyncModule = {
  type: 'languageDetector',
  async: true,
  init: () => {},
  detect: (callback: (lng: string) => void) => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then(saved =>
        callback(
          saved && (CODES as string[]).includes(saved) ? saved : DEFAULT_LANGUAGE,
        ),
      )
      .catch(() => callback(DEFAULT_LANGUAGE));
  },
  cacheUserLanguage: (code: string) => {
    AsyncStorage.setItem(STORAGE_KEY, code).catch(() => {});
  },
};

i18n
  .use(languageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: {translation: STRINGS.en},
      bn: {translation: STRINGS.bn},
      hi: {translation: STRINGS.hi},
    },
    fallbackLng: 'en', // untranslated keys (e.g. some Hindi strings) show English
    supportedLngs: CODES,
    react: {useSuspense: false},
    interpolation: {escapeValue: false},
  });

export default i18n;
