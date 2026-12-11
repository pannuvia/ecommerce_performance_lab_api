import http from 'k6/http';
import { check } from 'k6';
import { apiBaseUrl, jsonParams } from './api.js';

export function setup() {
  const response = http.post(
    apiBaseUrl + '/auth/login',
    JSON.stringify({
      email: __ENV.API_EMAIL || 'admin@ecommerce.local',
      password: __ENV.API_PASSWORD || '123456',
    }),
    jsonParams('auth_login')
  );

  const authenticated = check(response, {
    'setup login succeeds': function (res) {
      return res.status === 200;
    },
  });

  if (!authenticated) {
    throw new Error('Login do setup falhou. Confira API_BASE_URL, API_EMAIL e API_PASSWORD.');
  }

  const body = response.json();
  if (!body || !body.token) {
    throw new Error('A resposta do login não contém o token JWT esperado.');
  }

  return { token: body.token };
}
