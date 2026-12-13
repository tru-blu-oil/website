import type { Slot } from '../types.ts';
import { splitName } from './splitName.ts';

// Whether a local file is the one a product's image or MSDS field maps to.
export const ownedBy = (f: string, code: string, slot: Slot) => {
  const { base, ext } = splitName(f);
  return base === code && slot.exts.test(ext);
};
