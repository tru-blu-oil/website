// Product data lives in content/*.json (pulled from Directus with `npm run cms:pull`).
// Images and PDFs live in content/products and content/categories, named by convention:
//   content/products/<code>.png|jpg|jpeg|webp   product image
//   content/products/<code>.pdf                  safety data sheet
//   content/products/<code>--<label>.pdf         any other document, e.g. <code>--flyer.pdf
//   content/categories/<slug>.jpg|png|webp       category banner (falls back to the parent's)
//   content/site/<name>.png|jpg|webp             site images: logo, hero, card-products, card-certified, card-toll-blending
import { marked } from 'marked';
import categoriesJson from '../../content/categories.json';
import productsJson from '../../content/products.json';

export type Category = {
	slug: string;
	name: string;
	parent?: string;
	sort?: number;
	intro?: string;
};

export type Product = {
	code: string;
	name: string;
	slug: string;
	description?: string;
	applications?: string;
	benefits?: string;
	specifications?: string;
	packaging?: string;
	more?: string;
	categories: string[];
};

export const categories = categoriesJson as Category[];
export const products = productsJson as Product[];

const files = import.meta.glob('/content/{products,categories,site}/*', {
	query: '?url',
	import: 'default',
	eager: true
}) as Record<string, string>;

const IMAGE = /\.(png|jpe?g|webp)$/i;
const fileName = (path: string) => path.slice(path.lastIndexOf('/') + 1);
const filesIn = (dir: string) =>
	Object.entries(files)
		.filter(([path]) => path.startsWith(`/content/${dir}/`))
		.map(([path, url]) => ({ name: fileName(path), url }));

const imageFor = (dir: string, key: string) =>
	filesIn(dir).find((f) => IMAGE.test(f.name) && f.name.replace(IMAGE, '') === key)?.url;

export const siteImage = (name: string) => imageFor('site', name);
export const productImage = (p: Product) => imageFor('products', p.code);

export function productDocuments(p: Product) {
	return filesIn('products')
		.filter(
			(f) =>
				f.name === `${p.code}.pdf` || (f.name.startsWith(`${p.code}--`) && f.name.endsWith('.pdf'))
		)
		.map((f) => ({
			url: f.url,
			label:
				f.name === `${p.code}.pdf`
					? 'Safety Data Sheet'
					: f.name.slice(p.code.length + 2, -4).replace(/[-_]+/g, ' ')
		}))
		.sort((a, b) => (a.label === 'Safety Data Sheet' ? -1 : a.label.localeCompare(b.label)));
}

const bySort = (a: Category, b: Category) => (a.sort ?? 0) - (b.sort ?? 0);

export const getCategory = (slug: string) => categories.find((c) => c.slug === slug);
export const topCategories = () => categories.filter((c) => !c.parent).sort(bySort);
export const childCategories = (slug: string) =>
	categories.filter((c) => c.parent === slug).sort(bySort);
export const productsIn = (slug: string) =>
	products.filter((p) => p.categories.includes(slug)).sort((a, b) => a.name.localeCompare(b.name));

/** Category chain from the top level down to `slug`. */
export function categoryPath(slug: string | undefined): Category[] {
	const path: Category[] = [];
	for (
		let c = slug ? getCategory(slug) : undefined;
		c;
		c = c.parent ? getCategory(c.parent) : undefined
	) {
		path.unshift(c);
	}
	return path;
}

export function categoryBanner(slug: string): string | undefined {
	for (const c of categoryPath(slug).reverse()) {
		const url = imageFor('categories', c.slug);
		if (url) return url;
	}
}

// Content comes from our own CMS, so rendering its markdown as HTML is safe.
export const md = (text: string | undefined) =>
	text ? (marked.parse(text, { async: false }) as string) : '';
