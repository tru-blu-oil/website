import type { Row } from '../types.ts';
import { BASE } from './base.ts';
import { session } from './session.ts';

// Directus wraps responses in { data }; T is what the caller expects back.
export const api = async <T = Row[]>(method: string, path: string, body?: unknown): Promise<T> => {
  const res = await fetch(BASE + path, {
    method,
    headers: {
      'content-type': 'application/json',
      ...(session.token && { authorization: `Bearer ${session.token}` }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${await res.text()}`);
  return res.status === 204 ? (null as T) : ((await res.json()) as { data: T }).data;
};
