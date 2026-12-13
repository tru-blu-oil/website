// Run fn over items, a few at a time.
export const inBatches = async <T>(items: T[], fn: (item: T) => Promise<void>, size = 8) => {
  for (let i = 0; i < items.length; i += size) await Promise.all(items.slice(i, i + size).map(fn));
};
