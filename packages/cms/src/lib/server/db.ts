// The CMS's SQLite database (data/cms.db). Files are stored in it too, so the one file holds everything.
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
CREATE TABLE IF NOT EXISTS skus (
  id TEXT PRIMARY KEY DEFAULT ${UUID}, name TEXT NOT NULL, slug TEXT NOT NULL UNIQUE, is_flagship INTEGER NOT NULL DEFAULT 0,
  seo_description TEXT,
  image TEXT REFERENCES files ON DELETE SET NULL, msds TEXT REFERENCES files ON DELETE SET NULL,
  description TEXT, applications TEXT, benefits TEXT, specifications TEXT, packaging TEXT, more TEXT
);
CREATE TABLE IF NOT EXISTS sku_listed_under (
  sku_id TEXT NOT NULL REFERENCES skus ON DELETE CASCADE,
  sub_category_id TEXT NOT NULL REFERENCES sub_categories ON DELETE CASCADE,
  PRIMARY KEY (sku_id, sub_category_id)
);
CREATE TABLE IF NOT EXISTS sku_documents (
  id TEXT PRIMARY KEY DEFAULT ${UUID}, sku_id TEXT NOT NULL REFERENCES skus ON DELETE CASCADE,
  sort INTEGER NOT NULL DEFAULT 0, label TEXT NOT NULL, file TEXT NOT NULL REFERENCES files ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS about_pages (
  id TEXT PRIMARY KEY DEFAULT ${UUID}, sort INTEGER NOT NULL DEFAULT 0, label TEXT NOT NULL, title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE, seo_description TEXT, content TEXT, card_title TEXT, card_text TEXT
);
CREATE TABLE IF NOT EXISTS about_documents (
  id TEXT PRIMARY KEY DEFAULT ${UUID}, page_id TEXT NOT NULL REFERENCES about_pages ON DELETE CASCADE,
  sort INTEGER NOT NULL DEFAULT 0, label TEXT NOT NULL, file TEXT NOT NULL REFERENCES files ON DELETE CASCADE
);
-- Everything else (site details, page text), as JSON by key; files in it are file ids.
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
`;

db.exec('PRAGMA journal_mode = WAL;');
// A database from before the SKU names is renamed once; SQLite updates the links between tables to match.
if (db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'products'").get()) {
  db.exec(`BEGIN;
    ALTER TABLE products RENAME TO skus;
    ALTER TABLE product_places RENAME TO sku_listed_under;
    ALTER TABLE sku_listed_under RENAME COLUMN product_id TO sku_id;
    ALTER TABLE product_documents RENAME TO sku_documents;
    ALTER TABLE sku_documents RENAME COLUMN product_id TO sku_id;
    COMMIT;`);
}
db.exec('PRAGMA foreign_keys = ON;');
db.exec(SCHEMA);
// About pages from before they had card text: the About page's fixed list of cards moves onto the pages, once.
if (!(db.prepare('PRAGMA table_info(about_pages)').all() as { name: string }[]).some((c) => c.name === 'card_title')) {
  db.exec('BEGIN; ALTER TABLE about_pages ADD COLUMN card_title TEXT; ALTER TABLE about_pages ADD COLUMN card_text TEXT;');
  const row = db.prepare("SELECT value FROM settings WHERE key = 'about-page'").get() as { value: string } | undefined;
  if (row) {
    const about = JSON.parse(row.value);
    for (const l of about.links?.items ?? []) db.prepare('UPDATE about_pages SET card_title = ?, card_text = ? WHERE slug = ?').run(l.title, l.text, l.page);
    delete about.links?.items;
    db.prepare("UPDATE settings SET value = ? WHERE key = 'about-page'").run(JSON.stringify(about));
  }
  db.exec('COMMIT;');
}

// Home cards from before they had images: the card that showed the certification image gets its own copy, once.
{
  const row = db.prepare("SELECT value FROM settings WHERE key = 'home'").get() as { value: string } | undefined;
  const home = row && JSON.parse(row.value);
  if (home?.why?.cards?.some((c: Record<string, unknown>) => !('image' in c))) {
    const site = JSON.parse((db.prepare("SELECT value FROM settings WHERE key = 'site'").get() as { value: string } | undefined)?.value ?? '{}');
    for (const c of home.why.cards) {
      c.image =
        c.showCertified && site.certified
          ? (db.prepare('INSERT INTO files (name, type, size, data) SELECT name, type, size, data FROM files WHERE id = ? RETURNING id').get(site.certified) as { id: string }).id
          : '';
      delete c.showCertified;
    }
    db.prepare("UPDATE settings SET value = ? WHERE key = 'home'").run(JSON.stringify(home));
  }
}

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
