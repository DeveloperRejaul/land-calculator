import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {useTranslation} from 'react-i18next';
import {PALETTES} from './theme/theme';
import {loadJSON, saveJSON} from './lib/storage';
import {FREE_SAVE_LIMIT} from './config';
import type {Lang, Palette, SavedItem} from './types';

type AppContextValue = {
  ready: boolean;
  dark: boolean;
  c: Palette;
  toggleDark: () => void;
  pro: boolean;
  setPro: (value: boolean) => void;
  saved: SavedItem[];
  canSave: boolean;
  addSaved: (item: Omit<SavedItem, 'id' | 'createdAt'>) => SavedItem;
  updateSaved: (id: string, patch: Partial<Pick<SavedItem, 'name'>>) => void;
  removeSaved: (id: string) => void;
};

const AppContext = createContext<AppContextValue | null>(null);

const KEYS = {dark: 'app-dark', pro: 'app-pro', saved: 'app-saved'};
const LANG_CODES: Lang[] = ['en', 'bn', 'hi'];

export function AppProvider({children}: {children: React.ReactNode}) {
  const [ready, setReady] = useState(false);
  const [dark, setDark] = useState(true);
  const [pro, setProState] = useState(false);
  const [saved, setSaved] = useState<SavedItem[]>([]);

  useEffect(() => {
    let alive = true;
    (async () => {
      const [d, p, s] = await Promise.all([
        loadJSON(KEYS.dark, true),
        loadJSON(KEYS.pro, false),
        loadJSON<SavedItem[]>(KEYS.saved, []),
      ]);
      if (alive) {
        setDark(!!d);
        setProState(!!p);
        setSaved(Array.isArray(s) ? s : []);
        setReady(true);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const toggleDark = useCallback(() => {
    setDark(prev => {
      saveJSON(KEYS.dark, !prev);
      return !prev;
    });
  }, []);

  const setPro = useCallback((value: boolean) => {
    setProState(value);
    saveJSON(KEYS.pro, value);
  }, []);

  const canSave = pro || saved.length < FREE_SAVE_LIMIT;

  const addSaved = useCallback((item: Omit<SavedItem, 'id' | 'createdAt'>) => {
    const entry: SavedItem = {id: `${Date.now()}`, createdAt: Date.now(), ...item};
    setSaved(prev => {
      const next = [entry, ...prev];
      saveJSON(KEYS.saved, next);
      return next;
    });
    return entry;
  }, []);

  const updateSaved = useCallback((id: string, patch: Partial<Pick<SavedItem, 'name'>>) => {
    setSaved(prev => {
      const next = prev.map(s => (s.id === id ? {...s, ...patch} : s));
      saveJSON(KEYS.saved, next);
      return next;
    });
  }, []);

  const removeSaved = useCallback((id: string) => {
    setSaved(prev => {
      const next = prev.filter(s => s.id !== id);
      saveJSON(KEYS.saved, next);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      ready,
      dark,
      c: dark ? PALETTES.dark : PALETTES.light,
      toggleDark,
      pro,
      setPro,
      saved,
      canSave,
      addSaved,
      updateSaved,
      removeSaved,
    }),
    [ready, dark, toggleDark, pro, setPro, saved, canSave, addSaved, updateSaved, removeSaved],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = (): AppContextValue => {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside <AppProvider>');
  }
  return ctx;
};

/** Translation helper that also exposes the active language code. */
export const useI18n = () => {
  const {t, i18n} = useTranslation();
  const raw = (i18n.resolvedLanguage || i18n.language || 'bn').slice(0, 2);
  const lang: Lang = (LANG_CODES as string[]).includes(raw) ? (raw as Lang) : 'en';
  return {t, lang, i18n};
};
