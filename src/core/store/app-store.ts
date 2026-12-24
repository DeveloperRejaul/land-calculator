import {create} from 'zustic';
import {loadJSON} from '@src/core/utils/storage';
import {persist} from '@src/core/middlewares/persist';
import type {SavedItem} from '@src/core/types';

export type AppState = {
  /** False until the saved settings have been read from storage. */
  ready: boolean;
  dark: boolean;
  pro: boolean;
  saved: SavedItem[];
  /** True once the user has tapped "Start" on the first-launch welcome screen. */
  welcomed: boolean;
  /** Global "coming soon" popup. */
  soonOpen: boolean;

  hydrate: () => Promise<void>;
  toggleDark: () => void;
  setPro: (value: boolean) => void;
  setWelcomed: () => void;
  addSaved: (item: Omit<SavedItem, 'id' | 'createdAt'>) => SavedItem;
  updateSaved: (id: string, patch: Partial<Pick<SavedItem, 'name'>>) => void;
  removeSaved: (id: string) => void;
  showSoon: () => void;
  hideSoon: () => void;
};

/** Storage keys (unchanged, so existing installs keep their data). */
const PERSISTED = {
  dark: 'app-dark',
  pro: 'app-pro',
  saved: 'app-saved',
  welcomed: 'app-welcomed',
} as const;

export const useAppStore = create<AppState>(
  set => ({
    ready: false,
    dark: true,
    pro: false,
    saved: [],
    welcomed: false,
    soonOpen: false,

    hydrate: async () => {
      const [dark, pro, saved, welcomed] = await Promise.all([
        loadJSON(PERSISTED.dark, true),
        loadJSON(PERSISTED.pro, false),
        loadJSON<SavedItem[]>(PERSISTED.saved, []),
        loadJSON(PERSISTED.welcomed, false),
      ]);
      set({
        dark: !!dark,
        pro: !!pro,
        saved: Array.isArray(saved) ? saved : [],
        welcomed: !!welcomed,
        ready: true,
      });
    },

    toggleDark: () => set(s => ({dark: !s.dark})),
    setPro: value => set({pro: value}),
    setWelcomed: () => set({welcomed: true}),

    addSaved: item => {
      const entry: SavedItem = {id: `${Date.now()}`, createdAt: Date.now(), ...item};
      set(s => ({saved: [entry, ...s.saved]}));
      return entry;
    },
    updateSaved: (id, patch) =>
      set(s => ({saved: s.saved.map(x => (x.id === id ? {...x, ...patch} : x))})),
    removeSaved: id => set(s => ({saved: s.saved.filter(x => x.id !== id)})),

    showSoon: () => set({soonOpen: true}),
    hideSoon: () => set({soonOpen: false}),
  }),
  [
    persist<AppState>({
      keys: {
        dark: PERSISTED.dark,
        pro: PERSISTED.pro,
        saved: PERSISTED.saved,
        welcomed: PERSISTED.welcomed,
      },
      // don't overwrite saved data with defaults while hydrating
      enabled: state => state.ready,
    }),
  ],
);
