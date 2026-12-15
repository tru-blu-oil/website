import { categories } from '#lib/catalog.ts';
import { error } from '@sveltejs/kit';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = () => categories.flatMap((c) => [{ path: c.slug }, ...c.subCategories.map((s) => ({ path: `${c.slug}/${s.slug}` }))]);

export const load: PageLoad = ({ params }) => {
  const [c, s, ...rest] = params.path.split('/');
  const category = categories.find((x) => x.slug === c);
  const sub = s ? category?.subCategories.find((x) => x.slug === s) : undefined;
  if (!category || (s && !sub) || rest.length) error(404, 'Not found');
  return { category, sub };
};
