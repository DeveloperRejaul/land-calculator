import {SHAPE_BY_ID, computeArea, polygonMetrics} from '@src/core/utils/shapes';
import {UNIT_BY_ID, convert} from '@src/core/utils/units';
import {cleanDecimal, fmt, parseNumber} from '@src/core/utils/format';
import {parseAsk} from '@src/core/utils/ask';

const area = (id: string, values: Record<string, string>, sides?: number) =>
  computeArea(SHAPE_BY_ID[id], values, sides);

describe('shape areas', () => {
  it('square / rectangle', () => {
    expect(area('square', {a: '60'})!.area).toBe(3600);
    expect(area('rect', {l: '80', w: '45'})!.area).toBe(3600);
  });

  it('triangle uses Heron and rejects impossible sides', () => {
    expect(area('tri', {ta: '30', tb: '40', tc: '50'})!.area).toBeCloseTo(600, 6);
    expect(area('tri', {ta: '1', tb: '1', tc: '5'})!.error).toBe('tri');
  });

  it('circle, ring, ellipse', () => {
    expect(area('circ', {r: '10'})!.area).toBeCloseTo(Math.PI * 100, 6);
    expect(area('ring', {R: '30', ri: '12'})!.area).toBeCloseTo(Math.PI * (900 - 144), 6);
    expect(area('ring', {R: '10', ri: '10'})!.error).toBe('ring');
    expect(area('ell', {ea: '40', eb: '25'})!.area).toBeCloseTo(Math.PI * 1000, 6);
  });

  it('regular polygon from the average side', () => {
    const values = {p0: '20', p1: '20', p2: '20', p3: '20'};
    expect(area('poly', values, 4)!.area).toBeCloseTo(400, 6);
  });

  it('returns null while inputs are missing or not positive', () => {
    expect(area('rect', {l: '80'})).toBeNull();
    expect(area('square', {a: '0'})).toBeNull();
    expect(area('square', {a: ''})).toBeNull();
  });

  it('shoelace metrics', () => {
    const m = polygonMetrics([
      {x: 0, y: 0},
      {x: 10, y: 0},
      {x: 10, y: 10},
      {x: 0, y: 10},
    ]);
    expect(m.area).toBe(100);
    expect(m.perimeter).toBe(40);
    expect(polygonMetrics([{x: 0, y: 0}]).area).toBe(0);
  });
});

describe('units', () => {
  it('converts between local units', () => {
    expect(convert(1, 'acre', 'sqft')).toBe(43560);
    expect(convert(1, 'bigha', 'katha')).toBe(20);
    expect(convert(5, 'katha', 'shotok')).toBeCloseTo((5 * 720) / 435.6, 8);
    expect(convert(1, 'hectare', 'sqm')).toBeCloseTo(10000, 0);
  });

  it('every unit has a positive factor and a Bengali name', () => {
    Object.values(UNIT_BY_ID).forEach(u => {
      expect(u.f).toBeGreaterThan(0);
      expect(u.bn.length).toBeGreaterThan(0);
    });
  });
});

describe('format', () => {
  it('formats with grouping and trims zeros', () => {
    expect(fmt(3600, 'en')).toBe('3,600');
    expect(fmt(1.5, 'en')).toBe('1.5');
    expect(fmt(0.00123456, 'en')).toBe('0.0012');
    expect(fmt(NaN, 'en')).toBe('—');
  });

  it('localizes digits', () => {
    expect(fmt(1234.5, 'bn')).toBe('১,২৩৪.৫');
    expect(fmt(7, 'hi')).toBe('७');
  });

  it('parses localized numbers and cleans input', () => {
    expect(parseNumber('১২.৫')).toBe(12.5);
    expect(parseNumber('')).toBeNaN();
    expect(cleanDecimal('1a2.3.4')).toBe('12.34');
  });

  it('keeps Bengali and Hindi digits typed on a local keyboard', () => {
    // Regression: these used to be stripped, so the input cleared as you typed.
    expect(cleanDecimal('১২৩')).toBe('123');
    expect(cleanDecimal('১২.৫')).toBe('12.5');
    expect(cleanDecimal('१२३')).toBe('123');
    expect(cleanDecimal('১২,৫')).toBe('12.5');
    expect(cleanDecimal('১২।৫')).toBe('12.5');
    expect(parseNumber(cleanDecimal('১২.৫'))).toBe(12.5);
  });
});

describe('ask parser', () => {
  it('understands English and Bengali queries', () => {
    expect(parseAsk('5 katha in shatak')).toEqual({amount: 5, from: 'katha', to: 'shotok'});
    expect(parseAsk('৫ কাঠা = কত শতক?')).toEqual({amount: 5, from: 'katha', to: 'shotok'});
    expect(parseAsk('2.5 acre to bigha')).toEqual({amount: 2.5, from: 'acre', to: 'bigha'});
  });

  it('rejects incomplete queries', () => {
    expect(parseAsk('')).toBeNull();
    expect(parseAsk('hello')).toBeNull();
    expect(parseAsk('5 katha')).toBeNull();
  });
});
