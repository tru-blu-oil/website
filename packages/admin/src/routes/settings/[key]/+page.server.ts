import { addFile, getSetting, run, setSetting } from '#lib/server/db.ts';
import { fileField } from '#lib/server/form.ts';
import { FIXED_LISTS, IMAGES, PAGES } from '#lib/settings.ts';
import { error, fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';

type Setting = Record<string, unknown> & { slides?: string[] };
const fileKeys = (key: string) => [...(IMAGES[key] ?? []).map((i) => i.key), ...(key === 'home' ? ['slides'] : [])];

export const load: PageServerLoad = ({ params }) => {
  if (!PAGES[params.key]) error(404, 'Not found');
  const value = getSetting<Setting>(params.key) ?? {};
  // The text is edited in a form; images and slides are edited separately.
  const data = Object.fromEntries(Object.entries(value).filter(([k]) => !fileKeys(params.key).includes(k)));
  return { key: params.key, title: PAGES[params.key], data, value, images: IMAGES[params.key] ?? [] };
};

export const actions: Actions = {
  default: async ({ params, request }) => {
    if (!PAGES[params.key]) error(404, 'Not found');
    const form = await request.formData();
    const current = getSetting<Setting>(params.key) ?? {};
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
    for (const list of FIXED_LISTS[params.key] ?? [])
      if (count(current, list) !== count(text, list))
        return fail(400, {
          error: `The ${list
            .replace(/\.items$/, '')
            .split('.')
            .at(-1)} list must keep ${count(current, list) ?? 0} items.`,
        });

    const next: Setting = { ...(text as Setting) };
    // Site images are always needed: a new upload replaces one, but nothing removes it.
    for (const i of IMAGES[params.key] ?? []) {
      form.delete(`remove_${i.key}`);
      next[i.key] = await fileField(form, i.key, (current[i.key] as string | null) ?? null);
    }
    if (params.key === 'home') {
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
    setSetting(params.key, next);
    redirect(303, `/settings/${params.key}?saved`);
  },
};
