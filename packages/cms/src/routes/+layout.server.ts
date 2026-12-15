import { all } from '#lib/server/db.ts';

// The About pages are listed in the menu, under About.
export const load = () => ({ aboutPages: all<{ id: string; title: string; slug: string }>('SELECT id, title, slug FROM about_pages ORDER BY sort, id') });
