import { SharedArray } from 'k6/data';
import papaparse from '../utils/papaparse.js';
import { htmlReport } from '../utils/k6-reporter.js';
import { textSummary } from 'https://jslib.k6.io/k6-summary/0.0.1/index.js';
import { group2CheckoutFlow } from '../utils/group2_checkout_khinthuzaraung.js';

const csvData = new SharedArray('customers_1k', function () {
  const rawCsv = open('../../data/medusa_synthetic_customers_1k.csv');
  return papaparse.parse(rawCsv, { header: true }).data.filter((row) => row.email);
});

export const options = {
  stages: [
    { duration: '30s', target: 15 },
    { duration: '1m30s', target: 15 },
    { duration: '30s', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<2000'],
    http_req_failed: ['rate<0.02'],
    'http_req_waiting{method_type:GET}': ['p(95)<2000'],
    'http_req_waiting{method_type:POST}': ['p(95)<2000'],
  },
};

export default function () {
  const customer = csvData[Math.floor(Math.random() * csvData.length)];
  group2CheckoutFlow(customer);
}

export function handleSummary(data) {
  return {
    'k6/reports/6_group2_checkout_khinthuzaraung.html': htmlReport(data),
    stdout: textSummary(data, { indent: ' ', enableColors: true }),
  };
}
