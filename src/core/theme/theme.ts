import type {Lang, Palette} from '@src/core/types';

export const PALETTES: Record<'dark' | 'light', Palette> = {
  dark: {
    bg: '#06100C',
    solid: '#0B1712',
    surface: 'rgba(255,255,255,0.07)',
    ink: '#F1F7F3',
    mute: '#9CB3A8',
    line: 'rgba(255,255,255,0.13)',
    primary: '#0F5A43',
    pt: '#8CF0C4',
    soft: 'rgba(140,240,196,0.12)',
    tab: 'rgba(24,38,32,0.94)',
    hero: '#0F6B4F',
    blob1: 'rgba(30,170,120,0.35)',
    blob2: 'rgba(200,240,60,0.12)',
    errBg: 'rgba(255,120,80,0.16)',
    errFg: '#FFB59A',
    barStyle: 'light-content',
  },
  light: {
    bg: '#EAF1EA',
    solid: '#FFFFFF',
    surface: 'rgba(255,255,255,0.78)',
    ink: '#0C1A14',
    mute: '#4F6358',
    line: 'rgba(12,26,20,0.10)',
    primary: '#0E5C45',
    pt: '#0E5C45',
    soft: 'rgba(14,92,69,0.10)',
    tab: 'rgba(255,255,255,0.96)',
    hero: '#0E5C45',
    blob1: 'rgba(200,240,60,0.45)',
    blob2: 'rgba(60,200,150,0.30)',
    errBg: '#FBE3D6',
    errFg: '#8A2D0B',
    barStyle: 'dark-content',
  },
};

// Accent colours shared by both themes.
export const LIME = '#C8F03C';
export const ON_LIME = '#06100C';

export const FONT = {
  latin: {regular: 'Poppins-Regular', bold: 'Poppins-Bold'},
  indic: {regular: 'NotoSansBengali-Regular', bold: 'NotoSansBengali-Bold'},
};

export const fontFor = (lang: Lang, bold?: boolean, forceLatin?: boolean): string => {
  const set = forceLatin || lang === 'en' ? FONT.latin : FONT.indic;
  return bold ? set.bold : set.regular;
};
