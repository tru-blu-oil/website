// Product data lives in flat files in the repository's cms/ folder (edited by hand, no CMS):
//   cms/product-categories/NN-<slug>/data.yaml   name, slug and its sub categories (in display order);
//                                                 NN sets the category order
//   cms/product-categories/NN-<slug>/banner.*     category banner, also used by everything under it
//   cms/product-categories/NN-<slug>/tile.*       optional 4:3 crop for the category's tile (else the banner)
//   cms/products/<slug>/data.yaml                name, slug, isFlagship, listedUnder (category/sub paths)
//   cms/products/<slug>/<section>.md              text sections in Markdown: description, applications, benefits,
//                                                 specifications, packaging, more (leave a file out to skip it)
//   cms/products/<slug>/image.*                   product image
//   cms/products/<slug>/msds.pdf                  safety data sheet
//   cms/products/<slug>/<label>.pdf               any other document, e.g. flyer.pdf
//   content/site/<name>.png|jpg|webp              site images: logo, favicon, titlebar, card-certified, slide-NN
// Any file in a cms/ folder may start with a number to set the order it's listed in, e.g.
// 01-data.yaml or 04-description.md: it's read as data.yaml or description.md. data.yml works too.
import { marked } from 'marked';
import { parse } from 'yaml';

type Listed = {
  /** Unique: the slug for a category, "category/sub" for a sub category. */
  id: string;
  name: string;
  slug: string;
  /** Position in its list, from the folder prefix or the order in the file. */
  order: number;
};
export type Category = Listed & { /** Folder, for its banner image. */ dir: string };
export type SubCategory = Listed & { /** The category's id. */ category: string };
export type Product = {
  /** The product's folder name; also its slug. */
  id: string;
  name: string;
  slug: string;
  /** Flagship products are listed first. */
  isFlagship?: boolean;
  /** Where it is listed, as "category/sub" paths. */
  listedUnder: string[];
  description?: string;
  applications?: string;
  benefits?: string;
  specifications?: string;
  packaging?: string;
  more?: string;
};

/** Re-key glob results by folder and file name without its "NN-" prefix (and .yml as .yaml). */
const clashingFiles: string[] = [];
const unprefixed = <T>(files: Record<string, T>) => {
  const out: Record<string, T> = {};
  for (const [path, value] of Object.entries(files)) {
    const slash = path.lastIndexOf('/');
    const key = `${path.slice(0, slash)}/${path
      .slice(slash + 1)
      .replace(/^\d+-/, '')
      .replace(/\.yml$/, '.yaml')}`;
    if (key in out) clashingFiles.push(`  ${key.replace(/^(\.\.\/)+/, '')}: two files in that folder have this name`);
    out[key] = value;
  }
  return out;
};
const yamlFiles = (files: Record<string, string>) =>
  Object.entries(unprefixed(files))
    .filter(([path]) => path.endsWith('/data.yaml'))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([path, text]) => ({ dir: path.split('/').at(-2)!, data: parse(text) }));
const categoryFiles = yamlFiles(import.meta.glob('../../../../cms/product-categories/*/*.{yaml,yml}', { query: '?raw', import: 'default', eager: true }));
const sectionFiles = unprefixed(import.meta.glob('../../../../cms/products/*/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>);
const SECTIONS = ['description', 'applications', 'benefits', 'specifications', 'packaging', 'more'] as const;
const sectionsOf = (dir: string) =>
  Object.fromEntries(
    SECTIONS.flatMap((k) => {
      const md = sectionFiles[`../../../../cms/products/${dir}/${k}.md`]?.trim();
      return md ? [[k, marked.parse(md, { async: false })]] : [];
    })
  );
const productFiles = yamlFiles(import.meta.glob('../../../../cms/products/*/*.{yaml,yml}', { query: '?raw', import: 'default', eager: true }));

type CategoryFile = { name: string; slug: string; subCategories?: { name: string; slug: string }[] };
export const categories: Category[] = categoryFiles.map(({ dir, data }, order) => ({ id: data.slug, name: data.name, slug: data.slug, order, dir }));
export const subCategories: SubCategory[] = categoryFiles.flatMap(({ data }: { data: CategoryFile }) =>
  (data.subCategories ?? []).map((x, order) => ({ id: `${data.slug}/${x.slug}`, name: x.name, slug: x.slug, order, category: data.slug }))
);
export const products: Product[] = productFiles.map(({ dir, data }) => ({ ...data, ...sectionsOf(dir), id: dir, listedUnder: data.listedUnder ?? [] }));

// Fail the build with a readable message if the files disagree with each other.
const dupes = (xs: string[]) => xs.filter((x, i) => xs.indexOf(x) !== i);
const problems = [
  ...clashingFiles,
  ...dupes(categories.map((c) => c.slug)).map((x) => `  two categories use the slug "${x}"`),
  ...dupes(subCategories.map((s) => s.id)).map((x) => `  two sub categories use "${x}"`),
  ...dupes(products.map((p) => p.slug)).map((x) => `  two products use the slug "${x}"`),
  ...products.filter((p) => p.slug !== p.id).map((p) => `  cms/products/${p.id}: slug "${p.slug}" doesn't match the folder name`),
  ...products.flatMap((p) => p.listedUnder.filter((x) => !subCategories.some((s) => s.id === x)).map((x) => `  cms/products/${p.id}: no sub category "${x}"`)),
];
if (problems.length) throw new Error(`cms/ has problems:\n${problems.join('\n')}`);

/** The sub categories a category lists, in file order. */
const subsOf = (c: Category) => subCategories.filter((x) => x.category === c.id);
const byOrder = (a: Listed, b: Listed) => a.order - b.order;

export const topCategories = () => [...categories].sort(byOrder);

/** A place in the hierarchy: a category, optionally narrowed to a sub category. */
export type Place = { category: Category; sub?: SubCategory };

/** Resolve URL segments like ['automotive', 'petrol-engine-oil']. */
export function resolvePlace([c, s, ...rest]: string[]): Place | undefined {
  const category = categories.find((x) => x.slug === c);
  if (!category || rest.length) return;
  if (!s) return { category };
  const sub = subsOf(category).find((x) => x.slug === s);
  if (sub) return { category, sub };
}

export const placePath = (p: Place) => [p.category.slug, p.sub?.slug].filter(Boolean).join('/');

export type ListItem = { sub: SubCategory; product?: undefined } | { product: Product; sub?: undefined };

/**
 * What is listed directly under a place: sub categories first, in file order, then products,
 * flagship ones first, then by name.
 */
export function listing(p: Place): ListItem[] {
  const subs = p.sub ? [] : subsOf(p.category);
  const placed = p.sub ? products.filter((x) => x.listedUnder.includes(p.sub!.id)) : [];
  return [
    ...subs.map((sub) => ({ sub })),
    ...placed.sort((a, b) => Number(!!b.isFlagship) - Number(!!a.isFlagship) || a.name.localeCompare(b.name)).map((product) => ({ product })),
  ];
}

/** Every listing page, for prerendering. */
export const allPlacePaths = () => categories.flatMap((category) => [placePath({ category }), ...subsOf(category).map((sub) => placePath({ category, sub }))]);

/** The product's main place (the first of productPlaces), used for its breadcrumbs and banner. */
export const productPlace = (p: Product): Place | undefined => productPlaces(p)[0];

const files = unprefixed({
  ...import.meta.glob('../../../../cms/{products,product-categories}/*/*.{png,jpg,jpeg,webp,gif,svg,avif,pdf}', {
    query: '?url',
    import: 'default',
    eager: true,
  }),
  ...import.meta.glob('/content/site/*', { query: '?url', import: 'default', eager: true }),
} as Record<string, string>);
if (clashingFiles.length) throw new Error(`cms/ has problems:\n${clashingFiles.join('\n')}`);

const IMAGE = /\.(png|jpe?g|webp|gif|svg|avif)$/i;
/** Files in a folder, e.g. "products/303-spray-lube" or "site". */
const filesIn = (dir: string) =>
  Object.entries(files)
    .filter(([path]) => path.slice(0, path.lastIndexOf('/')).endsWith(`/${dir}`))
    .map(([path, url]) => ({ name: path.slice(path.lastIndexOf('/') + 1), url }));

const imageFor = (dir: string, key: string) => filesIn(dir).find((f) => IMAGE.test(f.name) && f.name.replace(IMAGE, '') === key)?.url;

export const siteImage = (name: string) => imageFor('site', name);
export const productImage = (p: Product) => imageFor(`products/${p.id}`, 'image');
export const categoryBanner = (c?: Category) => (c ? imageFor(`product-categories/${c.dir}`, 'banner') : undefined);
export const categoryTile = (c: Category) => imageFor(`product-categories/${c.dir}`, 'tile') ?? categoryBanner(c);
/** Home page slider images: content/site/slide-01.jpg, slide-02.jpg … in name order. */
export const slides = () =>
  filesIn('site')
    .filter((f) => f.name.startsWith('slide-'))
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((f) => f.url);

export function productDocuments(p: Product) {
  return filesIn(`products/${p.id}`)
    .filter((f) => f.name.endsWith('.pdf'))
    .sort((a, b) => Number(b.name === 'msds.pdf') - Number(a.name === 'msds.pdf') || a.name.localeCompare(b.name))
    .map((f) => ({
      url: f.url,
      label: f.name === 'msds.pdf' ? `Material Safety Data Sheet – ${p.name}` : f.name.slice(0, -4).replace(/[-_]+/g, ' '),
    }));
}

/** Every place a product is listed, in category then sub category order. */
export const productPlaces = (p: Product): Place[] =>
  p.listedUnder
    .map((id) => subCategories.find((s) => s.id === id)!)
    .map((sub) => ({ category: categories.find((c) => c.id === sub.category)!, sub }))
    .sort((a, b) => byOrder(a.category, b.category) || byOrder(a.sub, b.sub));

/** Products listed directly in a place (a sub category, or a category with no sub category). */
export const productsIn = (p: Place) => listing(p).flatMap((i) => (i.product ? [i.product] : []));

/** How many distinct products are listed anywhere under a category. */
export const productCount = (c: Category) => products.filter((p) => p.listedUnder.some((x) => x.startsWith(`${c.slug}/`))).length;

/** Other products from the product's first place, for "related products". */
export function relatedProducts(p: Product, limit = 4) {
  const place = productPlace(p);
  return place
    ? productsIn(place)
        .filter((x) => x.id !== p.id)
        .slice(0, limit)
    : [];
}
