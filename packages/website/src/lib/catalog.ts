// The product catalogue, as converted from cms/ by `pnpm cms` (see packages/cms).
import { asset, resolve } from '$app/paths';
import type { AssetPath } from '$app/types';
import type { Category, ProductIndex } from 'sync/types';
import categoriesJson from './cms/categories.json';
import productsJson from './cms/products.json';

export type { Category, Place, Product, ProductCard, SubCategory } from 'sync/types';

/** Every category in display order, with its sub categories and their product cards. */
export const categories = categoriesJson as Category[];
/** Every product card (name, slug, image), for search and counts. */
export const products = productsJson as ProductIndex;
/** A product's page in a place it's listed ("category/sub-category"); its first place, its main page, if none is given. */
export const productHref = (product: { slug: string; place: string }, place = product.place) => resolve('/products/[...path]', { path: `${place}/${product.slug}` });
/** The URL of an image or PDF the cms step published. */
export const fileUrl = (path?: string) => (path ? asset(path as AssetPath) : undefined);
