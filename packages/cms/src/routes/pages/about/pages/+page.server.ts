import { redirect } from '@sveltejs/kit';

// The list of About pages is the Pages tab of the About screen.
export const load = () => redirect(307, '/pages/about?tab=pages');
