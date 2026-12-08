import http from 'k6/http';
import { check, group, sleep } from 'k6';

const BASE_URL = `${__ENV.MEDUSA_BACKEND_URL || 'https://atqaa-medusa-store.onrender.com'}/store`;
const PUBLISHABLE_KEY = __ENV.MEDUSA_PUBLISHABLE_KEY || '';

if (!PUBLISHABLE_KEY) {
  console.warn('[WARNING] MEDUSA_PUBLISHABLE_KEY is missing! Requests may fail with HTTP 400.');
}

const requestHeaders = {
  'Content-Type': 'application/json',
};

if (PUBLISHABLE_KEY) {
  requestHeaders['x-publishable-api-key'] = PUBLISHABLE_KEY;
}

export function group2CheckoutFlow(customer) {
  let variantIds = [];
  let regionId = null;
  let cartId = null;

  // 1. Fetch product variants (GET /store/products?fields=*variants)
  group('01_Fetch_Product_Variants', () => {
    const res = http.get(`${BASE_URL}/products?fields=*variants`, {
      headers: requestHeaders,
      tags: { method_type: 'GET' },
    });

    check(res, {
      'GET /products?fields=*variants status is 200': (r) => r.status === 200,
    });

    if (res.status === 200) {
      const products = res.json('products') || [];
      for (const p of products) {
        for (const v of p.variants || []) {
          if (v.id) variantIds.push(v.id);
        }
      }
    }
  });

  if (variantIds.length === 0) {
    sleep(1);
    return;
  }

  // Fetch region_id required by Medusa v2 cart creation
  const regRes = http.get(`${BASE_URL}/regions`, {
    headers: requestHeaders,
    tags: { method_type: 'GET' },
  });
  if (regRes.status === 200 && (regRes.json('regions') || []).length > 0) {
    regionId = regRes.json('regions')[0].id;
  }

  sleep(0.5);

  // 2. Create cart with Sprint 7 CSV customer data (POST /store/carts)
  group('02_Create_Cart', () => {
    const payload = JSON.stringify({
      region_id: regionId,
      email: customer.email,
    });

    const res = http.post(`${BASE_URL}/carts`, payload, {
      headers: requestHeaders,
      tags: { method_type: 'POST' },
    });

    check(res, {
      'POST /carts status is 200 or 201': (r) => r.status === 200 || r.status === 201,
    });

    if (res.status === 200 || res.status === 201) {
      cartId = res.json('cart.id');
    }
  });

  if (!cartId) {
    sleep(1);
    return;
  }

  sleep(0.5);

  // 3. Add multiple items with randomized quantities 1–3 (POST /store/carts/:id/line-items)
  group('03_Add_Multiple_Line_Items', () => {
    const itemCount = 2;
    for (let i = 0; i < itemCount; i++) {
      const variantId = variantIds[Math.floor(Math.random() * variantIds.length)];
      const quantity = Math.floor(Math.random() * 3) + 1;

      const res = http.post(
        `${BASE_URL}/carts/${cartId}/line-items`,
        JSON.stringify({ variant_id: variantId, quantity }),
        {
          headers: requestHeaders,
          tags: { method_type: 'POST' },
        }
      );

      check(res, {
        'POST /carts/:id/line-items status is 200 or 201': (r) =>
          r.status === 200 || r.status === 201,
      });
    }
  });

  sleep(0.5);

  // 4. Update cart shipping address & email (POST /store/carts/:id)
  group('04_Update_Cart_Address', () => {
    const payload = JSON.stringify({
      email: customer.email,
      shipping_address: {
        first_name: customer.first_name || 'Khin',
        last_name: customer.last_name || 'Aung',
        address_1: customer.address_1 || '181 Johnson Course',
        city: 'Yangon',
        country_code: (customer.country_code || 'mm').toLowerCase(),
        postal_code: customer.postal_code || '11181',
        phone: customer.phone || '+95913356886',
      },
    });

    const res = http.post(`${BASE_URL}/carts/${cartId}`, payload, {
      headers: requestHeaders,
      tags: { method_type: 'POST' },
    });

    check(res, {
      'POST /carts/:id update address status is 200': (r) => r.status === 200,
    });
  });

  sleep(0.5);

  // 5. Fetch available shipping options (GET /store/shipping-options?cart_id=:id)
  group('05_Fetch_Shipping_Options', () => {
    const res = http.get(`${BASE_URL}/shipping-options?cart_id=${cartId}`, {
      headers: requestHeaders,
      tags: { method_type: 'GET' },
    });

    check(res, {
      'GET /shipping-options status is 200': (r) => r.status === 200,
    });
  });

  sleep(1);
}
