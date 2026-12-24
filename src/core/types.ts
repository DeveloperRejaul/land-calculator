export type Lang = 'en' | 'bn' | 'hi';

export type Localized = Record<Lang, string>;

export type Palette = {
  bg: string;
  solid: string;
  surface: string;
  ink: string;
  mute: string;
  line: string;
  primary: string;
  pt: string;
  soft: string;
  tab: string;
  hero: string;
  blob1: string;
  blob2: string;
  errBg: string;
  errFg: string;
  barStyle: 'light-content' | 'dark-content';
};

export type SavedItem = {
  id: string;
  createdAt: number;
  name: string;
  /** Shape id, or 'map' for areas drawn on the map screen. */
  shape: string;
  /** Area in square feet. */
  area: number;
};
