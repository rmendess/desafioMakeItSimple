async function request(path, { method = 'GET', body, token } = {}) {
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(path, {
      method,
      headers,
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new Error('Não foi possível falar com o servidor');
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.error ?? 'Algo deu errado. Tente de novo.');
  }
  return data;
}

export function register(email, password) {
  return request('/auth/register', {
    method: 'POST',
    body: { email, password },
  });
}

export async function login(email, password) {
  const { accessToken } = await request('/auth/login', {
    method: 'POST',
    body: { email, password },
  });
  return accessToken;
}
