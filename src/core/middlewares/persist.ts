import type {Middleware} from 'zustic';
import {saveJSON} from '@src/core/utils/storage';

type PersistOptions<T> = {
  /** Store field -> AsyncStorage key. Only these fields are written. */
  keys: Partial<Record<keyof T, string>>;
  /** Skip writing until this returns true (e.g. while the store is hydrating). */
  enabled?: (state: T) => boolean;
};

/**
 * Writes each listed field to AsyncStorage after an update changes it.
 * Reuse this instead of calling storage inside a store's actions.
 */
export const persist =
  <T extends object>({keys, enabled}: PersistOptions<T>): Middleware<T> =>
  (_set, get) =>
  next =>
  partial => {
    const before = get();
    next(partial);
    const after = get();
    if (enabled && !enabled(after)) {
      return;
    }
    (Object.keys(keys) as (keyof T)[]).forEach(field => {
      if (before[field] !== after[field]) {
        saveJSON(keys[field] as string, after[field]);
      }
    });
  };
