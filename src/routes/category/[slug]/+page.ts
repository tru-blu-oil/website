import { error } from '@sveltejs/kit';
import { categories, getCategory } from '#lib/content.ts';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = () => categories.map((c) => ({ slug: c.slug }));

export const load: PageLoad = ({ params }) => {
	const category = getCategory(params.slug);
	if (!category) error(404, 'Category not found');
	return { category };
};
