import { all, get, insert, run, transaction } from '#lib/server/db.ts';
import { flash } from '#lib/server/flash.ts';
import { html, readDocuments, saveDocuments, SLUG, text } from '#lib/server/form.ts';
import { tabQuery } from '#lib/tabs.ts';
import { error, fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';

type Page = {
  id: string;
  sort: number;
  label: string;
  title: string;
  slug: string;
  seo_description: string | null;
  content: string | null;
  card_title: string | null;
  card_text: string | null;
};

export const load: PageServerLoad = ({ params }) => {
  const about = params.id === 'new' ? undefined : get<Page>('SELECT * FROM about_pages WHERE id = ?', params.id);
  if (params.id !== 'new' && !about) error(404, 'Page not found');
  return {
    about,
    documents: about ? all<{ id: string; label: string; file: string }>('SELECT id, label, file FROM about_documents WHERE page_id = ? ORDER BY sort, id', about.id) : [],
  };
};

export const actions: Actions = {
  save: async ({ params, request, cookies }) => {
    const form = await request.formData();
    const current = params.id === 'new' ? undefined : get<Page>('SELECT * FROM about_pages WHERE id = ?', params.id);
    const title = text(form, 'title');
    const slug = text(form, 'slug');
    if (!title) return fail(400, { error: 'The page needs a title.' });
    if (!slug || !SLUG.test(slug)) return fail(400, { error: 'The slug can only have lower-case letters, numbers and single dashes.' });
    if (get('SELECT 1 FROM about_pages WHERE slug = ? AND id IS NOT ?', slug, current?.id ?? null)) return fail(400, { error: `Another page already uses the slug "${slug}".` });
    const docs = await readDocuments(form);
    const id = transaction(() => {
      const values = [text(form, 'label') ?? 'About Tru-Blu', title, slug, text(form, 'seo_description'), html(form, 'content'), text(form, 'card_title'), text(form, 'card_text')];
      // A new page goes last; the About pages list reorders them.
      const id = current
        ? (run('UPDATE about_pages SET label=?, title=?, slug=?, seo_description=?, content=?, card_title=?, card_text=? WHERE id=?', ...values, current.id), current.id)
        : insert(
            'INSERT INTO about_pages (sort, label, title, slug, seo_description, content, card_title, card_text) VALUES ((SELECT coalesce(max(sort), 0) + 1 FROM about_pages), ?, ?, ?, ?, ?, ?, ?)',
            ...values
          );
      saveDocuments(form, 'about_documents', 'page_id', id, docs);
      return id;
    });
    flash(cookies, 'Saved.');
    redirect(303, `/pages/about/pages/${id}${tabQuery(form)}`);
  },
  delete: ({ params }) => {
    transaction(() => {
      for (const d of all<{ file: string }>('SELECT file FROM about_documents WHERE page_id = ?', params.id)) run('DELETE FROM files WHERE id = ?', d.file);
      run('DELETE FROM about_pages WHERE id = ?', params.id);
    });
    redirect(303, '/pages/about?tab=pages');
  },
};
