import React from 'react';
import type {ComponentType} from 'react';
import ReactTestRenderer from 'react-test-renderer';
import type {Lang} from '../src/app/types';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import '../src/app/i18n';
import i18n from '../src/app/i18n';
import {AppProvider} from '../src/app/AppContext';
import {SHAPES} from '../src/app/lib/shapes';
import SplashScreen from '../src/app/screens/SplashScreen';
import HomeScreen from '../src/app/screens/HomeScreen';
import ShapeScreen from '../src/app/screens/ShapeScreen';
import ConverterScreen from '../src/app/screens/ConverterScreen';
import UnitsScreen from '../src/app/screens/UnitsScreen';
import SavedScreen from '../src/app/screens/SavedScreen';
import PriceScreen from '../src/app/screens/PriceScreen';
import SplitScreen from '../src/app/screens/SplitScreen';
import MapScreen from '../src/app/screens/MapScreen';
import ProScreen from '../src/app/screens/ProScreen';
import SettingsScreen from '../src/app/screens/SettingsScreen';
import {AboutScreen, PrivacyScreen} from '../src/app/screens/InfoScreens';

// Screens only call a handful of navigation methods; jest.fn() stands in.
const navigation = () => ({
  navigate: jest.fn(),
  goBack: jest.fn(),
  replace: jest.fn(),
  getParent: () => ({openDrawer: jest.fn()}),
});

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
          <Screen navigation={navigation()} route={{params: {}, ...route}} />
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
