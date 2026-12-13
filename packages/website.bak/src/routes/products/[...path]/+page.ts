import { allPlacePaths, resolvePlace } from '#lib/content.ts';
import { error } from '@sveltejs/kit';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = () => allPlacePaths().map((path) => ({ path }));

export const load: PageLoad = ({ params }) => {
  const place = resolvePlace(params.path.split('/'));
  if (!place) error(404, 'Not found');
  return { place };
};
