import type { Row } from '../types.ts';

// Drop empty fields and keep a fixed key order so diffs stay readable.
export const tidy = (obj: Row, keys: string[]) => Object.fromEntries(keys.filter((k) => obj[k] != null && obj[k] !== '').map((k) => [k, obj[k]]));
