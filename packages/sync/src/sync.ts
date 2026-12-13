// Sync product data between the local Directus CMS and packages/website/content/*.json (the copy the site builds from).
//   pnpm cms:pull   Directus -> packages/website/content/*.json
//   pnpm cms:push   packages/website/content/*.json -> Directus (replaces everything in Directus)
// Directus settings (ADMIN_EMAIL, ADMIN_PASSWORD) are read from packages/cms/.env.
// Product images and MSDSs are uploaded in Directus and synced to packages/website/content/products/ as
// <code>.<ext> (image) and <code>.pdf (MSDS), which is what the site builds from.
import fs from 'node:fs';
import path from 'node:path';

const BASE = process.env.DIRECTUS_URL ?? 'http://localhost:8055';
const env = Object.fromEntries(
  fs
    .readFileSync(new URL('../../cms/.env', import.meta.url), 'utf8')
    .split('\n')
    .filter((l) => l.includes('='))
    .map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()])
);

type Row = Record<string, unknown>;
type Table = { collection: string; file: string; pk: string; fields: string[] };
type Slot = { field: 'image' | 'msds'; label: string; exts: RegExp };
type DirectusFile = { id: string; filename_download: string; filesize: string | number };
type ProductFiles = { code: string; image?: DirectusFile | null; msds?: DirectusFile | null };

// Parents before children: push in this order, delete in reverse.
const TABLES: Table[] = [
  {
    collection: 'categories',
    file: 'categories',
    pk: 'slug',
    fields: ['slug', 'name', 'sort_order', 'intro'],
  },
  {
    collection: 'sub_categories',
    file: 'sub-categories',
    pk: 'slug',
    fields: ['slug', 'name', 'sort_order', 'intro'],
  },
  {
    collection: 'products',
    file: 'products',
    pk: 'code',
    fields: ['code', 'name', 'slug', 'description', 'applications', 'benefits', 'spec_details', 'packaging', 'more'],
  },
  {
    collection: 'product_matrix',
    file: 'product-matrix',
    pk: 'id',
    fields: ['category', 'sub_category', 'product'],
  },
];

const file = (name: string) => new URL(`../../website/content/${name}.json`, import.meta.url);

const FILES_DIR = new URL('../../website/content/products/', import.meta.url).pathname;
const MIME: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  gif: 'image/gif',
  svg: 'image/svg+xml',
  avif: 'image/avif',
  pdf: 'application/pdf',
};
// Each product file field and the local files it owns. Other files, such as <code>--flyer.pdf,
// are not managed by Directus and are left alone.
const SLOTS: Slot[] = [
  { field: 'image', label: 'image', exts: /^(png|jpe?g|webp|gif|svg|avif)$/i },
  { field: 'msds', label: 'MSDS', exts: /^pdf$/i },
];
const localFiles = () => fs.readdirSync(FILES_DIR).filter((f) => !f.startsWith('.'));
const splitName = (f: string) => {
  const ext = path.extname(f).slice(1);
  return { base: f.slice(0, -(ext.length + 1)), ext: ext.toLowerCase() };
};
const ownedBy = (f: string, code: string, slot: Slot) => {
  const { base, ext } = splitName(f);
  return base === code && slot.exts.test(ext);
};

let token: string | undefined;
// Directus wraps responses in { data }; T is what the caller expects back.
async function api<T = Row[]>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(BASE + path, {
    method,
    headers: {
      'content-type': 'application/json',
      ...(token && { authorization: `Bearer ${token}` }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${await res.text()}`);
  return res.status === 204 ? (null as T) : ((await res.json()) as { data: T }).data;
}

// Drop empty fields and keep a fixed key order so diffs stay readable.
const tidy = (obj: Row, keys: string[]) => Object.fromEntries(keys.filter((k) => obj[k] != null && obj[k] !== '').map((k) => [k, obj[k]]));

async function upload(name: string, title: string): Promise<string> {
  const form = new FormData();
  form.append('title', title);
  const type = MIME[splitName(name).ext] ?? 'application/octet-stream';
  form.append('file', new Blob([fs.readFileSync(FILES_DIR + name)], { type }), name);
  const res = await fetch(`${BASE}/files`, {
    method: 'POST',
    headers: { authorization: `Bearer ${token}` },
    body: form,
  });
  if (!res.ok) throw new Error(`upload ${name}: ${res.status} ${await res.text()}`);
  return ((await res.json()) as { data: { id: string } }).data.id;
}

// Run fn over items, a few at a time.
async function inBatches<T>(items: T[], fn: (item: T) => Promise<void>, size = 8) {
  for (let i = 0; i < items.length; i += size) await Promise.all(items.slice(i, i + size).map(fn));
}

async function pullFiles() {
  const products = await api<ProductFiles[]>(
    'GET',
    '/items/products?limit=-1&fields=code,image.id,image.filename_download,image.filesize,msds.id,msds.filename_download,msds.filesize'
  );
  const codes = new Set(products.map((p) => p.code));
  let downloaded = 0;
  const removed: string[] = [];
  const remove = (f: string) => {
    fs.unlinkSync(FILES_DIR + f);
    removed.push(f);
  };
  const jobs: { id: string; want: string }[] = [];
  for (const p of products) {
    for (const slot of SLOTS) {
      const f = p[slot.field];
      const ext = f && (splitName(f.filename_download).ext || (slot.field === 'msds' ? 'pdf' : 'png'));
      const want = f ? `${p.code}.${ext}` : undefined;
      for (const old of localFiles().filter((n) => ownedBy(n, p.code, slot) && n !== want)) remove(old);
      if (!f || !want) continue;
      // shortcut: same size is taken to mean unchanged; compare checksums if edits get missed.
      if (fs.existsSync(FILES_DIR + want) && fs.statSync(FILES_DIR + want).size === Number(f.filesize)) continue;
      jobs.push({ id: f.id, want });
    }
  }
  await inBatches(jobs, async ({ id, want }) => {
    const res = await fetch(`${BASE}/assets/${id}`, {
      headers: { authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error(`download ${want}: ${res.status}`);
    fs.writeFileSync(FILES_DIR + want, Buffer.from(await res.arrayBuffer()));
    downloaded++;
  });
  // Image/MSDS files left behind by deleted or renamed products.
  for (const f of localFiles()) {
    const { base } = splitName(f);
    if (!base.includes('--') && !codes.has(base) && SLOTS.some((s) => ownedBy(f, base, s))) remove(f);
  }
  console.log(`Files: downloaded ${downloaded}, removed ${removed.length}${removed.length ? ` (${removed.join(', ')})` : ''}`);
}

async function pull() {
  for (const t of TABLES) {
    const sort = t.collection === 'products' ? 'name' : t.pk === 'id' ? 'id' : 'sort_order';
    const rows = await api('GET', `/items/${t.collection}?limit=-1&sort=${sort}`);
    fs.writeFileSync(
      file(t.file),
      JSON.stringify(
        rows.map((r) => tidy(r, t.fields)),
        null,
        '\t'
      ) + '\n'
    );
    console.log(`Pulled ${rows.length} ${t.collection}`);
  }
  await pullFiles();
}

async function push() {
  for (const t of [...TABLES].reverse()) {
    const ids = (await api('GET', `/items/${t.collection}?limit=-1&fields=${t.pk}`)).map((r) => r[t.pk]);
    if (ids.length) await api('DELETE', `/items/${t.collection}`, ids);
  }
  const oldFiles = (await api('GET', '/files?limit=-1&fields=id')).map((f) => f.id);
  if (oldFiles.length) await api('DELETE', '/files', oldFiles);

  for (const t of TABLES) {
    const rows = JSON.parse(fs.readFileSync(file(t.file), 'utf8')) as Row[];
    if (t.collection === 'products') {
      const names = localFiles();
      let uploaded = 0;
      await inBatches(rows, async (p) => {
        for (const slot of SLOTS) {
          const name = names.find((n) => ownedBy(n, String(p.code), slot));
          if (name) {
            p[slot.field] = await upload(name, `${p.name} ${slot.label}`);
            uploaded++;
          }
        }
      });
      console.log(`Uploaded ${uploaded} files`);
    }
    if (rows.length) await api('POST', `/items/${t.collection}`, rows);
    console.log(`Pushed ${rows.length} ${t.collection}`);
  }
}

const cmd = process.argv[2];
if (cmd !== 'pull' && cmd !== 'push') {
  console.error('Usage: node src/sync.ts pull|push');
  process.exit(1);
}
({ access_token: token } = await api<{ access_token: string }>('POST', '/auth/login', {
  email: env.ADMIN_EMAIL,
  password: env.ADMIN_PASSWORD,
}));
await (cmd === 'pull' ? pull() : push());
