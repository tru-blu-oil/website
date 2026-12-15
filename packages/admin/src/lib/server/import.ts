// Copies cms/ into the admin database: `pnpm admin:import` (add --force to replace what's there).
// cms/ itself is only read, never changed.
import { marked } from 'marked';
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';
import { addFile, all, get, insert, run, setSetting, transaction } from './db.ts';

const src = path.resolve(import.meta.dirname, '../../../../../cms');
const IMAGE = /\.(png|jpe?g|webp|gif|svg|avif)$/i;
const TYPES: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.avif': 'image/avif',
  '.pdf': 'application/pdf',
};

/** A folder's files by name without any "NN-" prefix. */
const folder = (dir: string) =>
  new Map(
    fs
      .readdirSync(dir)
      .filter((n) => !n.startsWith('.'))
      .sort()
      .map((n) => [n.replace(/^\d+-/, '').replace(/\.yml$/, '.yaml'), path.join(dir, n)])
  );
const subfolders = (dir: string) =>
  fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();
const section = (name: string) =>
  name.split('/').reduce(
    (parent, part) =>
      path.join(
        parent,
        subfolders(parent).find((d) => d.replace(/^\d+-/, '') === part)!
      ),
    src
  );
const yaml = (file?: string) => (file ? parse(fs.readFileSync(file, 'utf8')) : undefined);
const markdown = (file?: string) => {
  const text = file ? fs.readFileSync(file, 'utf8').trim() : '';
  return text ? marked.parse(text, { async: false }) : null;
};
const file = (from?: string) =>
  from ? addFile(path.basename(from).replace(/^\d+-/, ''), TYPES[path.extname(from).toLowerCase()] ?? 'application/octet-stream', fs.readFileSync(from)) : null;
const image = (files: Map<string, string>, base: string) => file([...files.entries()].find(([n]) => IMAGE.test(n) && n.replace(IMAGE, '') === base)?.[1]);

const force = process.argv.includes('--force');
if (get('SELECT 1 FROM categories LIMIT 1') && !force) {
  console.log('The admin database already has data. Run with --force to replace it with cms/.');
  process.exit(0);
}

transaction(() => {
  for (const t of ['product_places', 'product_documents', 'products', 'sub_categories', 'categories', 'about_documents', 'about_pages', 'settings', 'files'])
    run(`DELETE FROM ${t}`);

  // Site details and images, and the page text, kept as they are in data.yaml.
  const site = folder(section('site'));
  setSetting('site', {
    ...yaml(site.get('data.yaml')),
    logo: image(site, 'logo'),
    favicon: image(site, 'favicon'),
    banner: image(site, 'banner'),
    certified: image(site, 'certified'),
  });
  const home = section('home');
  setSetting('home', {
    ...yaml(folder(home).get('data.yaml')),
    slides: [...folder(path.join(home, 'slides')).values()].filter((f) => IMAGE.test(f)).map((f) => file(f)),
  });
  for (const [key, dir] of [
    ['products-page', 'products'],
    ['toll-blending', 'toll-blending'],
    ['about-page', 'about'],
    ['contact', 'contact'],
  ])
    setSetting(key, yaml(folder(section(dir)).get('data.yaml')));

  // Categories and sub categories, in folder order.
  const subIds = new Map<string, string>();
  const categoriesDir = section('products/categories');
  subfolders(categoriesDir).forEach((dir, i) => {
    const files = folder(path.join(categoriesDir, dir));
    const c = yaml(files.get('data.yaml'));
    const id = insert(
      'INSERT INTO categories (sort, label, name, slug, description, banner, tile) VALUES (?, ?, ?, ?, ?, ?, ?)',
      i,
      c.label,
      c.name,
      c.slug,
      c.description ?? null,
      image(files, 'banner'),
      image(files, 'tile')
    );
    (c.subCategories ?? []).forEach((s: { name: string; slug: string; description?: string }, j: number) =>
      subIds.set(
        `${c.slug}/${s.slug}`,
        insert('INSERT INTO sub_categories (category_id, sort, name, slug, description) VALUES (?, ?, ?, ?, ?)', id, j, s.name, s.slug, s.description ?? null)
      )
    );
  });

  // Products: text sections from Markdown, the image, the material safety data sheet and any other PDFs.
  const productsDir = section('products/skus');
  for (const dir of subfolders(productsDir)) {
    const files = folder(path.join(productsDir, dir));
    const p = yaml(files.get('data.yaml'));
    const md = (name: string) => markdown(files.get(`${name}.md`));
    const id = insert(
      'INSERT INTO products (name, slug, is_flagship, seo_description, image, msds, description, applications, benefits, specifications, packaging, more) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      p.name,
      p.slug,
      p.isFlagship ? 1 : 0,
      p.description ?? null,
      image(files, 'image'),
      file(files.get('msds.pdf')),
      md('description'),
      md('applications'),
      md('benefits'),
      md('specifications'),
      md('packaging'),
      md('more')
    );
    for (const place of p.listedUnder ?? []) if (subIds.has(place)) run('INSERT INTO product_places VALUES (?, ?)', id, subIds.get(place)!);
    [...files.keys()]
      .filter((n) => n.endsWith('.pdf') && n !== 'msds.pdf')
      .forEach((n, i) =>
        run('INSERT INTO product_documents (product_id, sort, label, file) VALUES (?, ?, ?, ?)', id, i, n.slice(0, -4).replace(/[-_]+/g, ' '), file(files.get(n))!)
      );
  }

  // About pages, with their PDFs as listed in data.yaml.
  const aboutDir = section('about');
  subfolders(aboutDir).forEach((dir, i) => {
    const files = folder(path.join(aboutDir, dir));
    const a = yaml(files.get('data.yaml'));
    const id = insert(
      'INSERT INTO about_pages (sort, label, title, slug, seo_description, content) VALUES (?, ?, ?, ?, ?, ?)',
      i,
      a.label,
      a.title,
      a.slug,
      a.description ?? null,
      markdown(files.get('content.md'))
    );
    (a.documents ?? []).forEach((d: { file: string; label: string }, j: number) =>
      run('INSERT INTO about_documents (page_id, sort, label, file) VALUES (?, ?, ?, ?)', id, j, d.label, file(files.get(d.file.replace(/^\d+-/, '')))!)
    );
  });
});

const count = (t: string) => all<{ n: number }>(`SELECT count(*) n FROM ${t}`)[0].n;
console.log(
  `Imported ${count('categories')} categories, ${count('sub_categories')} sub categories, ${count('products')} products, ${count('about_pages')} About pages and ${count('files')} files.`
);
