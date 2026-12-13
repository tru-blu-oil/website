import fs from 'node:fs';
import { api } from './api.ts';
import { contentFile } from './contentFile.ts';
import { pullFiles } from './pullFiles.ts';
import { TABLES } from './tables.ts';
import { tidy } from './tidy.ts';

// Directus -> packages/website/content/*.json and product files.
export const pull = async () => {
  for (const t of TABLES) {
    const sort = t.collection === 'products' ? 'name' : t.pk === 'id' ? 'id' : 'sort_order';
    const rows = await api('GET', `/items/${t.collection}?limit=-1&sort=${sort}`);
    fs.writeFileSync(
      contentFile(t.file),
      JSON.stringify(
        rows.map((r) => tidy(r, t.fields)),
        null,
        '\t'
      ) + '\n'
    );
    console.log(`Pulled ${rows.length} ${t.collection}`);
  }
  await pullFiles();
};
