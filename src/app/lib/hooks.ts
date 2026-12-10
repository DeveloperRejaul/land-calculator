import {Share} from 'react-native';
import {useApp, useI18n} from '../AppContext';
import type {Lang} from '../types';
import type {AnyNavigation} from '../navigation/types';
import {CHITTAGONG_UNITS, MAIN_UNITS, unitLabel} from './units';
import {fmt} from './format';
import {convert} from './units';

/** navigate(name, params) when Pro is active, otherwise open the Pro page. */
export const useProGate = (navigation: AnyNavigation) => {
  const {pro} = useApp();
  return (name: string, params?: object): void => {
    if (pro) {
      navigation.navigate(name, params);
    } else {
      navigation.navigate('Pro');
    }
  };
};

/** Plain-text report of an area (square feet) in the main units. */
export const buildReport = ({
  title,
  sqft,
  lang,
}: {
  title: string;
  sqft: number;
  lang: Lang;
}): string => {
  const lines = [title, ''];
  [...MAIN_UNITS, ...CHITTAGONG_UNITS].forEach(id => {
    lines.push(`${unitLabel(id, lang)}: ${fmt(convert(sqft, 'sqft', id), lang)}`);
  });
  return lines.join('\n');
};

export const useShareReport = () => {
  const {lang} = useI18n();
  return async (title: string, sqft: number): Promise<void> => {
    try {
      await Share.share({message: buildReport({title, sqft, lang})});
    } catch {
      // User cancelled or sharing unavailable — nothing to do.
    }
  };
};
