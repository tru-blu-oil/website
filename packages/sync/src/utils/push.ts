import fs from 'node:fs';
import type { Row } from '../types.ts';
import { api } from './api.ts';
import { contentFile } from './contentFile.ts';
import { inBatches } from './inBatches.ts';
import { localFiles } from './localFiles.ts';
import { ownedBy } from './ownedBy.ts';
import { SLOTS } from './slots.ts';
import { TABLES } from './tables.ts';
import { upload } from './upload.ts';

// packages/website/content/*.json and product files -> Directus, replacing everything in Directus.
export const push = async () => {
  for (const t of [...TABLES].reverse()) {
    const ids = (await api('GET', `/items/${t.collection}?limit=-1&fields=${t.pk}`)).map((r) => r[t.pk]);
    if (ids.length) await api('DELETE', `/items/${t.collection}`, ids);
  }
  const oldFiles = (await api('GET', '/files?limit=-1&fields=id')).map((f) => f.id);
  if (oldFiles.length) await api('DELETE', '/files', oldFiles);

  for (const t of TABLES) {
    const rows = JSON.parse(fs.readFileSync(contentFile(t.file), 'utf8')) as Row[];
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
};
