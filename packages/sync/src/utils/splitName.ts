import path from 'node:path';

export const splitName = (f: string) => {
  const ext = path.extname(f).slice(1);
  return { base: f.slice(0, -(ext.length + 1)), ext: ext.toLowerCase() };
};
