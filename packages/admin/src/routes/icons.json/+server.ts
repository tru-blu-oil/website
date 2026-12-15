// Every Lucide icon for the icon picker, by name: [its drawing, its other names to search by].
// The names are the lucide package's icon file names; the other names come from its older aliases.
import { json } from '@sveltejs/kit';
import { icons } from 'lucide';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const dir = path.join(path.dirname(createRequire(import.meta.url).resolve('lucide/package.json')), 'dist/esm/icons');
const words = (pascal: string) => pascal.replace(/([a-z0-9])([A-Z])|([A-Za-z])([0-9])/g, '$1$3 $2$4').toLowerCase();

const build = async () => {
  const names = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.mjs'))
    .map((f) => f.slice(0, -4));
  const drawings = await Promise.all(names.map(async (n) => (await import(/* @vite-ignore */ path.join(dir, `${n}.mjs`))).default));
  const byDrawing = new Map(drawings.map((d, i) => [JSON.stringify(d), names[i]]));
  const also = new Map<string, string[]>();
  for (const [key, drawing] of Object.entries(icons)) {
    const name = byDrawing.get(JSON.stringify(drawing));
    if (name && words(key) !== name.replaceAll('-', ' ')) also.set(name, [...(also.get(name) ?? []), words(key)]);
  }
  return Object.fromEntries(names.map((n, i) => [n, [drawings[i], (also.get(n) ?? []).join(' ')]]));
};
let all: ReturnType<typeof build> | undefined;

export const GET = async () => json(await (all ??= build()));
