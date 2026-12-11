import http from 'k6/http';
import { sleep, check } from 'k6';
import { apiBaseUrl, jsonParams, observeResponse } from './api.js';
import { catalog } from './data.js';
import {
  ordersListDuration,
  productSearchDuration,
  productsListDuration,
  registrationDuration,
} from './metrics.js';

function fixtureForCurrentIteration() {
  return catalog[(__VU + __ITER) % catalog.length];
}

function listProducts(fixture) {
  const url = apiBaseUrl + '/products?category=' + encodeURIComponent(fixture.category) + '&page=1&limit=10';
  const response = http.get(url, { tags: { endpoint: 'products_list' } });
  observeResponse(response, 'products_list', 200, productsListDuration);

  if (response.status === 200) {
    const body = response.json();
    check(body, {
      'products_list has an items array': function (result) {
        return Array.isArray(result.items);
      },
    });
  }
}

function searchProducts(fixture) {
  const query = encodeURIComponent(fixture.searchTerm);
  const category = encodeURIComponent(fixture.category);
  const response = http.get(
    apiBaseUrl + '/search/products?q=' + query + '&category=' + category + '&page=1&limit=10',
    { tags: { endpoint: 'product_search' } }
  );
  observeResponse(response, 'product_search', 200, productSearchDuration);

  if (response.status === 200) {
    const body = response.json();
    check(body, {
      'product_search has an items array': function (result) {
        return Array.isArray(result.items);
      },
    });
  }
}

function listOrders(token) {
  const response = http.get(
    apiBaseUrl + '/orders?status=PENDING',
    jsonParams('orders_list', token)
  );
  observeResponse(response, 'orders_list', 200, ordersListDuration);

  if (response.status === 200) {
    const body = response.json();
    check(body, {
      'orders_list has an items array': function (result) {
        return Array.isArray(result.items);
      },
    });
  }
}

function registerUniqueUser() {
  const uniquePart = __VU + '-' + __ITER + '-' + Date.now() + '-' + Math.floor(Math.random() * 1000000);
  const response = http.post(
    apiBaseUrl + '/auth/register',
    JSON.stringify({
      name: 'Performance User ' + uniquePart,
      email: 'k6-' + uniquePart + '@example.test',
      password: 'K6pass-' + uniquePart,
    }),
    jsonParams('user_registration')
  );
  observeResponse(response, 'user_registration', 201, registrationDuration);
}

export function closedWorkload(data) {
  const fixture = fixtureForCurrentIteration();
  const thinkTime = Number(__ENV.THINK_TIME_SECONDS || 1);

  listProducts(fixture);
  sleep(thinkTime);
  searchProducts(fixture);
  sleep(thinkTime);
  listOrders(data.token);
  sleep(thinkTime);
  registerUniqueUser();
}

export function openWorkload(data) {
  const fixture = fixtureForCurrentIteration();
  const selectedEndpoint = (__VU + __ITER) % 3;

  if (selectedEndpoint === 0) {
    listProducts(fixture);
  } else if (selectedEndpoint === 1) {
    searchProducts(fixture);
  } else {
    listOrders(data.token);
  }

  sleep(Number(__ENV.THINK_TIME_SECONDS || 1));
}
