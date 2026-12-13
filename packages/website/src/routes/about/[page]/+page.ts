import { aboutPages } from '#lib/about.ts';
import { error } from '@sveltejs/kit';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = () => aboutPages.map((p) => ({ page: p.slug }));

export const load: PageLoad = ({ params }) => {
  const page = aboutPages.find((p) => p.slug === params.page);
  if (!page) error(404, 'Not found');
  return { page };
};
