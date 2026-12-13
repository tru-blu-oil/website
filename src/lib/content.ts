// Product data lives in content/*.json (pulled from Directus with `npm run cms:pull`):
//   categories, sub-categories, specifications, products, and product-matrix, which places
//   products (and sub categories / specifications) under categories. Text fields are HTML.
// Images and PDFs live in content/, named by convention:
//   content/products/<code>.png|jpg|jpeg|webp   product image
//   content/products/<code>.pdf                  safety data sheet
//   content/products/<code>--<label>.pdf         any other document, e.g. <code>--flyer.pdf
//   content/categories/<slug>.jpg|png|webp       category banner, also used by everything under it
//   content/site/<name>.png|jpg|webp             site images: logo, hero, favicon, card-*
import categoriesJson from '../../content/categories.json';
import subCategoriesJson from '../../content/sub-categories.json';
import specificationsJson from '../../content/specifications.json';
import productsJson from '../../content/products.json';
import matrixJson from '../../content/product-matrix.json';

type Listed = { slug: string; name: string; sort?: number };
export type Category = Listed & { intro?: string };
export type SubCategory = Listed & { intro?: string };
export type Specification = Listed & { description?: string };
export type Product = {
	code: string;
	name: string;
	slug: string;
	description?: string;
	applications?: string;
	benefits?: string;
	spec_details?: string;
	packaging?: string;
	more?: string;
};
export type MatrixRow = {
	category: string;
	sub_category?: string;
	specification?: string;
	product?: string;
};

export const categories = categoriesJson as Category[];
export const subCategories = subCategoriesJson as SubCategory[];
export const specifications = specificationsJson as Specification[];
export const products = productsJson as Product[];
const matrix = matrixJson as MatrixRow[];

const find = <T extends Listed>(list: T[], slug?: string) => list.find((x) => x.slug === slug);
const bySort = (a: Listed, b: Listed) => (a.sort ?? 0) - (b.sort ?? 0);
const distinct = <T>(xs: (T | undefined)[]) => [...new Set(xs)].filter((x): x is T => x != null);

export const topCategories = () => [...categories].sort(bySort);

/** A place in the hierarchy: category, then optionally sub category, then optionally specification. */
export type Place = { category: Category; sub?: SubCategory; spec?: Specification };

/** Resolve URL segments like ['automotive', 'petrol-engine-oil', 'sx-max-sn-cf-series']. */
export function resolvePlace([c, ...rest]: string[]): Place | undefined {
	const category = find(categories, c);
	if (!category || rest.length > 2) return;
	const rows = matrix.filter((r) => r.category === c);
	const sub =
		rest.length && rows.some((r) => r.sub_category === rest[0])
			? find(subCategories, rest[0])
			: undefined;
	const specSlug = sub ? rest[1] : rest[0];
	const spec = specSlug ? find(specifications, specSlug) : undefined;
	if (rest.length !== (sub ? 1 : 0) + (spec ? 1 : 0)) return;
	if (spec && !rows.some((r) => r.specification === spec.slug && r.sub_category === sub?.slug))
		return;
	return { category, sub, spec };
}

export const placePath = (p: Place) =>
	[p.category.slug, p.sub?.slug, p.spec?.slug].filter(Boolean).join('/');

/** What is listed directly under a place: sub categories, then specifications, then products. */
export function listing(p: Place) {
	const rows = matrix.filter(
		(r) =>
			r.category === p.category.slug &&
			r.sub_category === p.sub?.slug &&
			(!p.spec || r.specification === p.spec.slug)
	);
	const inCategory = matrix.filter((r) => r.category === p.category.slug);
	return {
		subs:
			p.sub || p.spec
				? []
				: distinct(inCategory.map((r) => r.sub_category))
						.map((s) => find(subCategories, s)!)
						.sort(bySort),
		specs: p.spec
			? []
			: distinct(rows.map((r) => r.specification))
					.map((s) => find(specifications, s)!)
					.sort(bySort),
		products: distinct(rows.filter((r) => p.spec || !r.specification).map((r) => r.product))
			.map((code) => products.find((x) => x.code === code)!)
			.sort((a, b) => a.name.localeCompare(b.name))
	};
}

/** Every listing page, for prerendering. */
export const allPlacePaths = () =>
	distinct(
		matrix.flatMap((r) => [
			r.category,
			r.sub_category && `${r.category}/${r.sub_category}`,
			r.specification && [r.category, r.sub_category, r.specification].filter(Boolean).join('/')
		])
	);

/** The first place a product is listed, used for its breadcrumbs and banner. */
export function productPlace(p: Product): Place | undefined {
	const r = matrix.find((r) => r.product === p.code);
	return r && resolvePlace([r.category, r.sub_category, r.specification].filter((s) => s != null));
}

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
export const categoryBanner = (c?: Category) => (c ? imageFor('categories', c.slug) : undefined);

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
