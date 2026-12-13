import fs from 'node:fs';
import { BASE } from './base.ts';
import { FILES_DIR } from './filesDir.ts';
import { MIME } from './mime.ts';
import { session } from './session.ts';
import { splitName } from './splitName.ts';

// Upload a file from FILES_DIR to Directus and return its id.
export const upload = async (name: string, title: string): Promise<string> => {
  const form = new FormData();
  form.append('title', title);
  const type = MIME[splitName(name).ext] ?? 'application/octet-stream';
  form.append('file', new Blob([fs.readFileSync(FILES_DIR + name)], { type }), name);
  const res = await fetch(`${BASE}/files`, {
    method: 'POST',
    headers: { authorization: `Bearer ${session.token}` },
    body: form,
  });
  if (!res.ok) throw new Error(`upload ${name}: ${res.status} ${await res.text()}`);
  return ((await res.json()) as { data: { id: string } }).data.id;
};
