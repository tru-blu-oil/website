import { all } from '#lib/server/db.ts';

export const load = () => ({
  products: all<{ id: string; name: string; slug: string; image: string | null; msds: string | null; is_flagship: number; places: string | null; category_slugs: string | null }>(`
    SELECT p.id, p.name, p.slug, p.image, p.msds, p.is_flagship,
      group_concat(c.name || ' › ' || s.name, '; ') AS places, group_concat(c.slug) AS category_slugs
    FROM skus p
    LEFT JOIN sku_listed_under pp ON pp.sku_id = p.id
    LEFT JOIN sub_categories s ON s.id = pp.sub_category_id
    LEFT JOIN categories c ON c.id = s.category_id
    GROUP BY p.id ORDER BY p.name COLLATE NOCASE`),
  categories: all<{ id: string; name: string; slug: string }>('SELECT id, name, slug FROM categories ORDER BY sort, id'),
});
