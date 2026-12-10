import {UNITS} from '@src/core/utils/units';

export type AskResult = {amount: number; from: string; to: string};
import {parseNumber} from '@src/core/utils/format';

const EXTRA_ALIASES: Record<string, string[]> = {
  sqft: ['sqft', 'sq ft', 'sq.ft', 'square feet', 'square foot', 'বর্গ ফুট'],
  shotok: ['shatak', 'shotok', 'shatangsho', 'decimal', 'dismil', 'শতাংশ', 'ডেসিমাল'],
  katha: ['kattha', 'কাঠা'],
  sqm: ['sqm', 'sq m', 'square meter', 'square metre', 'বর্গ মিটার'],
  hectare: ['hector', 'ha'],
  sqyd: ['sqyd', 'square yard', 'বর্গ গজ'],
};

const ALIASES = (() => {
  const list: {alias: string; id: string}[] = [];
  UNITS.forEach(u => {
    const names = [u.en, u.bn, u.hi, u.id, ...(EXTRA_ALIASES[u.id] || [])];
    names.forEach(n => {
      const alias = String(n).toLowerCase().trim();
      if (alias) {
        list.push({alias, id: u.id});
      }
    });
  });
  // Longest first so "square foot" wins over "foot"-like partials.
  return list.sort((a, b) => b.alias.length - a.alias.length);
})();

const NUMBER_RE = /[0-9০-৯०-९]+(?:\.[0-9০-৯०-९]+)?/;

/**
 * Understand quick queries such as "5 katha in shatak" or "৫ কাঠা = কত শতক".
 * Returns {amount, from, to} or null when it can't be understood.
 */
export const parseAsk = (input: string): AskResult | null => {
  if (!input) {
    return null;
  }
  let text = String(input).toLowerCase();
  const numberMatch = text.match(NUMBER_RE);
  if (!numberMatch) {
    return null;
  }
  const amount = parseNumber(numberMatch[0]);
  text =
    text.slice(0, numberMatch.index) +
    ' '.repeat(numberMatch[0].length) +
    text.slice((numberMatch.index ?? 0) + numberMatch[0].length);

  const found: {id: string; index: number}[] = [];
  ALIASES.forEach(({alias, id}) => {
    let from = 0;
    let idx = text.indexOf(alias, from);
    while (idx !== -1) {
      // Short ASCII aliases must be whole words (e.g. "ha").
      const before = text[idx - 1];
      const after = text[idx + alias.length];
      const wordy = /^[a-z. ]+$/.test(alias) && alias.length <= 3;
      const bounded = !/[a-z]/.test(before || ' ') && !/[a-z]/.test(after || ' ');
      if (!wordy || bounded) {
        found.push({id, index: idx});
        text =
          text.slice(0, idx) +
          ' '.repeat(alias.length) +
          text.slice(idx + alias.length);
      }
      from = idx + alias.length;
      idx = text.indexOf(alias, from);
    }
  });
  found.sort((a, b) => a.index - b.index);
  const ids = found.map(f => f.id).filter((id, i, arr) => arr.indexOf(id) === i);
  if (!isFinite(amount) || ids.length < 2) {
    return null;
  }
  return {amount, from: ids[0], to: ids[1]};
};
