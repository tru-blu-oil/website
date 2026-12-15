import { all } from '#lib/server/db.ts';

export const load = () => ({ pages: all<{ id: string; title: string; slug: string }>('SELECT id, title, slug FROM about_pages ORDER BY sort, id') });
