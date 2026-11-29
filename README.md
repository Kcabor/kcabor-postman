# Kcabor API Postman collection

[![CI](https://github.com/Kcabor/kcabor-postman/actions/workflows/validate.yml/badge.svg)](https://github.com/Kcabor/kcabor-postman/actions/workflows/validate.yml) [![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Source and issues: https://github.com/Kcabor/kcabor-postman

`kcabor-api-v1.postman_collection.json` is a Postman v2.1 collection with every `/v1` endpoint (112 requests in 18 folders) plus the OAuth endpoints. Each request has an example body and an example response taken from the OpenAPI spec.

## Use it

1. In Postman, go to Import and choose the collection plus `kcabor-test.postman_environment.json` (and `kcabor-live.postman_environment.json` if you need live).
2. Pick the **Kcabor Test** environment and set `secret_key` to your `kc_test_sk_…` key from partners.kcabor.com/developers/keys.
3. Run **Delivery quotes, Create a quote**, then **Deliveries, Create a delivery**. Ids from each response are saved into collection variables (`quote_id`, `delivery_id`, …), so the next request picks them up.

## What the scripts do

- **Pre-request (collection level):** every POST gets an `Idempotency-Key` (a fresh UUID) unless the request already sets one. The key is saved as `last_idempotency_key`. To test a replay, set the header yourself with the same value.
- **Tests (collection level):** saves the `id` of the returned object by type and logs `error.code` and `error.request_id` on failures.
- **OAuth folder:** "Authorize" makes a PKCE S256 pair (`pkce_verifier`, `pkce_challenge`). Open its URL in a browser, approve, and paste the `code` into `oauth_code`. "Exchange code" then saves `customer_access_token`, which the Customer API folder uses.

## Regenerate

The collection is generated from the app's OpenAPI document, so update it when the API changes:

```bash
php artisan scramble:export --path=sdks/spec/openapi.json
node -e "const f='sdks/spec/openapi.json',j=require('./'+f);j.servers=[{url:'https://api.kcabor.com/v1'}];require('fs').writeFileSync(f,JSON.stringify(j,null,2)+'\n')"
node sdks/postman/scripts/generate.mjs
```

MIT licensed.
