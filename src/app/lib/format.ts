import type {Lang} from '../types';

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

/** Parse "12.5", "১২.৫" or "१२" to a number (NaN when empty/invalid). */
export const parseNumber = (raw: unknown): number => {
  if (raw === null || raw === undefined) {
    return NaN;
  }
  let s = String(raw).trim();
  Object.keys(DIGITS).forEach(l => {
    const digits = Array.from(DIGITS[l]);
    digits.forEach((d, i) => {
      s = s.split(d).join(String(i));
    });
  });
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

/** Keep only characters valid in a decimal number input. */
export const cleanDecimal = (text: string): string => {
  const t = String(text).replace(/[^0-9.]/g, '');
  const i = t.indexOf('.');
  return i === -1 ? t : t.slice(0, i + 1) + t.slice(i + 1).replace(/\./g, '');
};
