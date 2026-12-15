import { all, get, insert, run, transaction } from '#lib/server/db.ts';
import { flash } from '#lib/server/flash.ts';
import { fileField, SLUG, text } from '#lib/server/form.ts';
import { tabQuery } from '#lib/tabs.ts';
import { error, fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';

type Category = { id: string; sort: number; label: string; name: string; slug: string; description: string | null; banner: string | null; tile: string | null };
type Sub = { id: string; sort: number; name: string; slug: string; description: string | null; products: number };

export const load: PageServerLoad = ({ params }) => {
  const category = params.id === 'new' ? undefined : get<Category>('SELECT * FROM categories WHERE id = ?', params.id);
  if (params.id !== 'new' && !category) error(404, 'Category not found');
  return {
    category,
    subs: category
      ? all<Sub>(
          'SELECT s.*, (SELECT count(*) FROM sku_listed_under pp WHERE pp.sub_category_id = s.id) AS products FROM sub_categories s WHERE s.category_id = ? ORDER BY s.sort, s.id',
          category.id
        )
      : [],
  };
};

export const actions: Actions = {
  save: async ({ params, request, cookies }) => {
    const form = await request.formData();
    const current = params.id === 'new' ? undefined : get<Category>('SELECT * FROM categories WHERE id = ?', params.id);
    const name = text(form, 'name');
    const slug = text(form, 'slug');
    if (!name) return fail(400, { error: 'The category needs a name.' });
    if (!slug || !SLUG.test(slug)) return fail(400, { error: 'The slug can only have lower-case letters, numbers and single dashes.' });
    if (get('SELECT 1 FROM categories WHERE slug = ? AND id IS NOT ?', slug, current?.id ?? null)) return fail(400, { error: `Another category already uses the slug "${slug}".` });

    // Sub categories: existing rows by id, plus any new rows (sub_new_*, in order); each needs a name and a slug
    // unique in this category. Deletions wait for the save itself, so a failed save deletes nothing.
    const subs = all<{ id: string }>('SELECT id FROM sub_categories WHERE category_id = ?', current?.id ?? '').map((s) => ({
      id: s.id,
      remove: !!form.get(`sub_remove_${s.id}`),
      name: text(form, `sub_name_${s.id}`),
      slug: text(form, `sub_slug_${s.id}`),
      description: text(form, `sub_description_${s.id}`),
      sort: Number(form.get(`sub_sort_${s.id}`) ?? 0),
    }));
    const removed = subs.filter((s) => s.remove);
    const kept = subs.filter((s) => !s.remove);
    const newSlugs = form.getAll('sub_new_slug').map((v) => String(v).trim());
    const newSorts = form.getAll('sub_new_sort').map(Number);
    const added = form
      .getAll('sub_new_name')
      .map((v, n) => ({ name: String(v).trim(), slug: newSlugs[n] || null, sort: newSorts[n] ?? 0 }))
      .filter((s) => s.name);
    const slugs = [...kept, ...added].map((s) => s.slug);
    if (kept.some((s) => !s.name) || slugs.some((s) => !s || !SLUG.test(s)))
      return fail(400, { error: 'Every sub category needs a name and a slug of lower-case letters, numbers and dashes.' });
    if (new Set(slugs).size !== slugs.length) return fail(400, { error: 'Two sub categories in this category have the same slug.' });

    const banner = await fileField(form, 'banner', current?.banner ?? null);
    const tile = await fileField(form, 'tile', current?.tile ?? null);
    const id = transaction(() => {
      const values = [text(form, 'label') ?? 'Category', name, slug, text(form, 'description'), banner, tile];
      // A new category goes last; the Categories list reorders them.
      const id = current
        ? (run('UPDATE categories SET label=?, name=?, slug=?, description=?, banner=?, tile=? WHERE id=?', ...values, current.id), current.id)
        : insert(
            'INSERT INTO categories (sort, label, name, slug, description, banner, tile) VALUES ((SELECT coalesce(max(sort), 0) + 1 FROM categories), ?, ?, ?, ?, ?, ?)',
            ...values
          );
      // Two passes, so swapping two slugs doesn't trip the unique check halfway.
      for (const s of removed) run('DELETE FROM sub_categories WHERE id = ?', s.id);
      for (const s of kept) run("UPDATE sub_categories SET slug = '~' || id WHERE id = ?", s.id);
      for (const s of kept) run('UPDATE sub_categories SET sort=?, name=?, slug=?, description=? WHERE id=?', s.sort, s.name, s.slug, s.description, s.id);
      for (const s of added) run('INSERT INTO sub_categories (category_id, sort, name, slug) VALUES (?, ?, ?, ?)', id, s.sort, s.name, s.slug);
      return id;
    });
    flash(cookies, 'Saved.');
    redirect(303, `/pages/products/categories/${id}${tabQuery(form)}`);
  },
  delete: ({ params }) => {
    const c = get<Category>('SELECT * FROM categories WHERE id = ?', params.id);
    if (c)
      transaction(() => {
        run('DELETE FROM categories WHERE id = ?', c.id);
        for (const f of [c.banner, c.tile]) if (f) run('DELETE FROM files WHERE id = ?', f);
      });
    redirect(303, '/pages/products/categories');
  },
};
