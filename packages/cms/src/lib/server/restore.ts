// pnpm cms:restore: rebuilds the CMS database from content/ (a fresh clone, or after pulling someone else's edits).
// Refuses if the database already has content, unless given --force. With --if-empty it just skips that case, which is
// how the site build uses it: on GitHub there's no database, so it's made from content/ first.
import { restoreContent } from './content.ts';
import { all } from './db.ts';

const has = all<{ n: number }>('SELECT count(*) n FROM products')[0].n > 0;
if (has && process.argv.includes('--if-empty')) process.exit(0);
if (has && !process.argv.includes('--force')) {
  console.error('The CMS database already has content. Run with --force to replace it with content/.');
  process.exit(1);
}
restoreContent();
const count = (t: string) => all<{ n: number }>(`SELECT count(*) n FROM ${t}`)[0].n;
console.log(`Restored ${count('categories')} categories, ${count('products')} products, ${count('about_pages')} About pages and ${count('files')} files from content/.`);
