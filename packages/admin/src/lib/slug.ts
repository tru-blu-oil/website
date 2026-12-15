/** A slug from a name: "Gear & Diff Oil" → "gear-and-diff-oil". */
export const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
