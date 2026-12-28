import { session } from './session.js';

export async function api(path, { method = 'GET', body, form } = {}) {
  const token = session.get()?.token;
  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: {
        ...(token && { authorization: `Bearer ${token}` }),
        ...(body && { 'content-type': 'application/json' }),
      },
      body: form ?? (body && JSON.stringify(body)),
    });
  } catch {
    throw new Error('Cannot reach the server. Check your connection.');
  }
  const data = await res.json().catch(() => null);
  if (res.status === 401 && token) {
    session.clear();
    location.reload();
  }
  if (!res.ok) throw new Error(data?.error || 'Something went wrong');
  return data;
}
