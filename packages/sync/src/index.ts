// Reads the CMS database (packages/cms/data/cms.db) and writes what the website reads:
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
// Run with `pnpm sync` (part of `pnpm build`, `pnpm check` and `pnpm dev`). Stops with a list of problems if the
// content disagrees with itself, and writes nothing.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import sharp from 'sharp';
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
const dbFile = process.env.CMS_DB ?? path.join(root, 'packages/cms/data/cms.db');
if (!fs.existsSync(dbFile)) {
  console.error('There is no CMS database yet: run `pnpm cms:restore` to make it from content/.');
  process.exit(1);
}
const db = new DatabaseSync(dbFile, { readOnly: true });
const rows = <T>(sql: string, ...params: string[]) => db.prepare(sql).all(...params) as T[];
const setting = <T>(key: string) => {
  const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key) as { value: string } | undefined;
  if (!row) problems.push(`settings: no "${key}"`);
  return row ? (JSON.parse(row.value) as T) : undefined;
};

// Every Lucide icon, by name: its file names in the lucide package are the names the CMS uses.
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

// Everything is written to a staging folder first, then only changed files are copied into the website, so a
// running dev server never sees a file missing or half written (and a sync stopped part way changes nothing).
const websiteJson = path.join(root, 'packages/website/src/lib/cms');
const websiteStatic = path.join(root, 'packages/website/static');
// Staging folders left by a sync that was stopped part way (dev restarts it on every save) are cleared first.
for (const d of fs.readdirSync(path.join(root, 'node_modules'))) if (d.startsWith('.sync-')) fs.rmSync(path.join(root, 'node_modules', d), { recursive: true, force: true });
const staging = fs.mkdtempSync(path.join(root, 'node_modules/.sync-'));
const jsonOut = path.join(staging, 'json');
const filesOut = path.join(staging, 'static/files');

const SECTIONS = [
  ['description', 'Description'],
  ['applications', 'Applications'],
  ['benefits', 'Benefits'],
  ['specifications', 'Specifications'],
  ['packaging', 'Packaging'],
] as const;

const problems: string[] = [];

/** A page description from HTML or plain text: whole sentences up to about 160 characters. */
// The editor writes some characters as entities (&ldquo;, &deg;, &#8211;), so descriptions decode them.
const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  ldquo: '“',
  rdquo: '”',
  lsquo: '‘',
  rsquo: '’',
  ndash: '–',
  mdash: '—',
  hellip: '…',
  deg: '°',
  trade: '™',
  reg: '®',
  copy: '©',
};
const plain = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(#\d+|#x[\da-f]+|[a-z]+);/gi, (m, e: string) =>
      e[0] === '#' ? String.fromCodePoint(Number(e[1] === 'x' || e[1] === 'X' ? `0${e.slice(1)}` : e.slice(1))) : (ENTITIES[e] ?? m)
    )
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
/** Rich text, or undefined when the editor holds nothing. */
const html = (v: string | null) => (v && plain(v) ? v : undefined);

// Uploads, by id. Each one the site uses is written under static/files with a readable name.
type File = { name: string; type: string; data: Uint8Array };
const files = new Map(rows<File & { id: string }>('SELECT id, name, type, data FROM files').map((f) => [f.id, f]));
const ext = (id: string) => path.extname(files.get(id)!.name).toLowerCase();
/** A file name safe in a web address: "Flyer 2024.pdf" -> "flyer-2024.pdf". */
const safe = (name: string) => name.toLowerCase().replace(/[^a-z0-9.]+/g, '-');
const copies = new Map<string, string>(); // path under static/files -> file id
const publish = (id: string | null | undefined, to: (ext: string) => string) => {
  if (!id) return undefined;
  if (!files.has(id)) return (problems.push(`a missing file (${id}) is used`), undefined);
  const out = to(ext(id));
  copies.set(out, id);
  return `files/${out}`;
};

// Categories and their sub categories, in display order.
type CategoryRow = { id: string; label: string; name: string; slug: string; description: string | null; banner: string | null; tile: string | null };
type SubRow = { id: string; name: string; slug: string; description: string | null };
const categories = rows<CategoryRow>('SELECT * FROM categories ORDER BY sort, id').map((c) => {
  const banner = publish(c.banner, (e) => `categories/${c.slug}-banner${e}`);
  return {
    label: c.label,
    name: c.name,
    slug: c.slug,
    description: c.description ?? undefined,
    subCategories: rows<SubRow>('SELECT * FROM sub_categories WHERE category_id = ? ORDER BY sort, id', c.id).map((s) => ({
      id: s.id,
      name: s.name,
      slug: s.slug,
      description: s.description ?? undefined,
    })),
    banner,
    tile: publish(c.tile, (e) => `categories/${c.slug}-tile${e}`) ?? banner,
  };
});
const subIds = categories.flatMap((c) => c.subCategories.map((s) => `${c.slug}/${s.slug}`));
const placeOfSub = new Map(categories.flatMap((c) => c.subCategories.map((s) => [s.id, `${c.slug}/${s.slug}`])));

// Products.
type ProductRow = {
  id: string;
  name: string;
  slug: string;
  is_flagship: number;
  seo_description: string | null;
  image: string | null;
  msds: string | null;
  more: string | null;
} & Record<(typeof SECTIONS)[number][0], string | null>;
const products = rows<ProductRow>('SELECT * FROM products ORDER BY slug').map((p) => {
  const listedUnder = rows<{ sub_category_id: string }>('SELECT sub_category_id FROM product_places WHERE product_id = ?', p.id).map((r) => placeOfSub.get(r.sub_category_id)!);
  if (!listedUnder.length) problems.push(`product "${p.name}": isn't listed under any sub category, so it has no page`);
  const card: ProductCard = {
    name: p.name,
    slug: p.slug,
    place: [...listedUnder].sort((a, b) => subIds.indexOf(a) - subIds.indexOf(b))[0] ?? '',
    image: publish(p.image, (e) => `products/${p.slug}${e}`),
  };
  const sections = SECTIONS.flatMap(([id, label]) => {
    const h = html(p[id]);
    return h ? [{ id, label, html: h }] : [];
  });
  const intro = sections.find((s) => s.id === 'description')?.html;
  const docNames = new Set<string>();
  const documents = rows<{ label: string; file: string }>('SELECT label, file FROM product_documents WHERE product_id = ? ORDER BY sort, id', p.id).map((d) => {
    // Two downloads with the same file name get the second's id added, so neither overwrites the other.
    let name = safe(files.get(d.file)?.name ?? d.file);
    if (docNames.has(name) || name === 'msds.pdf') name = `${d.file}-${name}`;
    docNames.add(name);
    return { label: d.label, url: publish(d.file, () => `products/${p.slug}-${name}`)! };
  });
  const msds = publish(p.msds, () => `products/${p.slug}-msds.pdf`);
  return {
    card,
    description: p.seo_description ?? (intro ? summary(intro) : `${p.name} from Tru-Blu Oil.`),
    isFlagship: !!p.is_flagship,
    listedUnder,
    sections,
    more: html(p.more),
    documents: [...(msds ? [{ label: `Material Safety Data Sheet – ${p.name}`, url: msds }] : []), ...documents],
  };
});

// Site: business details and images (file ids in the CMS).
type SiteData = Omit<Site, 'phoneHref' | 'mapUrl' | 'logo' | 'favicon' | 'banner' | 'certified'> & Record<'logo' | 'favicon' | 'banner' | 'certified', string | null>;
const siteData = setting<SiteData>('site');
if (siteData) {
  if (!siteData.address?.mapSearch) problems.push('site: no address map search');
  if (!siteData.name) problems.push('site: no name');
  if (!/^https:\/\/[^\s]+[^/]$/.test(siteData.url ?? '')) problems.push("site: url should be the site's https:// address, without a slash at the end");
}
const siteImage = (key: 'logo' | 'favicon' | 'banner' | 'certified') => {
  const out = publish(siteData?.[key], (e) => `site/${key}${e}`);
  if (!out) problems.push(`site: no ${key} image`);
  return out ?? '';
};
const siteImages = { logo: siteImage('logo'), favicon: siteImage('favicon'), banner: siteImage('banner'), certified: siteImage('certified') };

// About pages, in order, each with its downloads.
type AboutRow = {
  id: string;
  label: string;
  title: string;
  slug: string;
  seo_description: string | null;
  content: string | null;
  card_title: string | null;
  card_text: string | null;
};
const aboutRows = rows<AboutRow>('SELECT * FROM about_pages ORDER BY sort, id');
const about = aboutRows.map((a): AboutPage => {
  const text = a.content ?? '';
  return {
    label: a.label,
    title: a.title,
    slug: a.slug,
    description: a.seo_description ?? (summary(text) || a.title),
    html: text,
    documents: rows<{ label: string; file: string }>('SELECT label, file FROM about_documents WHERE page_id = ? ORDER BY sort, id', a.id).flatMap((d) => {
      const url = publish(d.file, () => `about/${a.slug}-${safe(files.get(d.file)?.name ?? d.file)}`);
      return url ? [{ label: d.label, url }] : [];
    }),
  };
});

// Home page. Its links name site paths, checked against the pages the site has.
type HomeData = Omit<Home, 'slides' | 'facts' | 'description'> & { description?: string; facts: { value: string | number; label: string }[]; slides?: string[] };
// Each home card's optional image, as a file id in the CMS.
const home = setting<HomeData>('home');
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
for (const c of home?.why.cards ?? []) checkIcon('home', c.icon);
const cardImages = (home?.why.cards ?? []).map((c, i) => publish(c.image || null, (e) => `home/card-${i + 1}${e}`));
for (const page of home ? [...home.why.cards.map((c) => c.page), home.quote.page] : [])
  if (!sitePaths().includes(page)) problems.push(`home: page "${page}" isn't a page on the site`);
// Slides keep their place in the name (01-…, 02-…), so names never clash.
const slideFiles = (home?.slides ?? []).flatMap((id, i) => (files.has(id) ? [{ id, name: `${String(i + 1).padStart(2, '0')}-${safe(files.get(id)!.name)}` }] : []));

// Contact page.
const contact = setting<Omit<Contact, 'description'> & { description?: string }>('contact');
const KINDS = ['phone', 'email', 'visit'];
for (const t of contact?.tiles ?? []) if (!KINDS.includes(t.kind)) problems.push(`contact: tile kind "${t.kind}" isn't one of ${KINDS.join(', ')}`);
for (const icon of contact ? [...contact.tiles.map((t) => t.icon), contact.tip.icon] : []) checkIcon('contact', icon);

// Products page.
const productsPage = setting<Omit<ProductsPage, 'description'> & { description?: string }>('products-page');

// Toll Blending page.
const toll = setting<Omit<TollBlending, 'description'> & { description?: string }>('toll-blending');
for (const p of toll?.points ?? []) checkIcon('toll blending', p.icon);

const dupes = (xs: string[]) => xs.filter((x, i) => xs.indexOf(x) !== i);
for (const x of dupes(categories.map((c) => c.slug))) problems.push(`two categories use the slug "${x}"`);
for (const x of dupes(subIds)) problems.push(`two sub categories use "${x}"`);
for (const x of dupes(products.map((p) => p.card.slug))) problems.push(`two products use the slug "${x}"`);
for (const x of dupes(about.map((p) => p.slug))) problems.push(`two About pages use the slug "${x}"`);
const aboutPage = setting<Omit<About, 'pages' | 'description' | 'links'> & { description?: string; links: Omit<About['links'], 'items'> }>('about-page');
if (aboutPage && !about.some((p) => p.slug === aboutPage.intro.page)) problems.push(`about: intro page "${aboutPage.intro.page}" isn't an About page`);
// The About page's link cards: one per About page, in the same order, with the page's card title and text.
const aboutCards = aboutRows.map((a, i) => ({ page: a.slug, title: a.card_title || a.title, text: a.card_text || about[i].description }));
if (problems.length) {
  console.error(`The CMS content has problems, nothing was written:\n${problems.map((p) => `  ${p}`).join('\n')}`);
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
fs.mkdirSync(path.join(jsonOut, 'products'), { recursive: true });
fs.mkdirSync(filesOut, { recursive: true });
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
  links: { ...aboutPage!.links, items: aboutCards },
  pages: about,
} satisfies About);
write('toll-blending.json', { ...toll!, description: toll!.description ?? summary(toll!.intro) } satisfies TollBlending);
write('contact.json', { ...contact!, description: contact!.description ?? summary(contact!.intro) } satisfies Contact);
// Slides: the full photo, 640 and 1280 px wide copies for smaller screens, and a 32 px wide preview inlined in home.json.
const SLIDE_WIDTHS = [640, 1280];
const slides: Slide[] = [];
for (const f of slideFiles) {
  const data = files.get(f.id)!.data;
  const base = f.name.replace(/\.[^.]+$/, '');
  const src = publish(f.id, () => `home/slides/${f.name}`)!;
  const sizes = [];
  for (const width of SLIDE_WIDTHS) {
    const to = `home/slides/${base}-${width}.jpg`;
    fs.mkdirSync(path.join(filesOut, 'home/slides'), { recursive: true });
    await sharp(data).resize({ width }).jpeg({ quality: 72, mozjpeg: true }).toFile(path.join(filesOut, to));
    sizes.push({ src: `files/${to}`, width });
  }
  const { width = 1920 } = await sharp(data).metadata();
  const preview = await sharp(data).resize({ width: 32 }).jpeg({ quality: 50 }).toBuffer();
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
  why: { ...home!.why, cards: home!.why.cards.map(({ image: _, ...c }, i) => (cardImages[i] ? { ...c, image: cardImages[i] } : c)) },
  slides,
} satisfies Home);
write('products-page.json', {
  ...productsPage!,
  label: productsPage!.label.replaceAll('{count}', String(products.length)),
  description: productsPage!.description ?? `Browse Tru-Blu Oil's ${products.length} lubricants by category, or search by product name.`,
} satisfies ProductsPage);
for (const [to, id] of copies) {
  fs.mkdirSync(path.dirname(path.join(filesOut, to)), { recursive: true });
  fs.writeFileSync(path.join(filesOut, to), files.get(id)!.data);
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
/** Makes `to` hold exactly what `from` holds: copies new and changed files, and with prune deletes files `from` lacks. */
const mirror = (from: string, to: string, prune: boolean) => {
  let changed = 0;
  for (const name of fs.readdirSync(from, { recursive: true }) as string[]) {
    const src = path.join(from, name);
    if (fs.statSync(src).isDirectory()) continue;
    const dst = path.join(to, name);
    if (fs.existsSync(dst) && fs.readFileSync(dst).equals(fs.readFileSync(src))) continue;
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(src, dst);
    changed++;
  }
  if (prune && fs.existsSync(to))
    for (const name of fs.readdirSync(to, { recursive: true }) as string[]) {
      const dst = path.join(to, name);
      if (fs.existsSync(dst) && !fs.statSync(dst).isDirectory() && !fs.existsSync(path.join(from, name))) (fs.rmSync(dst), changed++);
    }
  return changed;
};
const changed = mirror(jsonOut, websiteJson, true) + mirror(filesOut, path.join(websiteStatic, 'files'), true) + mirror(path.join(staging, 'static'), websiteStatic, false);
fs.rmSync(staging, { recursive: true, force: true });
console.log(`sync: ${categoriesJson.length} categories, ${products.length} products, ${about.length} About pages, ${copies.size} files (${changed} changed)`);
