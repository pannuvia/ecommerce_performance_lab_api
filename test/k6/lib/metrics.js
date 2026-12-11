import { Rate, Trend } from 'k6/metrics';

export const appServerErrorRate = new Rate('app_server_error_rate');
export const productsListDuration = new Trend('products_list_duration', true);
export const productSearchDuration = new Trend('product_search_duration', true);
export const ordersListDuration = new Trend('orders_list_duration', true);
export const registrationDuration = new Trend('registration_duration', true);

export const thresholds = {
  checks: ['rate>0.99'],
  http_req_failed: ['rate<0.01'],
  app_server_error_rate: ['rate<0.01'],
  'app_server_error_rate{endpoint:orders_list}': ['rate<0.01'],
  products_list_duration: ['avg<400'],
  product_search_duration: ['avg<400'],
  orders_list_duration: ['avg<400'],
};

export const closedThresholds = {
  ...thresholds,
  registration_duration: ['avg<400'],
};
