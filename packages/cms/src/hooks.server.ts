// After every save (any form post), the database is written out to content/, so git always has the latest.
import { exportContent } from '#lib/server/content.ts';
import type { Handle } from '@sveltejs/kit/hooks';

export const handle: Handle = async ({ event, resolve }) => {
  const response = await resolve(event);
  if (event.request.method === 'POST') exportContent();
  return response;
};
