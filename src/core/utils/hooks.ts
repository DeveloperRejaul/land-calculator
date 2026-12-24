import {Linking, Share} from 'react-native';
import {useApp, useI18n} from '@src/core/store/use-app';
import type {Lang} from '@src/core/types';
import {router} from '@src/core/navigation/router';
import {CHITTAGONG_UNITS, MAIN_UNITS, unitLabel} from '@src/core/utils/units';
import {fmt} from '@src/core/utils/format';
import {PRO_COMING_SOON} from '@src/core/config';
import {convert} from '@src/core/utils/units';

/** navigate(name, params) when Pro is active, otherwise open the Pro page. */
export const useProGate = () => {
  const {pro, showSoon} = useApp();
  return (name: string, params?: object): void => {
    if (PRO_COMING_SOON) {
      showSoon();
    } else if (pro) {
      router.push(name, params);
    } else {
      router.push('Pro');
    }
  };
};

/** Open the Pro page, or the "coming soon" popup while Pro is not live. */
export const useOpenPro = () => {
  const {showSoon} = useApp();
  return (): void => {
    if (PRO_COMING_SOON) {
      showSoon();
    } else {
      router.push('Pro');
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

/** Open a web page in the browser; failures (no browser) are ignored. */
export const openUrl = async (url: string): Promise<void> => {
  try {
    await Linking.openURL(url);
  } catch {
    // Nothing to do — the device has no app that can open the link.
  }
};
