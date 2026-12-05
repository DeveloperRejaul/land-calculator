import i18n, {DEFAULT_LANGUAGE} from '../src/app/i18n';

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
