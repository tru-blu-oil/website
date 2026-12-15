// Converts the hand-edited files in cms/ into what the website reads:
//   packages/website/src/lib/cms/categories.json      every category, sub category and product card, in order
//   packages/website/src/lib/cms/products.json        every product card, for search and counts
//   packages/website/src/lib/cms/products/<slug>.json one product page each
//   packages/website/src/lib/cms/site.json            business details and site images
//   packages/website/src/lib/cms/about.json           the About page text and its sub pages, in order
//   packages/website/src/lib/cms/toll-blending.json   the Toll Blending page text
//   packages/website/src/lib/cms/products-page.json   the Products page text
//   packages/website/src/lib/cms/contact.json         the Contact page text
//   packages/website/src/lib/cms/home.json            the home page text and slideshow
//   packages/website/src/lib/cms/icons.json           the drawings of the icons those pages use
//   packages/website/static/files/…                   every image and PDF those point to
//   packages/website/static/sitemap.xml, robots.txt   every page, for search engines
// Run with `pnpm cms` (or `pnpm dev`, which reruns it when cms/ changes). Stops with a list of
// problems if the files disagree with each other, and writes nothing.
import { marked } from 'marked';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import sharp from 'sharp';
import { parse } from 'yaml';
import {
  type About,
  type AboutPage,
  type Category,
  type Contact,
  type Home,
  type IconDrawings,
  type Place,
  type Product,
  type ProductCard,
  type ProductIndex,
  type ProductsPage,
  type Site,
  type Slide,
  type TollBlending,
} from './types.ts';

const root = path.resolve(import.meta.dirname, '../../..');
const src = path.join(root, 'cms');
// Every Lucide icon, by name: its file names in the lucide package are the names cms/ uses.
const lucideIcons = path.join(path.dirname(createRequire(import.meta.url).resolve('lucide/package.json')), 'dist/esm/icons');
const ICON_NAMES = new Set(
  fs
    .readdirSync(lucideIcons)
    .filter((f) => f.endsWith('.mjs'))
    .map((f) => f.slice(0, -4))
);
const usedIcons = new Set<string>();
/** Checks an icon name and remembers it, so icons.json holds just the icons the pages use. */
const checkIcon = (where: string, icon: string) =>
  ICON_NAMES.has(icon) ? usedIcons.add(icon) : problems.push(`${where}: "${icon}" isn't a Lucide icon name (see lucide.dev/icons)`);

const jsonOut = path.join(root, 'packages/website/src/lib/cms');
const filesOut = path.join(root, 'packages/website/static/files');

const SECTIONS = [
  ['description', 'Description'],
  ['applications', 'Applications'],
  ['benefits', 'Benefits'],
  ['specifications', 'Specifications'],
  ['packaging', 'Packaging'],
] as const;
const IMAGE = /\.(png|jpe?g|webp|gif|svg|avif)$/i;

const problems: string[] = [];

/** A folder's files by name without any "NN-" prefix (and .yml read as .yaml). */
function folder(dir: string) {
  const files = new Map<string, string>();
  for (const name of fs.readdirSync(dir).sort()) {
    if (name.startsWith('.')) continue;
    const bare = name.replace(/^\d+-/, '').replace(/\.yml$/, '.yaml');
    if (files.has(bare)) problems.push(`${path.relative(root, dir)}: two files are named "${bare}"`);
    files.set(bare, path.join(dir, name));
  }
  return files;
}
const subfolders = (dir: string) =>
  fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();
/** A cms/ folder by path, each part with or without its number ("01-products/skus" for 'products/skus'). */
const section = (name: string) =>
  name.split('/').reduce((parent, part) => {
    const dir = subfolders(parent).find((d) => d.replace(/^\d+-/, '') === part);
    if (!dir) throw new Error(`${path.relative(root, parent)} has no ${part} folder`);
    return path.join(parent, dir);
  }, src);
const [siteDir, homeDir, productsPageDir, categoriesDir, productsDir, tollDir, aboutDir, contactDir] = [
  'site',
  'home',
  'products',
  'products/categories',
  'products/skus',
  'toll-blending',
  'about',
  'contact',
].map(section);
const rel = (dir: string) => path.relative(root, dir);
const readYaml = (file?: string) => (file ? parse(fs.readFileSync(file, 'utf8')) : undefined);
/** A page description from HTML or plain text: whole sentences up to about 160 characters. */
const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", nbsp: ' ' };
const plain = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_, e: string) => ENTITIES[e])
    .replace(/\s+/g, ' ')
    .trim();
const summary = (html: string) => {
  // Headings are left out unless the text is nothing but headings.
  const text = plain(html.replace(/<h[1-6][^>]*>.*?<\/h[1-6]>/gs, ' ')) || plain(html);
  if (text.length <= 160) return text;
  let out = '';
  for (const s of text.match(/[^.!?]+[.!?]+(\s|$)/g) ?? []) {
    if ((out + s).trim().length > 160) break;
    out += s;
  }
  return out.trim().length >= 60 ? out.trim() : text.slice(0, 157).replace(/\s+\S*$/, '') + '…';
};
const findImage = (files: Map<string, string>, base: string) => [...files.entries()].find(([n]) => IMAGE.test(n) && n.replace(IMAGE, '') === base)?.[1];

/** Files to copy into the site: [source, path under static/files]. */
const copies: [string, string][] = [];
const publish = (from: string | undefined, to: string) => {
  if (!from) return undefined;
  copies.push([from, to]);
  return `files/${to}`;
};

// Categories and their sub categories, in display order.
type CategoryFile = { label: string; name: string; slug: string; description?: string; subCategories?: { name: string; slug: string; description?: string }[] };
const categories = subfolders(path.join(categoriesDir)).flatMap((dir) => {
  const files = folder(path.join(categoriesDir, dir));
  const data: CategoryFile | undefined = readYaml(files.get('data.yaml'));
  if (!data) return (problems.push(`${rel(categoriesDir)}/${dir}: no data.yaml`), []);
  const ext = (f?: string) => (f ? path.extname(f).toLowerCase() : '');
  const banner = findImage(files, 'banner');
  const tile = findImage(files, 'tile');
  return [
    {
      ...data,
      subCategories: data.subCategories ?? [],
      banner: publish(banner, `categories/${data.slug}-banner${ext(banner)}`),
      tile: publish(tile, `categories/${data.slug}-tile${ext(tile)}`) ?? publish(banner, `categories/${data.slug}-banner${ext(banner)}`),
    },
  ];
});
const subIds = categories.flatMap((c) => c.subCategories.map((s) => `${c.slug}/${s.slug}`));

// Products.
type ProductFile = { name: string; slug: string; description?: string; isFlagship?: boolean; listedUnder?: string[] };
const products = subfolders(path.join(productsDir)).flatMap((dir) => {
  const files = folder(path.join(productsDir, dir));
  const data: ProductFile | undefined = readYaml(files.get('data.yaml'));
  if (!data) return (problems.push(`${rel(productsDir)}/${dir}: no data.yaml`), []);
  if (data.slug !== dir) problems.push(`${rel(productsDir)}/${dir}: slug "${data.slug}" doesn't match the folder name`);
  const listedUnder = data.listedUnder ?? [];
  for (const x of listedUnder) if (!subIds.includes(x)) problems.push(`${rel(productsDir)}/${dir}: no sub category "${x}"`);

  const markdown = (name: string) => {
    const text = files.has(`${name}.md`) ? fs.readFileSync(files.get(`${name}.md`)!, 'utf8').trim() : '';
    return text ? marked.parse(text, { async: false }) : undefined;
  };
  const image = findImage(files, 'image');
  const pdfs = [...files.keys()].filter((n) => n.endsWith('.pdf')).sort((a, b) => Number(b === 'msds.pdf') - Number(a === 'msds.pdf') || a.localeCompare(b));
  if (!listedUnder.length) problems.push(`${rel(productsDir)}/${dir}: isn't listed under any sub category, so it has no page`);
  const card: ProductCard = {
    name: data.name,
    slug: data.slug,
    place: [...listedUnder].sort((a, b) => subIds.indexOf(a) - subIds.indexOf(b))[0] ?? '',
    image: publish(image, `products/${data.slug}${image ? path.extname(image).toLowerCase() : ''}`),
  };
  const sections = SECTIONS.flatMap(([id, label]) => {
    const html = markdown(id);
    return html ? [{ id, label, html }] : [];
  });
  const intro = sections.find((s) => s.id === 'description')?.html;
  return [
    {
      card,
      description: data.description ?? (intro ? summary(intro) : `${data.name} from Tru-Blu Oil.`),
      isFlagship: !!data.isFlagship,
      listedUnder,
      sections,
      more: markdown('more'),
      documents: pdfs.map((n) => ({
        label: n === 'msds.pdf' ? `Material Safety Data Sheet – ${data.name}` : n.slice(0, -4).replace(/[-_]+/g, ' '),
        url: publish(files.get(n), `products/${data.slug}-${n}`)!,
      })),
    },
  ];
});

// Site: business details and images.
type SiteFile = Omit<Site, 'phoneHref' | 'mapUrl' | 'logo' | 'favicon' | 'banner' | 'certified'>;
const siteFiles = folder(path.join(siteDir));
const siteData: SiteFile | undefined = readYaml(siteFiles.get('data.yaml'));
if (!siteData) problems.push(`${rel(siteDir)}: no data.yaml`);
else {
  if (!siteData.address?.mapSearch) problems.push(`${rel(siteDir)}: no address mapSearch in data.yaml`);
  if (!siteData.name) problems.push(`${rel(siteDir)}: no name in data.yaml`);
  if (!/^https:\/\/[^\s]+[^/]$/.test(siteData.url ?? '')) problems.push(`${rel(siteDir)}: url should be the site's https:// address, without a slash at the end`);
}
const siteImage = (name: string) => {
  const file = findImage(siteFiles, name);
  if (!file) problems.push(`${rel(siteDir)}: no ${name} image`);
  return publish(file, `site/${name}${file ? path.extname(file).toLowerCase() : ''}`) ?? '';
};
const siteImages = { logo: siteImage('logo'), favicon: siteImage('favicon'), banner: siteImage('banner'), certified: siteImage('certified') };
const slidesDir = path.join(homeDir, 'slides');
const slideFiles = fs
  .readdirSync(slidesDir)
  .filter((n) => IMAGE.test(n))
  .sort();

// About pages, in folder order. Their PDFs are listed (with a label) in data.yaml.
type AboutFile = { label: string; title: string; slug: string; description?: string; documents?: { file: string; label: string }[] };
const about = subfolders(path.join(aboutDir)).flatMap((dir): AboutPage[] => {
  const files = folder(path.join(aboutDir, dir));
  const data: AboutFile | undefined = readYaml(files.get('data.yaml'));
  if (!data) return (problems.push(`${rel(aboutDir)}/${dir}: no data.yaml`), []);
  const docs = (data.documents ?? []).map((d) => ({ ...d, file: d.file.replace(/^\d+-/, '') }));
  for (const d of docs) if (!files.has(d.file)) problems.push(`${rel(aboutDir)}/${dir}: no file "${d.file}" (listed in data.yaml)`);
  for (const n of files.keys()) if (n.endsWith('.pdf') && !docs.some((d) => d.file === n)) problems.push(`${rel(aboutDir)}/${dir}: ${n} isn't listed under documents in data.yaml`);
  const text = files.has('content.md') ? fs.readFileSync(files.get('content.md')!, 'utf8').trim() : '';
  const html = marked.parse(text, { async: false });
  return [
    {
      label: data.label,
      title: data.title,
      slug: data.slug,
      description: data.description ?? (summary(html) || data.title),
      html,
      documents: docs.filter((d) => files.has(d.file)).map((d) => ({ label: d.label, url: publish(files.get(d.file), `about/${data.slug}-${d.file}`)! })),
    },
  ];
});

// Home page. Its links name site paths, checked against the pages the site has.
type HomeFile = Omit<Home, 'slides' | 'facts' | 'description'> & { description?: string; facts: { value: string | number; label: string }[] };
const home: HomeFile | undefined = readYaml(folder(homeDir).get('data.yaml'));
if (!home) problems.push(`${rel(homeDir)}: no data.yaml`);
const sitePaths = () => [
  '/',
  '/products',
  '/toll-blending',
  '/about',
  '/contact',
  ...about.map((p) => `/about/${p.slug}`),
  ...subIds.flatMap((id) => [`/products/${id.split('/')[0]}`, `/products/${id}`]),
  ...products.flatMap((p) => p.listedUnder.map((id) => `/products/${id}/${p.card.slug}`)),
];
for (const c of home?.why.cards ?? []) checkIcon(rel(homeDir), c.icon);
for (const page of home ? [...home.why.cards.map((c) => c.page), home.quote.page] : [])
  if (!sitePaths().includes(page)) problems.push(`${rel(homeDir)}: page "${page}" isn't a page on the site`);

// Contact page.
const contact: (Omit<Contact, 'description'> & { description?: string }) | undefined = readYaml(folder(contactDir).get('data.yaml'));
if (!contact) problems.push(`${rel(contactDir)}: no data.yaml`);
const KINDS = ['phone', 'email', 'visit'];
for (const t of contact?.tiles ?? []) if (!KINDS.includes(t.kind)) problems.push(`${rel(contactDir)}: tile kind "${t.kind}" isn't one of ${KINDS.join(', ')}`);
for (const icon of contact ? [...contact.tiles.map((t) => t.icon), contact.tip.icon] : []) checkIcon(rel(contactDir), icon);

// Products page.
const productsPage: (Omit<ProductsPage, 'description'> & { description?: string }) | undefined = readYaml(folder(productsPageDir).get('data.yaml'));
if (!productsPage) problems.push(`${rel(productsPageDir)}: no data.yaml`);

// Toll Blending page.
const toll: (Omit<TollBlending, 'description'> & { description?: string }) | undefined = readYaml(folder(tollDir).get('data.yaml'));
if (!toll) problems.push(`${rel(tollDir)}: no data.yaml`);
for (const p of toll?.points ?? []) checkIcon(rel(tollDir), p.icon);

const dupes = (xs: string[]) => xs.filter((x, i) => xs.indexOf(x) !== i);
for (const x of dupes(categories.map((c) => c.slug))) problems.push(`two categories use the slug "${x}"`);
for (const x of dupes(subIds)) problems.push(`two sub categories use "${x}"`);
for (const x of dupes(products.map((p) => p.card.slug))) problems.push(`two products use the slug "${x}"`);
for (const x of dupes(about.map((p) => p.slug))) problems.push(`two About pages use the slug "${x}"`);
const aboutPage: (Omit<About, 'pages' | 'description'> & { description?: string }) | undefined = readYaml(folder(aboutDir).get('data.yaml'));
if (!aboutPage) problems.push(`${rel(aboutDir)}: no data.yaml`);
else if (!about.some((p) => p.slug === aboutPage.intro.page)) problems.push(`${rel(aboutDir)}: intro page "${aboutPage.intro.page}" isn't an About page`);
for (const l of aboutPage?.links.items ?? []) if (!about.some((p) => p.slug === l.page)) problems.push(`${rel(aboutDir)}: links page "${l.page}" isn't an About page`);
if (problems.length) {
  console.error(`cms/ has problems, nothing was written:\n${problems.map((p) => `  ${p}`).join('\n')}`);
  process.exit(1);
}

// Products in a sub category: flagship first, then by name.
const productsIn = (id: string) =>
  products.filter((p) => p.listedUnder.includes(id)).sort((a, b) => Number(b.isFlagship) - Number(a.isFlagship) || a.card.name.localeCompare(b.card.name));

const categoriesJson: Category[] = categories.map((c) => ({
  label: c.label,
  name: c.name,
  slug: c.slug,
  description: c.description ?? `${c.name} lubricants from Tru-Blu Oil: ${c.subCategories.map((s) => s.name).join(', ')}.`,
  banner: c.banner,
  tile: c.tile,
  productCount: products.filter((p) => p.listedUnder.some((x) => x.startsWith(`${c.slug}/`))).length,
  subCategories: c.subCategories.map((s) => {
    const list = productsIn(`${c.slug}/${s.slug}`).map((p) => p.card);
    const names = list.slice(0, 3).map((p) => p.name);
    return {
      name: s.name,
      slug: s.slug,
      description: s.description ?? `${s.name} – ${c.name} lubricants from Tru-Blu Oil${names.length ? `, including ${names.join(', ')}` : ''}.`,
      products: list,
    };
  }),
}));

const order = (id: string) => subIds.indexOf(id);
const placeOf = (id: string): Place => {
  const [c, s] = id.split('/');
  const category = categories.find((x) => x.slug === c)!;
  const sub = category.subCategories.find((x) => x.slug === s)!;
  return { category: { name: category.name, slug: category.slug }, sub: { name: sub.name, slug: sub.slug } };
};
const productJson = (p: (typeof products)[number]): Product => {
  const listed = [...p.listedUnder].sort((a, b) => order(a) - order(b));
  return {
    ...p.card,
    description: p.description,
    sections: p.sections,
    more: p.more,
    documents: p.documents,
    places: listed.map(placeOf),
  };
};

// Write everything fresh.
fs.rmSync(jsonOut, { recursive: true, force: true });
fs.rmSync(filesOut, { recursive: true, force: true });
fs.mkdirSync(path.join(jsonOut, 'products'), { recursive: true });
const write = (file: string, data: unknown) => fs.writeFileSync(path.join(jsonOut, file), JSON.stringify(data, null, 2) + '\n');
write('categories.json', categoriesJson);
write('products.json', products.map((p) => p.card) satisfies ProductIndex);
for (const p of products) write(`products/${p.card.slug}.json`, productJson(p));
write('site.json', {
  ...siteData!,
  phoneHref: `tel:${siteData!.phone.international.replace(/[^+\d]/g, '')}`,
  mapUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(siteData!.address.mapSearch)}`,
  ...siteImages,
} satisfies Site);
write('about.json', {
  ...aboutPage!,
  description: aboutPage!.description ?? summary(aboutPage!.intro.text),
  facts: aboutPage!.facts.map((f) => ({ ...f, value: String(f.value) })),
  pages: about,
} satisfies About);
write('toll-blending.json', { ...toll!, description: toll!.description ?? summary(toll!.intro) } satisfies TollBlending);
write('contact.json', { ...contact!, description: contact!.description ?? summary(contact!.intro) } satisfies Contact);
// Slides: the full photo, 640 and 1280 px wide copies for smaller screens, and a 32 px wide preview inlined in home.json.
const SLIDE_WIDTHS = [640, 1280];
const slides: Slide[] = [];
for (const n of slideFiles) {
  const from = path.join(slidesDir, n);
  const name = n.toLowerCase().replace(/\.[^.]+$/, '');
  const src = publish(from, `home/slides/${n.toLowerCase()}`)!;
  const sizes = [];
  for (const width of SLIDE_WIDTHS) {
    const to = `home/slides/${name}-${width}.jpg`;
    fs.mkdirSync(path.join(filesOut, 'home/slides'), { recursive: true });
    await sharp(from).resize({ width }).jpeg({ quality: 72, mozjpeg: true }).toFile(path.join(filesOut, to));
    sizes.push({ src: `files/${to}`, width });
  }
  const { width = 1920 } = await sharp(from).metadata();
  const preview = await sharp(from).resize({ width: 32 }).jpeg({ quality: 50 }).toBuffer();
  slides.push({ src, sizes: [...sizes, { src, width }], preview: `data:image/jpeg;base64,${preview.toString('base64')}` });
}

write(
  'icons.json',
  Object.fromEntries(await Promise.all([...usedIcons].sort().map(async (name) => [name, (await import(path.join(lucideIcons, `${name}.mjs`))).default]))) satisfies IconDrawings
);
write('home.json', {
  ...home!,
  description: home!.description ?? summary(home!.intro),
  facts: home!.facts.map((f) => ({ ...f, value: String(f.value).replaceAll('{count}', String(products.length)) })),
  slides,
} satisfies Home);
write('products-page.json', {
  ...productsPage!,
  label: productsPage!.label.replaceAll('{count}', String(products.length)),
  description: productsPage!.description ?? `Browse Tru-Blu Oil's ${products.length} lubricants by category, or search by product name.`,
} satisfies ProductsPage);
for (const [from, to] of copies) {
  fs.mkdirSync(path.dirname(path.join(filesOut, to)), { recursive: true });
  fs.copyFileSync(from, path.join(filesOut, to));
}
// Sitemap and robots.txt, for search engines.
const staticOut = path.dirname(filesOut);
// A product has a page in each place it's listed; only its first place's page (its main one) goes in the sitemap.
const otherCopies = new Set(products.flatMap((p) => p.listedUnder.filter((id) => id !== p.card.place).map((id) => `/products/${id}/${p.card.slug}`)));
const pageUrls = [...new Set(sitePaths())].filter((p) => !otherCopies.has(p)).map((p) => siteData!.url + (p === '/' ? '/' : p));
fs.writeFileSync(
  path.join(staticOut, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pageUrls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`
);
fs.writeFileSync(path.join(staticOut, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${siteData!.url}/sitemap.xml\n`);
console.log(`cms: ${categoriesJson.length} categories, ${products.length} products, ${about.length} About pages, ${new Set(copies.map((c) => c[1])).size} files`);
