import { categories, type Category, type Product, type SubCategory } from '#lib/catalog.ts';
import { error } from '@sveltejs/kit';
import type { EntryGenerator, PageLoad } from './$types';

// /products/<category>, /products/<category>/<sub category>, and /products/<category>/<sub category>/<product>
// for every place a product is listed.
export const entries: EntryGenerator = () =>
  categories.flatMap((c) => [
    { path: c.slug },
    ...c.subCategories.flatMap((s) => [{ path: `${c.slug}/${s.slug}` }, ...s.products.map((p) => ({ path: `${c.slug}/${s.slug}/${p.slug}` }))]),
  ]);

// One JSON file per product, so a product page loads only its own product.
const files = import.meta.glob<Product>('/src/lib/cms/products/*.json', { import: 'default' });

export const load: PageLoad = async ({ params }): Promise<{ category: Category; sub?: SubCategory; product?: Product }> => {
  const [c, s, p, ...rest] = params.path.split('/');
  const category = categories.find((x) => x.slug === c);
  const sub = s ? category?.subCategories.find((x) => x.slug === s) : undefined;
  if (!category || (s && !sub) || rest.length) error(404, 'Not found');
  if (!p) return { category, sub };
  if (!sub?.products.some((x) => x.slug === p)) error(404, 'Product not found');
  return { category, sub, product: await files[`/src/lib/cms/products/${p}.json`]() };
};
