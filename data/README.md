# GDPR-Compliant Synthetic Customer Dataset

## Overview
Generated via `scripts/generate_customers.py` and audited via `scripts/validate_customers.py`. Contains 1,000 synthetic Medusa.js customer records with zero real PII.

## Dataset Files
- `data/sprint7_customers_1k.csv` & `data/customers_1000.json`: 1,000 synthetic customer profile records (8 columns) used for Sprint 7–9 API and k6 performance testing.
- `data/medusa_synthetic_customers_1k.csv`: 1,000 synthetic customer & order checkout records (7 columns) preserved from Lab 04.

## Schema (`sprint7_customers_1k.csv` — 8 Columns)
- `customer_id`: `cust_syn_0001` – `cust_syn_1000`
- `first_name` / `last_name`: UTF-8 synthetic names
- `email`: Unique `@testmail.io` or `@example.com` addresses
- `phone`: E.164 format (`+84`, `+1`, `+95`)
- `address_1`: Synthetic street address (max 120 chars)
- `postal_code`: 5-digit or hyphenated dummy postal codes
- `country_code`: `vn`, `us`, or `mm`

## Boundary Edge Cases (5%)
Rows `cust_syn_0951` through `cust_syn_1000` inject Unicode accents (`-Nguyễn'Äö`), 120-character street addresses, and hyphenated postal codes (`99999-9999`).

## k6 SharedArray Ingestion Example
```javascript
import { SharedArray } from 'k6/data';
import papaparse from '[https://jslib.k6.io/papaparse/5.1.1/index.js](https://jslib.k6.io/papaparse/5.1.1/index.js)';

const customers = new SharedArray('synthetic_customers', () => {
  return papaparse.parse(open('../data/sprint7_customers_1k.csv'), {
    header: true,
    skipEmptyLines: true,
  }).data;
});