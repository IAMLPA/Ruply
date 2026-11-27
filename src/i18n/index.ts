import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { getLocales } from 'react-native-localize';
import AsyncStorage from '@react-native-async-storage/async-storage';

import ko from './locales/ko.json';
import en from './locales/en.json';
import ja from './locales/ja.json';

export type AppLanguage = 'ko' | 'en' | 'ja';

const LANGUAGE_KEY = '@ruply/language/v1';

const supportedLanguages: AppLanguage[] = ['ko', 'en', 'ja'];

function isAppLanguage(value: string): value is AppLanguage {
  return supportedLanguages.some(language => language === value);
}

function getDeviceLanguage(): AppLanguage {
  const deviceLanguage = getLocales()[0]?.languageCode ?? 'en';

  return isAppLanguage(deviceLanguage) ? deviceLanguage : 'en';
}

i18n.use(initReactI18next).init({
  resources: {
    ko: { translation: ko },
    en: { translation: en },
    ja: { translation: ja },
  },
  lng: getDeviceLanguage(),
  fallbackLng: 'en',
  supportedLngs: supportedLanguages,
  interpolation: {
    escapeValue: false,
  },
  react: {
    useSuspense: false,
  },
});

export async function restoreLanguage(): Promise<void> {
  try {
    const savedLanguage = await AsyncStorage.getItem(LANGUAGE_KEY);

    if (savedLanguage && isAppLanguage(savedLanguage)) {
      await i18n.changeLanguage(savedLanguage);
    }
  } catch (error) {
    console.warn('언어 설정 불러오기 실패:', error);
  }
}

export async function changeAppLanguage(language: AppLanguage): Promise<void> {
  await AsyncStorage.setItem(LANGUAGE_KEY, language);
  await i18n.changeLanguage(language);
}

export default i18n;
