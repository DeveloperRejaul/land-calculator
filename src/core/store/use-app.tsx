import React, {useEffect} from 'react';
import {useTranslation} from 'react-i18next';
import {PALETTES} from '@src/core/theme/theme';
import {FREE_SAVE_LIMIT} from '@src/core/config';
import {useAppStore} from '@src/core/store/app-store';
import type {AppState} from '@src/core/store/app-store';
import type {Lang, Palette} from '@src/core/types';

const LANG_CODES: Lang[] = ['en', 'bn', 'hi'];

type AppContextValue = AppState & {
  /** Active colour palette (follows dark mode). */
  c: Palette;
  /** Free users can save up to FREE_SAVE_LIMIT items; Pro is unlimited. */
  canSave: boolean;
};

/**
 * Global app state lives in the Zustic store (src/app/store/appStore.ts).
 * AppProvider only loads the saved settings once; no React context is needed.
 */
export function AppProvider({children}: {children: React.ReactNode}) {
  useEffect(() => {
    useAppStore.getState().hydrate();
  }, []);
  return <>{children}</>;
}

/** Read the global state and actions (same shape as before the Zustic move). */
export const useApp = (): AppContextValue => {
  const state = useAppStore();
  return {
    ...state,
    c: state.dark ? PALETTES.dark : PALETTES.light,
    canSave: state.pro || state.saved.length < FREE_SAVE_LIMIT,
  };
};

/** Translation helper that also exposes the active language code. */
export const useI18n = () => {
  const {t, i18n} = useTranslation();
  const raw = (i18n.resolvedLanguage || i18n.language || 'bn').slice(0, 2);
  const lang: Lang = (LANG_CODES as string[]).includes(raw) ? (raw as Lang) : 'en';
  return {t, lang, i18n};
};
