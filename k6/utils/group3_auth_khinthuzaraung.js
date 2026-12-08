import http from 'k6/http';
import { check, group, sleep } from 'k6';

const HOST_URL = __ENV.MEDUSA_BACKEND_URL || 'https://atqaa-medusa-store.onrender.com';
const STORE_URL = `${HOST_URL}/store`;
const PUBLISHABLE_KEY = __ENV.MEDUSA_PUBLISHABLE_KEY || '';
const TEST_PASSWORD = __ENV.PERF_TEST_PASSWORD || 'MedusaPerf@2026!';

if (!PUBLISHABLE_KEY) {
  console.warn('[WARNING] MEDUSA_PUBLISHABLE_KEY is missing! Requests may fail with HTTP 400.');
}

const baseHeaders = {
  'Content-Type': 'application/json',
};

if (PUBLISHABLE_KEY) {
  baseHeaders['x-publishable-api-key'] = PUBLISHABLE_KEY;
}

export function group3AuthFlow(customer) {
  const uniqueEmail = `perf_${__VU}_${__ITER}_${customer.email}`;
  let regToken = null;

  // 1. Register a new customer account (POST /auth/customer/emailpass/register + POST /store/customers)
  group('01_Register_Customer', () => {
    const authRes = http.post(
      `${HOST_URL}/auth/customer/emailpass/register`,
      JSON.stringify({
        email: uniqueEmail,
        password: TEST_PASSWORD,
      }),
      { headers: baseHeaders }
    );

    check(authRes, {
      'POST /auth/customer/emailpass/register status is 200 or 201': (r) =>
        r.status === 200 || r.status === 201,
    });

    if (authRes.status === 200 || authRes.status === 201) {
      regToken = authRes.json('token');
    }

    if (regToken) {
      const profileRes = http.post(
        `${STORE_URL}/customers`,
        JSON.stringify({
          email: uniqueEmail,
          first_name: customer.first_name || 'Khin',
          last_name: customer.last_name || 'Aung',
        }),
        {
          headers: {
            ...baseHeaders,
            Authorization: `Bearer ${regToken}`,
          },
        }
      );

      check(profileRes, {
        'POST /store/customers profile creation status is 200 or 201': (r) =>
          r.status === 200 || r.status === 201,
      });
    }
  });

  // 2. Think-time pause
  sleep(1);

  // 3. Authenticate / Login with newly created credentials (POST /auth/customer/emailpass)
  group('02_Login_Customer', () => {
    const loginRes = http.post(
      `${HOST_URL}/auth/customer/emailpass`,
      JSON.stringify({
        email: uniqueEmail,
        password: TEST_PASSWORD,
      }),
      { headers: baseHeaders }
    );

    check(loginRes, {
      'POST /auth/customer/emailpass login status is 200': (r) => r.status === 200,
      'Login response contains JWT token': (r) => Boolean(r.json('token')),
    });
  });

  sleep(1);
}
