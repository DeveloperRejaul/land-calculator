import i18n, {DEFAULT_LANGUAGE} from '@src/core/i18n';

describe('language', () => {
  it('starts in Bangla and can switch to English and Hindi', async () => {
    // The async detector resolves on the next ticks.
    await new Promise<void>(resolve => setTimeout(resolve, 50));
    expect(DEFAULT_LANGUAGE).toBe('bn');
    expect(i18n.language).toBe('bn');
    expect(i18n.t('home')).toBe('হোম');

    await i18n.changeLanguage('en');
    expect(i18n.t('home')).toBe('Home');

    await i18n.changeLanguage('hi');
    expect(i18n.t('home')).toBe('होम');
  });
});

describe('translations are complete', () => {
  const {STRINGS} = require('@src/core/i18n/strings');
  const enKeys = Object.keys(STRINGS.en);

  it.each(['bn', 'hi'])('%s has every key that English has', lang => {
    const missing = enKeys.filter(k => !(k in STRINGS[lang]));
    expect(missing).toEqual([]);
  });

  it('Hindi text is not left in English', () => {
    // Keys that are intentionally identical to English (brand names, templates).
    const SAME = ['appName', 'reportTitle'];
    const stillEnglish = enKeys.filter(
      k => !SAME.includes(k) && STRINGS.hi[k] === STRINGS.en[k],
    );
    expect(stillEnglish).toEqual([]);
  });
});
