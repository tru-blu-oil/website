import { addFile, all, getSetting, run, setSetting, transaction } from '#lib/server/db.ts';
import { flash } from '#lib/server/flash.ts';
import { fileField, saveUpload, upload } from '#lib/server/form.ts';
import { FIXED_LISTS, IMAGES, keyForPath, PAGE_PATHS, PAGES } from '#lib/settings.ts';
import { tabQuery } from '#lib/tabs.ts';
import { error, fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';

type Setting = Record<string, unknown> & { slides?: string[] };
const fileKeys = (key: string) => [...(IMAGES[key] ?? []).map((i) => i.key), ...(key === 'home' ? ['slides'] : [])];

/** The website's pages, grouped, for fields that link to one (see SITE_PAGE_FIELDS). */
const sitePages = () => {
  const cats = all<{ id: string; name: string; slug: string }>('SELECT id, name, slug FROM categories ORDER BY sort, id');
  const subs = all<{ category_id: string; name: string; slug: string }>('SELECT category_id, name, slug FROM sub_categories ORDER BY sort, id');
  return [
    {
      group: 'Main pages',
      pages: [
        { path: '/', title: 'Home' },
        { path: '/products', title: 'Products' },
        { path: '/toll-blending', title: 'Toll Blending' },
        { path: '/about', title: 'About' },
        { path: '/contact', title: 'Contact' },
      ],
    },
    {
      group: 'About pages',
      pages: all<{ slug: string; title: string }>('SELECT slug, title FROM about_pages ORDER BY sort, id').map((p) => ({ path: `/about/${p.slug}`, title: p.title })),
    },
    {
      group: 'Categories',
      pages: cats.flatMap((c) => [
        { path: `/products/${c.slug}`, title: c.name },
        ...subs.filter((s) => s.category_id === c.id).map((s) => ({ path: `/products/${c.slug}/${s.slug}`, title: `${c.name} › ${s.name}` })),
      ]),
    },
  ];
};

export const load: PageServerLoad = ({ url }) => {
  // One screen serves every page-text address (/site, /pages/home …; see PAGE_PATHS), so the key comes from the address.
  // Any other address that reaches this catch-all route is not found.
  const key = keyForPath(url.pathname);
  if (!key || !PAGES[key]) error(404, 'Not found');
  const value = getSetting<Setting>(key) ?? {};
  // The text is edited in a form; images and slides are edited separately.
  const data = Object.fromEntries(Object.entries(value).filter(([k]) => !fileKeys(key).includes(k)));
  // The About screen lists its pages on a Pages tab.
  const aboutList =
    key === 'about-page'
      ? all<{ id: string; title: string; slug: string; card_title: string | null }>('SELECT id, title, slug, card_title FROM about_pages ORDER BY sort, id')
      : [];
  return { key: key, title: PAGES[key], data, value, images: IMAGES[key] ?? [], sitePages: sitePages(), aboutList };
};

export const actions: Actions = {
  default: async ({ request, url, cookies }) => {
    const key = keyForPath(url.pathname);
    if (!key || !PAGES[key]) error(404, 'Not found');
    const form = await request.formData();
    const current = getSetting<Setting>(key) ?? {};
    // The form sends the page's data as JSON.
    let text: unknown;
    try {
      text = JSON.parse(String(form.get('data') ?? ''));
    } catch {
      text = null;
    }
    if (!text || typeof text !== 'object' || Array.isArray(text)) return fail(400, { error: "The form's data couldn't be read; reload the page and try again." });

    // Lists can sit inside a group ("steps.items"), so follow the path.
    const count = (o: unknown, list: string) => (list.split('.').reduce<unknown>((v, k) => (v as Setting | undefined)?.[k], o) as unknown[] | undefined)?.length;
    for (const list of FIXED_LISTS[key] ?? [])
      if (count(current, list) !== count(text, list))
        return fail(400, {
          error: `The ${list
            .replace(/\.items$/, '')
            .split('.')
            .at(-1)} list must keep ${count(current, list) ?? 0} items.`,
        });

    const next: Setting = { ...(text as Setting) };
    // Site images are always needed: a new upload replaces one, but nothing removes it.
    for (const i of IMAGES[key] ?? []) {
      form.delete(`remove_${i.key}`);
      next[i.key] = await fileField(form, i.key, (current[i.key] as string | null) ?? null);
    }
    if (key === 'home') {
      // The form sends the slides in their new order; only slides already saved count.
      // The form sends every slide in its new order: a saved slide by id, a new one as "new:<n>" (the nth new_slides
      // file). Saved slides it leaves out, or marks remove_slide_<id>, are deleted.
      const added = await Promise.all(
        form
          .getAll('new_slides')
          .filter((f): f is File => f instanceof File && f.size > 0)
          .map(async (f) => addFile(f.name, f.type, new Uint8Array(await f.arrayBuffer())))
      );
      const saved = current.slides ?? [];
      const sent = form.getAll('slide_order').map(String);
      const order = sent.length
        ? sent.map((v) => (v.startsWith('new:') ? added[Number(v.slice(4))] : saved.includes(v) ? v : undefined)).filter((id) => id !== undefined)
        : [...saved, ...added];
      const keep = order.filter((id) => !form.get(`remove_slide_${id}`));
      for (const id of saved) if (!keep.includes(id)) run('DELETE FROM files WHERE id = ?', id);
      next.slides = keep;
    }
    // Optional images inside the data (such as each home card's): a value is the file id, or "new:<key>" with no file yet.
    // A file sent as up_<value> replaces it; rm_<id> deletes it. Only ids this page already had are kept.
    const images = (o: unknown): Record<string, unknown>[] =>
      Array.isArray(o) ? o.flatMap(images) : o && typeof o === 'object' ? [...('image' in o ? [o as Record<string, unknown>] : []), ...Object.values(o).flatMap(images)] : [];
    const before = new Set(
      images(current)
        .map((o) => o.image)
        .filter((v): v is string => typeof v === 'string' && !!v)
    );
    for (const o of images(next)) {
      const v = String(o.image ?? '');
      const f = upload(form, `up_${v}`);
      o.image = f ? await saveUpload(f) : before.has(v) && !form.get(`rm_${v}`) ? v : '';
    }
    const after = new Set(images(next).map((o) => o.image));
    for (const id of before) if (!after.has(id)) run('DELETE FROM files WHERE id = ?', id);
    setSetting(key, next);
    // The About Pages tab: its order and deletions apply with the rest of the form.
    if (key === 'about-page' && form.has('page_order')) {
      const gone = new Set(form.getAll('page_delete').map(String));
      transaction(() => {
        for (const id of gone) {
          for (const d of all<{ file: string }>('SELECT file FROM about_documents WHERE page_id = ?', id)) run('DELETE FROM files WHERE id = ?', d.file);
          run('DELETE FROM about_pages WHERE id = ?', id);
        }
        form
          .getAll('page_order')
          .map(String)
          .filter((id) => !gone.has(id))
          .forEach((id, n) => run('UPDATE about_pages SET sort = ? WHERE id = ?', n + 1, id));
      });
    }
    // Back to the same tab, with a "Saved." toast.
    flash(cookies, 'Saved.');
    redirect(303, `${PAGE_PATHS[key]}${tabQuery(form)}`);
  },
};
