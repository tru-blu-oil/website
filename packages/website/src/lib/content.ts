// Product data lives in content/*.json (pulled from Directus with `pnpm cms:pull`):
//   categories, sub-categories, products, and product-matrix, which places products under a
//   category and optionally a sub category. Text fields are HTML.
// Images and PDFs live in content/, named by convention:
//   content/products/<code>.png|jpg|jpeg|webp   product image
//   content/products/<code>.pdf                  safety data sheet
//   content/products/<code>--<label>.pdf         any other document, e.g. <code>--flyer.pdf
//   content/categories/<slug>.jpg|png|webp       category banner, also used by everything under it
//   content/site/<name>.png|jpg|webp             site images: logo, favicon, titlebar, card-certified, slide-NN
import categoriesJson from '../../content/categories.json';
import matrixJson from '../../content/product-matrix.json';
import productsJson from '../../content/products.json';
import subCategoriesJson from '../../content/sub-categories.json';

type Listed = { slug: string; name: string; sort_order?: number; intro?: string };
export type Category = Listed;
export type SubCategory = Listed;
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
export type MatrixRow = { category: string; sub_category?: string; product?: string; sort_order?: number };

export const categories = categoriesJson as Category[];
export const subCategories = subCategoriesJson as SubCategory[];
export const products = productsJson as Product[];
const matrix = matrixJson as MatrixRow[];

// Fail the build with a readable message if a product-matrix row points at something that doesn't exist.
const badRows = matrix.flatMap((r, i) => {
  const missing = [
    !categories.some((c) => c.slug === r.category) && `category "${r.category}"`,
    r.sub_category && !subCategories.some((s) => s.slug === r.sub_category) && `sub_category "${r.sub_category}"`,
    r.product && !products.some((p) => p.code === r.product) && `product "${r.product}"`,
  ].filter(Boolean);
  return missing.length ? [`  row ${i + 1}: no ${missing.join(', no ')}`] : [];
});
if (badRows.length) throw new Error(`content/product-matrix.json refers to things that don't exist:\n${badRows.join('\n')}`);

const find = <T extends Listed>(list: T[], slug?: string) => list.find((x) => x.slug === slug);
const bySort = (a: Listed, b: Listed) => (a.sort_order ?? Infinity) - (b.sort_order ?? Infinity) || a.name.localeCompare(b.name);
const distinct = <T>(xs: (T | undefined)[]) => [...new Set(xs)].filter((x): x is T => x != null);

export const topCategories = () => [...categories].sort(bySort);

/** A place in the hierarchy: a category, optionally narrowed to a sub category. */
export type Place = { category: Category; sub?: SubCategory };

/** Resolve URL segments like ['automotive', 'petrol-engine-oil']. */
export function resolvePlace([c, s, ...rest]: string[]): Place | undefined {
  const category = find(categories, c);
  if (!category || rest.length) return;
  if (!s) return { category };
  const sub = find(subCategories, s);
  if (sub && matrix.some((r) => r.category === c && r.sub_category === s)) return { category, sub };
}

export const placePath = (p: Place) => [p.category.slug, p.sub?.slug].filter(Boolean).join('/');

export type ListItem = { sub: SubCategory; product?: undefined } | { product: Product; sub?: undefined };

/**
 * What is listed directly under a place, in order. Sub categories are ordered by their sort_order,
 * products by their matrix row's sort_order; on a category page the two share one sequence, so a
 * product with sort_order 150 sits between sub categories 100 and 200.
 */
export function listing(p: Place): ListItem[] {
  const rows = matrix.filter((r) => r.category === p.category.slug);
  const subs = p.sub ? [] : distinct(rows.map((r) => r.sub_category)).map((s) => find(subCategories, s)!);
  const placed = rows.filter((r) => r.product && r.sub_category === p.sub?.slug);
  const items = [
    ...subs.map((sub) => ({ item: { sub }, order: sub.sort_order, name: sub.name })),
    ...placed.map((r) => {
      const product = products.find((x) => x.code === r.product)!;
      return { item: { product }, order: r.sort_order, name: product.name };
    }),
  ];
  return items.sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity) || a.name.localeCompare(b.name)).map((x) => x.item);
}

/** Every listing page, for prerendering. */
export const allPlacePaths = () => distinct(matrix.flatMap((r) => [r.category, r.sub_category && `${r.category}/${r.sub_category}`]));

/** The first place a product is listed, used for its breadcrumbs and banner. */
export function productPlace(p: Product): Place | undefined {
  const r = matrix.find((r) => r.product === p.code);
  return r && resolvePlace([r.category, r.sub_category].filter((s) => s != null));
}

const files = import.meta.glob('/content/{products,categories,site}/*', {
  query: '?url',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const IMAGE = /\.(png|jpe?g|webp|gif|svg|avif)$/i;
const fileName = (path: string) => path.slice(path.lastIndexOf('/') + 1);
const filesIn = (dir: string) =>
  Object.entries(files)
    .filter(([path]) => path.startsWith(`/content/${dir}/`))
    .map(([path, url]) => ({ name: fileName(path), url }));

const imageFor = (dir: string, key: string) => filesIn(dir).find((f) => IMAGE.test(f.name) && f.name.replace(IMAGE, '') === key)?.url;

export const siteImage = (name: string) => imageFor('site', name);
export const productImage = (p: Product) => imageFor('products', p.code);
export const categoryBanner = (c?: Category) => (c ? imageFor('categories', c.slug) : undefined);
/** Home page slider images: content/site/slide-01.jpg, slide-02.jpg … in name order. */
export const slides = () =>
  filesIn('site')
    .filter((f) => f.name.startsWith('slide-'))
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((f) => f.url);

export function productDocuments(p: Product) {
  const sds = `${p.code}.pdf`;
  return filesIn('products')
    .filter((f) => f.name === sds || (f.name.startsWith(`${p.code}--`) && f.name.endsWith('.pdf')))
    .sort((a, b) => Number(b.name === sds) - Number(a.name === sds) || a.name.localeCompare(b.name))
    .map((f) => ({
      url: f.url,
      label: f.name === sds ? `Material Safety Data Sheet – ${p.name}` : f.name.slice(p.code.length + 2, -4).replace(/[-_]+/g, ' '),
    }));
}

/** Every place a product is listed, in matrix order. */
export const productPlaces = (p: Product): Place[] =>
  matrix
    .filter((r) => r.product === p.code)
    .map((r) => resolvePlace([r.category, r.sub_category].filter((s) => s != null)))
    .filter((x): x is Place => !!x);

/** Products listed directly in a place (a sub category, or a category with no sub category). */
export const productsIn = (p: Place) => listing(p).flatMap((i) => (i.product ? [i.product] : []));

/** How many distinct products are listed anywhere under a category. */
export const productCount = (c: Category) => new Set(matrix.filter((r) => r.category === c.slug && r.product).map((r) => r.product)).size;

/** Other products from the product's first place, for "related products". */
export function relatedProducts(p: Product, limit = 4) {
  const place = productPlace(p);
  return place
    ? productsIn(place)
        .filter((x) => x.code !== p.code)
        .slice(0, limit)
    : [];
}
