import fs from 'node:fs';
import type { ProductFiles } from '../types.ts';
import { api } from './api.ts';
import { BASE } from './base.ts';
import { FILES_DIR } from './filesDir.ts';
import { inBatches } from './inBatches.ts';
import { localFiles } from './localFiles.ts';
import { ownedBy } from './ownedBy.ts';
import { session } from './session.ts';
import { SLOTS } from './slots.ts';
import { splitName } from './splitName.ts';

// Download product images and MSDSs into FILES_DIR, removing files that were replaced or cleared.
export const pullFiles = async () => {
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
      headers: { authorization: `Bearer ${session.token}` },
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
};
