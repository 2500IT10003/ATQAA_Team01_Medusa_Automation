import http from 'k6/http';
import { check, sleep } from 'k6';
import { SharedArray } from 'k6/data';
import papaparse from 'https://jslib.k6.io/papaparse/5.1.1/index.js';
import { htmlReport } from 'https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js';

// Task 8.1.1: Stream 1,000 synthetic customer records via SharedArray
const customers = new SharedArray('synthetic_customers', function () {
  return papaparse.parse(open('../data/sprint7_customers_1k.csv'), {
    header: true,
    skipEmptyLines: true,
  }).data;
});

const BASE_URL = __ENV.BASE_URL || 'https://atqaa-medusa-store.onrender.com/store';
const PUBLISHABLE_KEY = __ENV.PUBLISHABLE_KEY || '';

export const options = {
  // Task 8.1.2: Multi-Stage Virtual User (VU) Execution Profile
  stages: [
    { duration: '2m', target: 20 }, // Stage 1: Ramp-up to 20 VUs
    { duration: '5m', target: 50 }, // Stage 2: Sustained peak load at 50 VUs
    { duration: '1m', target: 0 },  // Stage 3: Ramp-down to 0 VUs
  ],
  // Task 8.1.3: Strict SLA Pass/Fail Quality Gates
  thresholds: {
    http_req_duration: ['p(95)<500', 'p(99)<1000'],
    http_req_failed: ['rate<0.01'],
  },
};

export default function () {
  const customer = customers[(__VU + __ITER) % customers.length];
  const headers = {
    'Content-Type': 'application/json',
    ...(PUBLISHABLE_KEY ? { 'x-publishable-api-key': PUBLISHABLE_KEY } : {}),
  };

  // 1. Browse Storefront Product Catalog
  const prodRes = http.get(`${BASE_URL}/products`, { headers });
  check(prodRes, {
    'GET /products status is 200': (r) => r.status === 200,
  });

  // 2. Create Storefront Cart parameterized with synthetic customer email
  const cartPayload = JSON.stringify({
    email: customer.email,
  });
  const cartRes = http.post(`${BASE_URL}/carts`, cartPayload, { headers });
  check(cartRes, {
    'POST /carts status is 200/201': (r) => r.status === 200 || r.status === 201,
  });

  sleep(1);
}

// Task 8.1.5: Export Visual HTML Report & JSON Telemetry
export function handleSummary(data) {
  return {
    'reports/k6_performance_report.html': htmlReport(data),
    'reports/k6-results.json': JSON.stringify(data),
  };
}