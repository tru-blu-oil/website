import { categories, type Category, type Product, type SubCategory } from '#lib/catalog.ts';
import { error } from '@sveltejs/kit';
import type { EntryGenerator, PageLoad } from './$types';

// /products/<industry>, /products/<industry>/<sub category>, and /products/<industry>/<product> for each
// product listed in that industry (the converter makes sure a product and a sub category never share one).
export const entries: EntryGenerator = () =>
  [...new Set(categories.flatMap((c) => [c.slug, ...c.subCategories.flatMap((s) => [`${c.slug}/${s.slug}`, ...s.products.map((p) => `${c.slug}/${p.slug}`)])]))].map((path) => ({
    path,
  }));

// One JSON file per product, so a product page loads only its own product.
const files = import.meta.glob<Product>('/src/lib/cms/products/*.json', { import: 'default' });

export const load: PageLoad = async ({ params }): Promise<{ category: Category; sub?: SubCategory; product?: Product }> => {
  const [c, s, ...rest] = params.path.split('/');
  const category = categories.find((x) => x.slug === c);
  if (!category || rest.length) error(404, 'Not found');
  if (!s) return { category };
  const sub = category.subCategories.find((x) => x.slug === s);
  if (sub) return { category, sub };
  const product = await files[`/src/lib/cms/products/${s}.json`]?.();
  if (!product?.places.some((x) => x.category.slug === c)) error(404, 'Not found');
  return { category, product };
};
