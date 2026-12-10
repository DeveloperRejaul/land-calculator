import type {Lang} from '@src/core/types';

export type Unit = {
  id: string;
  /** Square feet per 1 unit. */
  f: number;
  en: string;
  bn: string;
  hi: string;
};

// Every factor is "square feet per 1 unit".
export const UNITS: Unit[] = [
  {id: 'sqft', f: 1, en: 'Square foot', bn: 'বর্গফুট', hi: 'वर्ग फुट'},
  {id: 'shotok', f: 435.6, en: 'Shatak (Decimal)', bn: 'শতক', hi: 'शतक'},
  {id: 'katha', f: 720, en: 'Katha', bn: 'কাঠা', hi: 'कट्ठा'},
  {id: 'acre', f: 43560, en: 'Acre', bn: 'একর', hi: 'एकड़'},
  {id: 'bigha', f: 14400, en: 'Bigha', bn: 'বিঘা', hi: 'बीघा'},
  {id: 'gonda', f: 864, en: 'Gonda', bn: 'গন্ডা', hi: 'गंडा'},
  {id: 'kani', f: 17280, en: 'Kani', bn: 'কানি', hi: 'कानी'},
  {id: 'hectare', f: 107639, en: 'Hectare', bn: 'হেক্টর', hi: 'हेक्टेयर'},
  {id: 'hura', f: 144, en: 'Hura', bn: 'হরা', hi: 'हुरा'},
  {id: 'hani', f: 17280, en: 'Hani', bn: 'হানি', hi: 'हानी'},
  {id: 'sqm', f: 10.7639, en: 'Square metre', bn: 'বর্গমিটার', hi: 'वर्ग मीटर'},
  {id: 'sqyd', f: 9, en: 'Square yard', bn: 'বর্গগজ', hi: 'वर्ग गज'},
  {id: 'sqhat', f: 2.25, en: 'Square hat', bn: 'বর্গহাত', hi: 'वर्ग हाथ'},
  {id: 'chhatak', f: 45, en: 'Chhatak', bn: 'ছটাক', hi: 'छटाक'},
  {id: 'sqin', f: 1 / 144, en: 'Square inch', bn: 'বর্গইঞ্চি', hi: 'वर्ग इंच'},
  {id: 'sqkm', f: 10763910, en: 'Square km', bn: 'বর্গকিমি', hi: 'वर्ग किमी'},
  {id: 'sqmi', f: 27878400, en: 'Square mile', bn: 'বর্গমাইল', hi: 'वर्ग मील'},
];

export const UNIT_BY_ID: Record<string, Unit> = UNITS.reduce<Record<string, Unit>>(
  (m, u) => {
    m[u.id] = u;
    return m;
  },
  {},
);

// Units shown as chips on a result.
export const MAIN_UNITS = [
  'sqft',
  'shotok',
  'katha',
  'acre',
  'bigha',
  'gonda',
  'kani',
  'hectare',
];
export const CHITTAGONG_UNITS = ['hura', 'hani'];

export const unitLabel = (id: string, lang: Lang): string => {
  const u = UNIT_BY_ID[id];
  return u ? u[lang] || u.en : id;
};

export const convert = (amount: number, from: string, to: string): number =>
  (amount * UNIT_BY_ID[from].f) / UNIT_BY_ID[to].f;
