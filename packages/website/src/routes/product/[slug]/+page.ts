import { products, type Product } from '#lib/catalog.ts';
import { error } from '@sveltejs/kit';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = () => products.map((p) => ({ slug: p.slug }));

// One JSON file per product, so a page loads only its own product.
const files = import.meta.glob<Product>('/src/lib/cms/products/*.json', { import: 'default' });

export const load: PageLoad = async ({ params }) => {
  const file = files[`/src/lib/cms/products/${params.slug}.json`];
  if (!file) error(404, 'Product not found');
  return { product: await file() };
};
