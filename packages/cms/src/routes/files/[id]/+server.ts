import { get } from '#lib/server/db.ts';
import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = ({ params }) => {
  const f = get<{ name: string; type: string; data: Uint8Array }>('SELECT name, type, data FROM files WHERE id = ?', params.id);
  if (!f) error(404, 'File not found');
  return new Response(new Uint8Array(f.data), {
    headers: { 'content-type': f.type, 'content-disposition': `inline; filename="${encodeURIComponent(f.name)}"`, 'cache-control': 'private, no-cache' },
  });
};
