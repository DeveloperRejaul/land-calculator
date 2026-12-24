import React from 'react';
import type {ComponentType} from 'react';
import ReactTestRenderer from 'react-test-renderer';
import type {Lang} from '@src/core/types';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import '@src/core/i18n';
import i18n from '@src/core/i18n';
import {AppProvider} from '@src/core/store/use-app';
import {SHAPES} from '@src/core/utils/shapes';
import SplashScreen from '@src/features/splash/splash-screen';
import HomeScreen from '@src/features/home/home-screen';
import ShapeScreen from '@src/features/shape/shape-screen';
import ConverterScreen from '@src/features/converter/converter-screen';
import UnitsScreen from '@src/features/units/units-screen';
import SavedScreen from '@src/features/saved/saved-screen';
import PriceScreen from '@src/features/price/price-screen';
import SplitScreen from '@src/features/split/split-screen';
import MapScreen from '@src/features/map/map-screen';
import ProScreen from '@src/features/pro/pro-screen';
import SettingsScreen from '@src/features/settings/settings-screen';
import AboutScreen from '@src/features/about/about-screen';
import PrivacyScreen from '@src/features/privacy/privacy-screen';

const mounted: ReactTestRenderer.ReactTestRenderer[] = [];
afterEach(async () => {
  await ReactTestRenderer.act(async () => {
    mounted.splice(0).forEach(t => t.unmount());
  });
});

const render = async (
  Screen: ComponentType<any>,
  route: {params?: object} = {},
) => {
  let tree!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    tree = ReactTestRenderer.create(
      <SafeAreaProvider
        initialMetrics={{
          frame: {x: 0, y: 0, width: 390, height: 844},
          insets: {top: 0, left: 0, right: 0, bottom: 0},
        }}>
        <AppProvider>
          <Screen route={{params: {}, ...route}} />
        </AppProvider>
      </SafeAreaProvider>,
    );
  });
  mounted.push(tree);
  return tree;
};

const textOf = (tree: ReactTestRenderer.ReactTestRenderer): string =>
  tree.root
    .findAll(n => (n.type as string) === 'Text')
    .map(n => ([] as unknown[]).concat(n.props.children).join(''))
    .join('|');

const LANGS: Lang[] = ['bn', 'en', 'hi'];

describe.each(LANGS)('screens render in %s', lang => {
  beforeAll(async () => {
    await i18n.changeLanguage(lang);
  });

  const simple = {
    Splash: SplashScreen,
    Home: HomeScreen,
    Converter: ConverterScreen,
    Units: UnitsScreen,
    Saved: SavedScreen,
    Price: PriceScreen,
    Split: SplitScreen,
    Map: MapScreen,
    Pro: ProScreen,
    Settings: SettingsScreen,
    About: AboutScreen,
    Privacy: PrivacyScreen,
  };

  Object.entries(simple).forEach(([name, Screen]) => {
    it(`${name}`, async () => {
      const tree = await render(Screen);
      expect(textOf(tree).length).toBeGreaterThan(0);
    });
  });

  SHAPES.forEach(shape => {
    it(`Shape ${shape.id}`, async () => {
      const tree = await render(ShapeScreen, {params: {shapeId: shape.id}});
      expect(textOf(tree)).toContain(shape.name[lang]);
    });
  });
});

describe('behaviour', () => {
  beforeAll(async () => {
    await i18n.changeLanguage('en');
  });

  it('shows live results once the dimensions are entered', async () => {
    const tree = await render(ShapeScreen, {params: {shapeId: 'square'}});
    expect(textOf(tree)).toContain('Enter the dimensions');
    const input = tree.root.findByProps({accessibilityLabel: 'Side'});
    await ReactTestRenderer.act(async () => {
      input.props.onChangeText('60');
    });
    expect(textOf(tree)).toContain('Total land');
    // The hero number counts up, then settles on the exact value.
    await ReactTestRenderer.act(async () => {
      await new Promise<void>(resolve => setTimeout(resolve, 700));
    });
    expect(textOf(tree)).toContain('8.264'); // 3600 sq ft = 8.264 shatak
  });

  it('shows the converted amount', async () => {
    const tree = await render(ConverterScreen, {
      params: {from: 'katha', to: 'shotok', amount: '5'},
    });
    // The number counts up over ~0.5s, then settles on the exact value.
    await ReactTestRenderer.act(async () => {
      await new Promise<void>(resolve => setTimeout(resolve, 700));
    });
    expect(textOf(tree)).toContain('8.264');
  });
});
