import { all, run, transaction } from '#lib/server/db.ts';

export const load = () => ({
  categories: all<{ id: string; name: string; slug: string; tile: string | null; banner: string | null; subs: number; products: number; sub_names: string | null }>(`
    SELECT c.id, c.name, c.slug, c.tile, c.banner,
      (SELECT group_concat(s.name, '; ') FROM (SELECT name FROM sub_categories WHERE category_id = c.id ORDER BY sort, id) s) AS sub_names,
      (SELECT count(*) FROM sub_categories s WHERE s.category_id = c.id) AS subs,
      (SELECT count(DISTINCT pp.product_id) FROM product_places pp JOIN sub_categories s ON s.id = pp.sub_category_id WHERE s.category_id = c.id) AS products
    FROM categories c ORDER BY c.sort, c.id`),
});

export const actions = {
  // Swap a category with its neighbour, then renumber 1, 2, 3… so the order has no ties.
  move: async ({ request }) => {
    const form = await request.formData();
    const ids = all<{ id: string }>('SELECT id FROM categories ORDER BY sort, id').map((c) => c.id);
    const i = ids.indexOf(String(form.get('id')));
    const j = i + (form.get('dir') === 'up' ? -1 : 1);
    if (i < 0 || j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    transaction(() => ids.forEach((id, n) => run('UPDATE categories SET sort = ? WHERE id = ?', n + 1, id)));
  },
};
