import {moderateScale, scale, verticalScale} from 'react-native-size-matters';

/**
 * Device-scaled numbers (react-native-size-matters). Use these instead of raw
 * pixel values wherever something should grow/shrink with the screen.
 */
export const Size = {
  /** Scales with screen width. */
  w: (n: number): number => scale(n),
  /** Scales with screen height. */
  h: (n: number): number => verticalScale(n),
  /** Gentle scaling for spacing/radius. */
  m: (n: number, factor = 0.5): number => moderateScale(n, factor),
  /**
   * Font size. Factor 0.3 keeps text proportional on small and large phones
   * without clipping Bengali/Hindi glyphs.
   */
  font: (n: number): number => moderateScale(n, 0.3),
};
