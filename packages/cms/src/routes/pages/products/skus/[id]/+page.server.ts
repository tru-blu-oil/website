import { SECTIONS as SECTION_LIST, type SectionId } from '#lib/sections.ts';
import { all, get, insert, run, transaction } from '#lib/server/db.ts';
import { flash } from '#lib/server/flash.ts';
import { fileField, html, readDocuments, saveDocuments, SLUG, text } from '#lib/server/form.ts';
import { tabQuery } from '#lib/tabs.ts';
import { error, fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';

const SECTIONS = SECTION_LIST.map(([id]) => id);
type Product = { id: string; name: string; slug: string; is_flagship: number; seo_description: string | null; image: string | null; msds: string | null } & Record<
  SectionId,
  string | null
>;

export const load: PageServerLoad = ({ params }) => {
  const product = params.id === 'new' ? undefined : get<Product>('SELECT * FROM products WHERE id = ?', params.id);
  if (params.id !== 'new' && !product) error(404, 'Product not found');
  const categories = all<{ id: string; name: string }>('SELECT id, name FROM categories ORDER BY sort');
  const subs = all<{ id: string; category_id: string; name: string }>('SELECT id, category_id, name FROM sub_categories ORDER BY sort');
  return {
    product,
    places: product ? all<{ sub_category_id: string }>('SELECT sub_category_id FROM product_places WHERE product_id = ?', product.id).map((r) => r.sub_category_id) : [],
    documents: product ? all<{ id: string; label: string; file: string }>('SELECT id, label, file FROM product_documents WHERE product_id = ? ORDER BY sort, id', product.id) : [],
    categories: categories.map((c) => ({ ...c, subs: subs.filter((s) => s.category_id === c.id) })),
  };
};

export const actions: Actions = {
  save: async ({ params, request, cookies }) => {
    const form = await request.formData();
    const current = params.id === 'new' ? undefined : get<Product>('SELECT * FROM products WHERE id = ?', params.id);
    const name = text(form, 'name');
    const slug = text(form, 'slug');
    if (!name) return fail(400, { error: 'The product needs a name.' });
    if (!slug || !SLUG.test(slug)) return fail(400, { error: 'The slug can only have lower-case letters, numbers and single dashes, e.g. "chain-lube".' });
    if (get('SELECT 1 FROM products WHERE slug = ? AND id IS NOT ?', slug, current?.id ?? null)) return fail(400, { error: `Another product already uses the slug "${slug}".` });

    // Files are read before the transaction (reading an upload is async); the database changes all happen together.
    const image = await fileField(form, 'image', current?.image ?? null);
    const msds = await fileField(form, 'msds', current?.msds ?? null);
    const docs = await readDocuments(form);

    const id = transaction(() => {
      const values = [name, slug, form.get('is_flagship') ? 1 : 0, text(form, 'seo_description'), image, msds, ...SECTIONS.map((s) => html(form, s))];
      const id = current
        ? (run(
            `UPDATE products SET name=?, slug=?, is_flagship=?, seo_description=?, image=?, msds=?, ${SECTIONS.map((s) => `${s}=?`).join(', ')} WHERE id=?`,
            ...values,
            current.id
          ),
          current.id)
        : insert(`INSERT INTO products (name, slug, is_flagship, seo_description, image, msds, ${SECTIONS.join(', ')}) VALUES (${values.map(() => '?').join(', ')})`, ...values);

      run('DELETE FROM product_places WHERE product_id = ?', id);
      for (const sub of new Set(form.getAll('places').map(String).filter(Boolean))) run('INSERT INTO product_places VALUES (?, ?)', id, sub);

      saveDocuments(form, 'product_documents', 'product_id', id, docs);
      return id;
    });
    flash(cookies, 'Saved.');
    redirect(303, `/pages/products/skus/${id}${tabQuery(form)}`);
  },
  delete: ({ params }) => {
    const p = get<Product>('SELECT * FROM products WHERE id = ?', params.id);
    if (p)
      transaction(() => {
        for (const d of all<{ file: string }>('SELECT file FROM product_documents WHERE product_id = ?', p.id)) run('DELETE FROM files WHERE id = ?', d.file);
        run('DELETE FROM products WHERE id = ?', p.id);
        for (const f of [p.image, p.msds]) if (f) run('DELETE FROM files WHERE id = ?', f);
      });
    redirect(303, '/pages/products/skus');
  },
};
