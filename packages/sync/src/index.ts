// Sync product data between the local Directus CMS and packages/website/content/ (the copy the site builds from).
//   pnpm cms:pull   Directus -> packages/website/content/
//   pnpm cms:push   packages/website/content/ -> Directus (replaces everything in Directus)
// Product images and MSDSs are uploaded in Directus and synced to packages/website/content/products/ as
// <code>.<ext> (image) and <code>.pdf (MSDS), which is what the site builds from.
import { login } from './utils/login.ts';
import { pull } from './utils/pull.ts';
import { push } from './utils/push.ts';

const cmd = process.argv[2];
if (cmd !== 'pull' && cmd !== 'push') {
  console.error('Usage: node src/index.ts pull|push');
  process.exit(1);
}
await login();
await (cmd === 'pull' ? pull() : push());
