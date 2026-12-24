import type {Lang} from '@src/core/types';

const DIGITS: Record<string, string> = {
  bn: '০১২৩৪৫৬৭৮৯',
  hi: '०१२३४५६७८९',
};

export const localizeDigits = (text: string | number, lang: Lang): string => {
  const set = DIGITS[lang];
  return set
    ? String(text).replace(/\d/g, d => Array.from(set)[Number(d)])
    : String(text);
};

/** Turn Bengali/Hindi digits (১২৩, १२३) into ASCII digits. */
export const toAsciiDigits = (text: string): string => {
  let s = String(text);
  Object.keys(DIGITS).forEach(l => {
    Array.from(DIGITS[l]).forEach((d, i) => {
      s = s.split(d).join(String(i));
    });
  });
  return s;
};

/** Parse "12.5", "১২.৫" or "१२" to a number (NaN when empty/invalid). */
export const parseNumber = (raw: unknown): number => {
  if (raw === null || raw === undefined) {
    return NaN;
  }
  const s = toAsciiDigits(String(raw).trim());
  return s === '' ? NaN : Number(s);
};

export const fmt = (n: number, lang: Lang): string => {
  if (!isFinite(n)) {
    return '—';
  }
  const abs = Math.abs(n);
  const digits = n === 0 ? 0 : abs < 1 ? 4 : abs < 100 ? 3 : 2;
  const factor = Math.pow(10, digits);
  const rounded = Math.round(n * factor) / factor;
  const parts = rounded.toFixed(digits).split('.');
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const frac = parts[1] ? parts[1].replace(/0+$/, '') : '';
  const text = frac ? `${parts[0]}.${frac}` : parts[0];
  return localizeDigits(text, lang);
};

/**
 * Keep only characters valid in a decimal number input. Bengali/Hindi digits
 * are converted to ASCII (not dropped), and "," or "।" typed as a decimal
 * mark becomes ".", so typing on a Bangla/Hindi keyboard works.
 */
export const cleanDecimal = (text: string): string => {
  const t = toAsciiDigits(String(text))
    .replace(/[,٫।]/g, '.')
    .replace(/[^0-9.]/g, '');
  const i = t.indexOf('.');
  return i === -1 ? t : t.slice(0, i + 1) + t.slice(i + 1).replace(/\./g, '');
};
