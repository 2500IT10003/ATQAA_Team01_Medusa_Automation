# GDPR Synthetic Customer Data Specification

## 1. Purpose & Compliance Scope
This specification defines the synthetic customer and address data dictionary for Medusa.js automated performance and API testing. Zero real-world Personally Identifiable Information (PII) is permitted.

## 2. Customer & Address Data Dictionary
| Field Name | Data Type | Format / Constraints | GDPR Anonymization Rule |
| :--- | :--- | :--- | :--- |
| `customer_id` | String | `cust_syn_0001` to `cust_syn_1000` | Sequential synthetic identifier |
| `first_name` | String | UTF-8 string (1–50 chars) | Generated via Python Faker (no real names) |
| `last_name` | String | UTF-8 string (1–50 chars) | Generated via Python Faker |
| `email` | String | Unique RFC 5322 email | Strictly `@testmail.io` or `@example.com` |
| `phone` | String | E.164 international format (`+84...`, `+1...`, `+95...`) | Randomized dummy subscriber digits |
| `address_1` | String | Street number & street name (max 120 chars) | Synthetic street addresses |
| `postal_code` | String | 5–10 alphanumeric characters | Dummy region-matched postal codes |
| `country_code` | String | ISO 3166-1 alpha-2 (`vn`, `us`, `mm`) | Restricted to target storefront markets |

## 3. Dataset Composition & Edge-Case Rules
- **Standard Records (95% — `cust_syn_0001` to `cust_syn_0950`):** Valid international names, standard street addresses, 5-digit postal codes, and valid E.164 phone numbers.
- **Boundary Edge Cases (5% — `cust_syn_0951` to `cust_syn_1000`):** Injects Unicode accents and apostrophes (`-Nguyễn'Äö`), maximum-length 120-character street addresses, and hyphenated postal codes (`99999-9999`).

## 4. Peer Review Log
| Date | Reviewer Name | Status |
| :--- | :--- | :--- |
| 2026-12-03 | Kaung Satt Win | Approved |