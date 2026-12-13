import fs from 'node:fs';

// Directus settings (ADMIN_EMAIL, ADMIN_PASSWORD) from packages/cms/.env.
export const env = Object.fromEntries(
  fs
    .readFileSync(new URL('../../../cms/.env', import.meta.url), 'utf8')
    .split('\n')
    .filter((l) => l.includes('='))
    .map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()])
);
