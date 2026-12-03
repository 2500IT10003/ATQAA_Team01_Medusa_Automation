import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = 'https://atqaa-medusa-store.onrender.com/store';
const API_KEY = __ENV.MEDUSA_API_KEY;

// Request headers
const params = {
    headers: {
        'x-publishable-api-key': API_KEY,
        'Content-Type': 'application/json',
    },
};

// Performance configuration
export const options = {
    vus: 5,
    duration: '20s',
    thresholds: {
        http_req_duration: ['p(95)<800'],
        http_req_failed: ['rate<0.02'],
    },
};

export default function () {
    const res = http.get(`${BASE_URL}/products`, params);

    // Verify response
    const success = check(res, {
        'status is 200': (r) => r.status === 200,
    });

    // Debugging: display errors only when requests fail
    if (!success) {
        console.error(`Status Code: ${res.status}`);
        console.error(`Response Body: ${res.body}`);
        console.error(`Response Time: ${res.timings.duration} ms`);
    }

    // Simulate human behavior
    sleep(1);
}