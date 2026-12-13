import { api } from './api.ts';
import { env } from './env.ts';
import { session } from './session.ts';

export const login = async () => {
  const { access_token } = await api<{ access_token: string }>('POST', '/auth/login', {
    email: env.ADMIN_EMAIL,
    password: env.ADMIN_PASSWORD,
  });
  session.token = access_token;
};
