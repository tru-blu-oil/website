// The admin's SQLite database (data/cms.db). Files are stored in it too, so the one file holds everything.
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';

const dir = path.resolve(import.meta.dirname, '../../../data');
fs.mkdirSync(dir, { recursive: true });
export const db = new DatabaseSync(path.join(dir, 'cms.db'));

// Every id is a random GUID (UUID v4), made by the database when a row is added.
const UUID = `(lower(hex(randomblob(4))) || '-' || lower(hex(randomblob(2))) || '-4' || substr(lower(hex(randomblob(2))), 2) || '-' ||
  substr('89ab', 1 + abs(random()) % 4, 1) || substr(lower(hex(randomblob(2))), 2) || '-' || lower(hex(randomblob(6))))`;
const SCHEMA = `
CREATE TABLE IF NOT EXISTS files (
  id TEXT PRIMARY KEY DEFAULT ${UUID}, name TEXT NOT NULL, type TEXT NOT NULL, size INTEGER NOT NULL, data BLOB NOT NULL,
  created TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY DEFAULT ${UUID}, sort INTEGER NOT NULL DEFAULT 0, label TEXT NOT NULL DEFAULT 'Category',
  name TEXT NOT NULL, slug TEXT NOT NULL UNIQUE, description TEXT,
  banner TEXT REFERENCES files ON DELETE SET NULL, tile TEXT REFERENCES files ON DELETE SET NULL
);
CREATE TABLE IF NOT EXISTS sub_categories (
  id TEXT PRIMARY KEY DEFAULT ${UUID}, category_id TEXT NOT NULL REFERENCES categories ON DELETE CASCADE,
  sort INTEGER NOT NULL DEFAULT 0, name TEXT NOT NULL, slug TEXT NOT NULL, description TEXT,
  UNIQUE (category_id, slug)
);
CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY DEFAULT ${UUID}, name TEXT NOT NULL, slug TEXT NOT NULL UNIQUE, is_flagship INTEGER NOT NULL DEFAULT 0,
  seo_description TEXT,
  image TEXT REFERENCES files ON DELETE SET NULL, msds TEXT REFERENCES files ON DELETE SET NULL,
  description TEXT, applications TEXT, benefits TEXT, specifications TEXT, packaging TEXT, more TEXT
);
CREATE TABLE IF NOT EXISTS product_places (
  product_id TEXT NOT NULL REFERENCES products ON DELETE CASCADE,
  sub_category_id TEXT NOT NULL REFERENCES sub_categories ON DELETE CASCADE,
  PRIMARY KEY (product_id, sub_category_id)
);
CREATE TABLE IF NOT EXISTS product_documents (
  id TEXT PRIMARY KEY DEFAULT ${UUID}, product_id TEXT NOT NULL REFERENCES products ON DELETE CASCADE,
  sort INTEGER NOT NULL DEFAULT 0, label TEXT NOT NULL, file TEXT NOT NULL REFERENCES files ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS about_pages (
  id TEXT PRIMARY KEY DEFAULT ${UUID}, sort INTEGER NOT NULL DEFAULT 0, label TEXT NOT NULL, title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE, seo_description TEXT, content TEXT
);
CREATE TABLE IF NOT EXISTS about_documents (
  id TEXT PRIMARY KEY DEFAULT ${UUID}, page_id TEXT NOT NULL REFERENCES about_pages ON DELETE CASCADE,
  sort INTEGER NOT NULL DEFAULT 0, label TEXT NOT NULL, file TEXT NOT NULL REFERENCES files ON DELETE CASCADE
);
-- Everything else in cms/ (site details, page text), as JSON by key; files in it are file ids.
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
`;

db.exec('PRAGMA journal_mode = WAL;');
// A database from before GUIDs (numbered ids) is converted once, keeping every row and link.
const numbered = (db.prepare("SELECT type FROM pragma_table_info('files') WHERE name = 'id'").get() as { type: string } | undefined)?.type === 'INTEGER';
if (numbered) {
  const tables = ['files', 'categories', 'sub_categories', 'products', 'product_places', 'product_documents', 'about_pages', 'about_documents', 'settings'];
  const rows = Object.fromEntries(tables.map((t) => [t, db.prepare(`SELECT * FROM ${t}`).all() as Record<string, SQLInputValue>[]]));
  const ids: Record<string, Map<unknown, string>> = {};
  for (const t of tables) ids[t] = new Map(rows[t].filter((r) => 'id' in r).map((r) => [r.id, crypto.randomUUID()]));
  // Which table each link column points at.
  const links: Record<string, string> = {
    banner: 'files',
    tile: 'files',
    image: 'files',
    msds: 'files',
    file: 'files',
    category_id: 'categories',
    sub_category_id: 'sub_categories',
    product_id: 'products',
    page_id: 'about_pages',
  };
  db.exec('PRAGMA foreign_keys = OFF; BEGIN;');
  for (const t of [...tables].reverse()) db.exec(`DROP TABLE ${t}`);
  db.exec(SCHEMA);
  for (const t of tables)
    for (const r of rows[t]) {
      const v = { ...r };
      if ('id' in v) v.id = ids[t].get(r.id)!;
      for (const [c, to] of Object.entries(links)) if (v[c] != null && c in v) v[c] = ids[to].get(v[c]) ?? null;
      if (t === 'settings') {
        const value = JSON.parse(String(v.value));
        for (const k of ['logo', 'favicon', 'banner', 'certified']) if (typeof value[k] === 'number') value[k] = ids.files.get(value[k]) ?? null;
        if (Array.isArray(value.slides)) value.slides = value.slides.map((f: number) => ids.files.get(f)).filter(Boolean);
        v.value = JSON.stringify(value);
      }
      const cols = Object.keys(v);
      db.prepare(`INSERT INTO ${t} (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`).run(...cols.map((c) => v[c]));
    }
  db.exec('COMMIT;');
}
db.exec('PRAGMA foreign_keys = ON;');
db.exec(SCHEMA);

export const all = <T>(sql: string, ...params: SQLInputValue[]) => db.prepare(sql).all(...params) as T[];
export const get = <T>(sql: string, ...params: SQLInputValue[]) => db.prepare(sql).get(...params) as T | undefined;
export const run = (sql: string, ...params: SQLInputValue[]) => db.prepare(sql).run(...params);

/** Runs fn in one transaction, so a failed save changes nothing. */
export const transaction = <T>(fn: () => T): T => {
  db.exec('BEGIN');
  try {
    const out = fn();
    db.exec('COMMIT');
    return out;
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
};

/** Adds a row and returns its new id. */
export const insert = (sql: string, ...params: SQLInputValue[]) => (db.prepare(`${sql} RETURNING id`).get(...params) as { id: string }).id;

export const addFile = (name: string, type: string, data: Uint8Array) =>
  insert('INSERT INTO files (name, type, size, data) VALUES (?, ?, ?, ?)', name, type, data.byteLength, data);

export const getSetting = <T>(key: string) => {
  const row = get<{ value: string }>('SELECT value FROM settings WHERE key = ?', key);
  return row ? (JSON.parse(row.value) as T) : undefined;
};
export const setSetting = (key: string, value: unknown) =>
  run('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value', key, JSON.stringify(value));
