// Reading the admin's forms.
import { addFile, all, run } from './db.ts';

export const text = (form: FormData, key: string) => {
  const v = String(form.get(key) ?? '').trim();
  return v || null;
};
/** Rich text: null when the editor holds nothing but empty paragraphs. */
export const html = (form: FormData, key: string) => {
  const v = text(form, key);
  return v && v.replace(/<p>(&nbsp;|\s|<br\s*\/?>)*<\/p>/g, '').trim() ? v : null;
};
export const upload = (form: FormData, key: string) => {
  const f = form.get(key);
  return f instanceof File && f.size > 0 ? f : null;
};
export const saveUpload = async (f: File) => addFile(f.name, f.type || 'application/octet-stream', new Uint8Array(await f.arrayBuffer()));

/** A file field: a new upload replaces the current file, "remove_<key>" clears it. Returns the file id to keep. */
export const fileField = async (form: FormData, key: string, current: string | null) => {
  const f = upload(form, key);
  if (!f && !form.get(`remove_${key}`)) return current;
  if (current) run('DELETE FROM files WHERE id = ?', current);
  return f ? saveUpload(f) : null;
};

export const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

type Docs = { replaced: Map<string, string>; added: { label: string; file: string }[] };

/** Reads download uploads before a transaction (reading an upload is async, the transaction isn't): replacement PDFs
 *  for existing downloads (doc_file_<id>), then the new downloads (new_doc keys, in order). */
export const readDocuments = async (form: FormData): Promise<Docs> => {
  const replaced = new Map<string, string>();
  for (const [k, v] of [...form]) if (k.startsWith('doc_file_') && v instanceof File && v.size > 0) replaced.set(k.slice('doc_file_'.length), await saveUpload(v));
  const added = [];
  for (const key of form.getAll('new_doc').map(String)) {
    const f = upload(form, `new_doc_file_${key}`);
    if (f) added.push({ label: text(form, `new_doc_label_${key}`) ?? f.name.replace(/\.[^.]+$/, ''), file: await saveUpload(f) });
  }
  return { replaced, added };
};
/** Saves a list of downloads (product_documents or about_documents): relabel, replace or remove each, add the new ones. */
export const saveDocuments = (form: FormData, table: 'product_documents' | 'about_documents', owner: 'product_id' | 'page_id', id: string, { replaced, added }: Docs) => {
  for (const d of all<{ id: string; file: string }>(`SELECT id, file FROM ${table} WHERE ${owner} = ?`, id)) {
    const file = replaced.get(d.id);
    // A download's row goes with its file (ON DELETE CASCADE), so point it at the new file before deleting the old.
    if (form.get(`remove_doc_${d.id}`)) {
      run('DELETE FROM files WHERE id = ?', d.file);
      if (file) run('DELETE FROM files WHERE id = ?', file);
      continue;
    }
    run(`UPDATE ${table} SET label = ?, file = ? WHERE id = ?`, text(form, `doc_label_${d.id}`) ?? 'Document', file ?? d.file, d.id);
    if (file) run('DELETE FROM files WHERE id = ?', d.file);
  }
  added.forEach((a, n) => run(`INSERT INTO ${table} (${owner}, sort, label, file) VALUES (?, ?, ?, ?)`, id, 99 + n, a.label, a.file));
};
