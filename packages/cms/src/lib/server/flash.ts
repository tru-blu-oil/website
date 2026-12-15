// A one-time message ("Saved.") for the next page, carried across a Save's redirect in a short-lived cookie, so the
// address needs no ?saved. The layout reads it once and shows it as a toast.
import type { Cookies } from '@sveltejs/kit';

const NAME = 'flash';
export const flash = (cookies: Cookies, message: string) => cookies.set(NAME, message, { path: '/', httpOnly: true, sameSite: 'lax', maxAge: 60 });
export const takeFlash = (cookies: Cookies) => {
  const message = cookies.get(NAME);
  if (message) cookies.delete(NAME, { path: '/' });
  return message ?? null;
};
