// The database as files in git: content/data/<table>.json (one file per table, rows in a fixed order, one field per line)
// and content/files/<id>.<ext> (every upload). The CMS writes them after every save; restore() rebuilds the database
// from them, on a fresh clone or on GitHub before the site is built.
import fs from 'node:fs';
import path from 'node:path';
import type { SQLInputValue } from 'node:sqlite';
import { all, db, transaction } from './db.ts';

export const CONTENT = path.resolve(import.meta.dirname, '../../../../../content');
const DATA = path.join(CONTENT, 'data');
const FILES = path.join(CONTENT, 'files');

/** Each table and the order its rows are written in, parents before children (restore inserts in this order). */
const TABLES: [string, string][] = [
  ['files', 'id'],
  ['categories', 'sort, id'],
  ['sub_categories', 'category_id, sort, id'],
  ['skus', 'slug'],
  ['sku_listed_under', 'sku_id, sub_category_id'],
  ['sku_documents', 'sku_id, sort, id'],
  ['about_pages', 'sort, id'],
  ['about_documents', 'page_id, sort, id'],
  ['settings', 'key'],
];

const EXT: Record<string, string> = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif', 'image/svg+xml': '.svg', 'application/pdf': '.pdf' };
const fileName = (f: { id: string; name: string; type: string }) => f.id + (path.extname(f.name).toLowerCase() || EXT[f.type] || '');
const writeIfChanged = (file: string, text: string) => {
  if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== text) fs.writeFileSync(file, text);
};

/** Writes the whole database to content/. Unchanged files aren't touched, so git only sees real edits. */
export const exportContent = () => {
  fs.mkdirSync(FILES, { recursive: true });
  for (const [table, order] of TABLES) {
    const columns = table === 'files' ? 'id, name, type, size, created' : '*';
    let rows = all<Record<string, unknown>>(`SELECT ${columns} FROM ${table} ORDER BY ${order}`);
    if (table === 'settings') rows = rows.map((r) => ({ key: r.key, value: JSON.parse(String(r.value)) }));
    writeIfChanged(path.join(DATA, `${table}.json`), JSON.stringify(rows, null, 2) + '\n');
  }
  // Uploads never change (a new upload is a new file), so only new ones are written and deleted ones removed.
  const wanted = new Set<string>();
  for (const f of all<{ id: string; name: string; type: string }>('SELECT id, name, type FROM files')) {
    const name = fileName(f);
    wanted.add(name);
    const to = path.join(FILES, name);
    if (!fs.existsSync(to)) fs.writeFileSync(to, (db.prepare('SELECT data FROM files WHERE id = ?').get(f.id) as { data: Uint8Array }).data);
  }
  for (const name of fs.readdirSync(FILES)) if (!wanted.has(name)) fs.rmSync(path.join(FILES, name));
};

/** Replaces everything in the database with what's in content/. */
export const restoreContent = () => {
  const read = (table: string) => JSON.parse(fs.readFileSync(path.join(DATA, `${table}.json`), 'utf8')) as Record<string, unknown>[];
  transaction(() => {
    for (const [table] of [...TABLES].reverse()) db.exec(`DELETE FROM ${table}`);
    for (const [table] of TABLES)
      for (const r of read(table)) {
        const row: Record<string, SQLInputValue> = {};
        for (const [k, v] of Object.entries(r)) row[k] = table === 'settings' && k === 'value' ? JSON.stringify(v) : (v as SQLInputValue);
        if (table === 'files') row.data = fs.readFileSync(path.join(FILES, fileName(r as { id: string; name: string; type: string })));
        const cols = Object.keys(row);
        db.prepare(`INSERT INTO ${table} (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`).run(...cols.map((c) => row[c]));
      }
  });
};
