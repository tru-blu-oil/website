import { all } from '#lib/server/db.ts';
import { takeFlash } from '#lib/server/flash.ts';

// The About pages are listed in the menu, under About; flash is a one-time message from the last Save (a toast).
export const load = ({ cookies }) => ({
  aboutPages: all<{ id: string; title: string; slug: string }>('SELECT id, title, slug FROM about_pages ORDER BY sort, id'),
  flash: takeFlash(cookies),
});
