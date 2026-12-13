import type { Slot } from '../types.ts';

// Each product file field and the local files it owns. Other files, such as <code>--flyer.pdf,
// are not managed by Directus and are left alone.
export const SLOTS: Slot[] = [
  { field: 'image', label: 'image', exts: /^(png|jpe?g|webp|gif|svg|avif)$/i },
  { field: 'msds', label: 'MSDS', exts: /^pdf$/i },
];
