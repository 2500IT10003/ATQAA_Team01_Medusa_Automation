import { SharedArray } from 'k6/data';
import papaparse from '../utils/papaparse.js';
import { htmlReport } from '../utils/k6-reporter.js';
import { textSummary } from 'https://jslib.k6.io/k6-summary/0.0.1/index.js';
import { group3AuthFlow } from '../utils/group3_auth_khinthuzaraung.js';

const csvData = new SharedArray('customers_1k', function () {
  const rawCsv = open('../../data/medusa_synthetic_customers_1k.csv');
  return papaparse.parse(rawCsv, { header: true }).data.filter((row) => row.email);
});

export const options = {
  stages: [
    { duration: '30s', target: 10 },
    { duration: '1m30s', target: 10 },
    { duration: '30s', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<2500'],
    http_req_failed: ['rate<0.05'],
  },
};

export default function () {
  const customer = csvData[Math.floor(Math.random() * csvData.length)];
  group3AuthFlow(customer);
}

export function handleSummary(data) {
  return {
    'k6/reports/7_group3_auth_khinthuzaraung.html': htmlReport(data),
    stdout: textSummary(data, { indent: ' ', enableColors: true }),
  };
}
