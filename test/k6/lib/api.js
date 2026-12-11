import { check } from 'k6';
import { appServerErrorRate } from './metrics.js';

export const apiBaseUrl = (__ENV.API_BASE_URL || 'http://localhost:3000').replace(/\/+$/, '');

export function observeResponse(response, endpoint, expectedStatus, durationMetric) {
  durationMetric.add(response.timings.duration);
  appServerErrorRate.add(response.status >= 500, { endpoint: endpoint });

  check(response, {
    [endpoint + ' returns ' + expectedStatus]: function (res) {
      return res.status === expectedStatus;
    },
  });
}

export function jsonParams(endpoint, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers.Authorization = 'Bearer ' + token;
  }

  return {
    headers: headers,
    tags: { endpoint: endpoint },
  };
}
