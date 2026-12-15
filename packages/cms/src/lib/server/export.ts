// pnpm cms:export: writes the CMS database to content/. The CMS does this itself after every save; this is for
// running it by hand.
import { exportContent } from './content.ts';

exportContent();
console.log('Wrote content/.');
