import type {Lang, Localized} from '@src/core/types';
import {fmt} from '@src/core/utils/format';

export type AreaResult = {area: number} | {error: 'tri' | 'ring'};
export type ComputedArea = {
  nums: number[];
  area?: number;
  error?: 'tri' | 'ring';
};

export type Shape = {
  id: string;
  name: Localized;
  hint: Localized;
  /** 64×64 glyph path. */
  d: string;
  color: string;
  /** Height of its tile on the home grid, in rows. */
  rows: number;
  ring?: boolean;
  dynamic?: boolean;
  fields: string[];
  labels: {x: number; y: number; t: string}[];
  formula: string;
  note: Localized;
  area: (nums: number[]) => AreaResult;
};

const FIELD_LABELS: Record<string, Localized> = {
  a: {en: 'Side', bn: 'বাহু', hi: 'भुजा'},
  l: {en: 'Length', bn: 'দৈর্ঘ্য', hi: 'लंबाई'},
  w: {en: 'Width', bn: 'প্রস্থ', hi: 'चौड़ाई'},
  ta: {en: 'Side A', bn: 'ক বাহু', hi: 'भुजा अ'},
  tb: {en: 'Side B', bn: 'খ বাহু', hi: 'भुजा ब'},
  tc: {en: 'Side C', bn: 'গ বাহু', hi: 'भुजा स'},
  r: {en: 'Radius', bn: 'ব্যাসার্ধ', hi: 'त्रिज्या'},
  R: {en: 'Outer radius', bn: 'বাইরের ব্যাসার্ধ', hi: 'बाहरी त्रिज्या'},
  ri: {en: 'Inner radius', bn: 'ভেতরের ব্যাসার্ধ', hi: 'भीतरी त्रिज्या'},
  ea: {en: 'Semi-axis a', bn: 'অর্ধ-অক্ষ ক', hi: 'अर्ध-अक्ष a'},
  eb: {en: 'Semi-axis b', bn: 'অর্ধ-অক্ষ খ', hi: 'अर्ध-अक्ष b'},
};

export const fieldLabel = (key: string, lang: Lang): string =>
  (FIELD_LABELS[key] || FIELD_LABELS.a)[lang] || FIELD_LABELS.a.en;

export const MIN_POLY_SIDES = 3;
export const MAX_POLY_SIDES = 12;
export const DEFAULT_POLY_SIDES = 5;

/**
 * Each shape: id, localized name/hint, 64×64 glyph path, accent color,
 * input fields (label key per field), formula text, note, and an `area`
 * function receiving the numeric inputs (all > 0).
 * `area` returns {area} or {error: 'tri' | 'ring'}.
 */
export const SHAPES: Shape[] = [
  {
    id: 'square',
    name: {en: 'Square', bn: 'বর্গাকার', hi: 'वर्गाकार'},
    hint: {en: '1 side', bn: '১টি বাহু', hi: '1 भुजा'},
    d: 'M14 14H50V50H14Z',
    color: '#0F8B6B',
    rows: 3,
    fields: ['a'],
    labels: [
      {x: 32, y: 60, t: 'a'},
      {x: 57, y: 35, t: 'a'},
    ],
    formula: 'Area = a × a',
    note: {
      en: 'Multiply one side by itself.',
      bn: 'একটি বাহুকে নিজের সাথে গুণ করুন।',
      hi: 'एक भुजा को उसी से गुणा करें।',
    },
    area: ([a]) => ({area: a * a}),
  },
  {
    id: 'rect',
    name: {en: 'Rectangle', bn: 'আয়তাকার', hi: 'आयताकार'},
    hint: {
      en: 'Length × width',
      bn: 'দৈর্ঘ্য × প্রস্থ',
      hi: 'लंबाई × चौड़ाई',
    },
    d: 'M8 18H56V46H8Z',
    color: '#2F6FDE',
    rows: 2,
    fields: ['l', 'w'],
    labels: [
      {x: 32, y: 56, t: 'l'},
      {x: 61, y: 34, t: 'w'},
    ],
    formula: 'Area = l × w',
    note: {
      en: 'Multiply the length by the width.',
      bn: 'দৈর্ঘ্য ও প্রস্থ গুণ করুন।',
      hi: 'लंबाई और चौड़ाई गुणा करें।',
    },
    area: ([l, w]) => ({area: l * w}),
  },
  {
    id: 'tri',
    name: {en: 'Triangle', bn: 'ত্রিভুজাকার', hi: 'त्रिभुजाकार'},
    hint: {en: '3 sides', bn: '৩টি বাহু', hi: '3 भुजाएँ'},
    d: 'M32 10L56 52H8Z',
    color: '#D9822B',
    rows: 2,
    fields: ['ta', 'tb', 'tc'],
    labels: [
      {x: 17, y: 30, t: 'a'},
      {x: 47, y: 30, t: 'b'},
      {x: 32, y: 61, t: 'c'},
    ],
    formula: 's = (a+b+c) / 2\nArea = √( s(s−a)(s−b)(s−c) )',
    note: {
      en: 'Heron’s formula, from the three side lengths.',
      bn: 'তিন বাহুর মাপ থেকে হেরনের সূত্র।',
      hi: 'तीन भुजाओं से हेरन का सूत्र।',
    },
    area: ([a, b, c]) => {
      const s = (a + b + c) / 2;
      const q = s * (s - a) * (s - b) * (s - c);
      return q > 0 ? {area: Math.sqrt(q)} : {error: 'tri'};
    },
  },
  {
    id: 'circ',
    name: {en: 'Circle', bn: 'বৃত্তাকার', hi: 'वृत्ताकार'},
    hint: {en: 'Radius', bn: 'ব্যাসার্ধ', hi: 'त्रिज्या'},
    d: 'M10 32a22 22 0 1 0 44 0a22 22 0 1 0 -44 0Z',
    color: '#B8458A',
    rows: 3,
    fields: ['r'],
    labels: [{x: 32, y: 30, t: 'r'}],
    formula: 'Area = π × r²',
    note: {
      en: 'π ≈ 3.14159, r is the radius.',
      bn: 'π ≈ ৩.১৪১৫৯, r হলো ব্যাসার্ধ।',
      hi: 'π ≈ 3.14159, r त्रिज्या है।',
    },
    area: ([r]) => ({area: Math.PI * r * r}),
  },
  {
    id: 'ring',
    name: {en: 'Ring', bn: 'বৃত্তাবাস', hi: 'वलयाकार'},
    hint: {en: 'Two radii', bn: 'দুইটি ব্যাসার্ধ', hi: 'दो त्रिज्याएँ'},
    d:
      'M10 32a22 22 0 1 0 44 0a22 22 0 1 0 -44 0ZM20 32a12 12 0 1 0 24 0a12 12 0 1 0 -24 0Z',
    color: '#6B54D6',
    rows: 3,
    ring: true,
    fields: ['R', 'ri'],
    labels: [
      {x: 32, y: 7, t: 'R'},
      {x: 32, y: 35, t: 'r'},
    ],
    formula: 'Area = π × (R² − r²)',
    note: {
      en: 'Outer circle minus the inner circle.',
      bn: 'বাইরের বৃত্ত থেকে ভেতরের বৃত্ত বাদ।',
      hi: 'बाहरी वृत्त में से भीतरी वृत्त घटाएँ।',
    },
    area: ([R, r]) =>
      r < R ? {area: Math.PI * (R * R - r * r)} : {error: 'ring'},
  },
  {
    id: 'ell',
    name: {en: 'Ellipse', bn: 'উপবৃত্তাকার', hi: 'दीर्घवृत्ताकार'},
    hint: {en: 'Two axes', bn: 'দুইটি অক্ষ', hi: 'दो अक्ष'},
    d: 'M6 32a26 16 0 1 0 52 0a26 16 0 1 0 -52 0Z',
    color: '#C9453F',
    rows: 2,
    fields: ['ea', 'eb'],
    labels: [
      {x: 45, y: 30, t: 'a'},
      {x: 32, y: 22, t: 'b'},
    ],
    formula: 'Area = π × a × b',
    note: {
      en: 'a and b are the two semi-axes.',
      bn: 'a ও b হলো দুইটি অর্ধ-অক্ষ।',
      hi: 'a और b दो अर्ध-अक्ष हैं।',
    },
    area: ([a, b]) => ({area: Math.PI * a * b}),
  },
  {
    id: 'poly',
    name: {en: 'Polygon', bn: 'বহুভুজ', hi: 'बहुभुज'},
    hint: {en: 'Equal sides', bn: 'সমান বাহু', hi: 'समान भुजाएँ'},
    d: 'M32 8L55 25L46 52H18L9 25Z',
    color: '#2A8CA8',
    rows: 2,
    dynamic: true,
    fields: [],
    labels: [{x: 32, y: 35, t: 'n'}],
    formula: 'Area = n·a² / (4·tan(π/n))',
    note: {
      en: 'a is the average of your side lengths, n the number of sides.',
      bn: 'a হলো আপনার বাহুগুলোর গড়, n বাহুর সংখ্যা।',
      hi: 'a आपकी भुजाओं का औसत है, n भुजाओं की संख्या।',
    },
    area: nums => {
      const n = nums.length;
      const a = nums.reduce((x, y) => x + y, 0) / n;
      return {area: (n * a * a) / (4 * Math.tan(Math.PI / n))};
    },
  },
];

export const SHAPE_BY_ID: Record<string, Shape> = SHAPES.reduce<
  Record<string, Shape>
>((m, s) => {
  m[s.id] = s;
  return m;
}, {});

export const fieldKeysFor = (shape: Shape, polySides: number): string[] =>
  shape.dynamic
    ? Array.from({length: polySides}, (_, i) => `p${i}`)
    : shape.fields;

/** Compute from raw string values. Returns null when inputs are incomplete. */
export const computeArea = (
  shape: Shape,
  values: Record<string, string>,
  polySides: number = DEFAULT_POLY_SIDES,
): ComputedArea | null => {
  const keys = fieldKeysFor(shape, polySides);
  const nums = keys.map(k => Number(values[k]));
  if (!nums.length || !nums.every(x => Number.isFinite(x) && x > 0)) {
    return null;
  }
  return {...shape.area(nums), nums};
};

/** "Worked example" line shown in the formula sheet. */
export const calcLine = (
  shape: Shape,
  nums: number[],
  area: number,
  lang: Lang,
  sqftLabel: string,
): string => {
  const g = nums.map(x => fmt(x, lang));
  const A = `${fmt(area, lang)} ${sqftLabel}`;
  switch (shape.id) {
    case 'square':
      return `${g[0]} × ${g[0]} = ${A}`;
    case 'rect':
      return `${g[0]} × ${g[1]} = ${A}`;
    case 'tri': {
      const s = (nums[0] + nums[1] + nums[2]) / 2;
      return `s = ${fmt(s, lang)}\n√(${fmt(s, lang)} × ${fmt(
        s - nums[0],
        lang,
      )} × ${fmt(s - nums[1], lang)} × ${fmt(s - nums[2], lang)}) = ${A}`;
    }
    case 'circ':
      return `π × ${g[0]}² = ${A}`;
    case 'ring':
      return `π × (${g[0]}² − ${g[1]}²) = ${A}`;
    case 'ell':
      return `π × ${g[0]} × ${g[1]} = ${A}`;
    default: {
      const avg = nums.reduce((x, y) => x + y, 0) / nums.length;
      return `n = ${fmt(nums.length, lang)}, a = ${fmt(avg, lang)} → ${A}`;
    }
  }
};

/** Shoelace area + perimeter for a list of {x, y} points (in feet). */
export const polygonMetrics = (
  pts: {x: number; y: number}[],
): {area: number; perimeter: number} => {
  if (pts.length < 3) {
    return {area: 0, perimeter: 0};
  }
  let shoe = 0;
  let perimeter = 0;
  pts.forEach((a, i) => {
    const b = pts[(i + 1) % pts.length];
    shoe += a.x * b.y - b.x * a.y;
    perimeter += Math.hypot(b.x - a.x, b.y - a.y);
  });
  return {area: Math.abs(shoe) / 2, perimeter};
};
