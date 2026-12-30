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
    const error = new Error(data?.error ?? 'Algo deu errado. Tente de novo.');
    error.status = response.status;
    throw error;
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

export function getWeather(token, city) {
  return request(`/weather?city=${encodeURIComponent(city)}`, { token });
}

export function saveRecord(token, city) {
  return request('/records', { method: 'POST', body: { city }, token });
}

export function listRecords(token) {
  return request('/records', { token });
}

export function deleteRecord(token, id) {
  return request(`/records/${id}`, { method: 'DELETE', token });
}
