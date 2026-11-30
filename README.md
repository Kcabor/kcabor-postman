# Kcabor API Postman collection

[![CI](https://github.com/Kcabor/kcabor-postman/actions/workflows/validate.yml/badge.svg)](https://github.com/Kcabor/kcabor-postman/actions/workflows/validate.yml) [![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

[![Run in Postman](https://run.pstmn.io/button.svg)](https://god.gw.postman.com/run-collection/60486327-ba707c37-f215-43b3-a7b6-1676aa2cf48f?action=collection%2Ffork&source=rip_markdown&collection-url=entityId%3D60486327-ba707c37-f215-43b3-a7b6-1676aa2cf48f%26entityType%3Dcollection%26workspaceId%3Df02aa430-a108-4f1d-9cce-046197ece6f7#?env%5BKcabor%20Test%5D=W3sia2V5IjoiYmFzZVVybCIsInZhbHVlIjoiaHR0cHM6Ly9hcGkua2NhYm9yLmNvbS92MSIsImVuYWJsZWQiOnRydWUsInR5cGUiOiJkZWZhdWx0Iiwic2Vzc2lvblZhbHVlIjoiaHR0cHM6Ly9hcGkua2NhYm9yLmNvbS92MSIsImNvbXBsZXRlU2Vzc2lvblZhbHVlIjoiaHR0cHM6Ly9hcGkua2NhYm9yLmNvbS92MSIsInNlc3Npb25JbmRleCI6MH0seyJrZXkiOiJvYXV0aEJhc2VVcmwiLCJ2YWx1ZSI6Imh0dHBzOi8vYXBpLmtjYWJvci5jb20iLCJlbmFibGVkIjp0cnVlLCJ0eXBlIjoiZGVmYXVsdCIsInNlc3Npb25WYWx1ZSI6Imh0dHBzOi8vYXBpLmtjYWJvci5jb20iLCJjb21wbGV0ZVNlc3Npb25WYWx1ZSI6Imh0dHBzOi8vYXBpLmtjYWJvci5jb20iLCJzZXNzaW9uSW5kZXgiOjF9LHsia2V5IjoiYXV0aG9yaXplVXJsIiwidmFsdWUiOiJodHRwczovL3BhcnRuZXJzLmtjYWJvci5jb20vb2F1dGgvYXV0aG9yaXplIiwiZW5hYmxlZCI6dHJ1ZSwidHlwZSI6ImRlZmF1bHQiLCJzZXNzaW9uVmFsdWUiOiJodHRwczovL3BhcnRuZXJzLmtjYWJvci5jb20vb2F1dGgvYXV0aG9yaXplIiwiY29tcGxldGVTZXNzaW9uVmFsdWUiOiJodHRwczovL3BhcnRuZXJzLmtjYWJvci5jb20vb2F1dGgvYXV0aG9yaXplIiwic2Vzc2lvbkluZGV4IjoyfSx7ImtleSI6InNlY3JldF9rZXkiLCJ2YWx1ZSI6ImtjX3Rlc3Rfc2tfUkVQTEFDRV9NRSIsImVuYWJsZWQiOnRydWUsInR5cGUiOiJzZWNyZXQiLCJzZXNzaW9uVmFsdWUiOiJrY190ZXN0X3NrX1JFUExBQ0VfTUUiLCJjb21wbGV0ZVNlc3Npb25WYWx1ZSI6ImtjX3Rlc3Rfc2tfUkVQTEFDRV9NRSIsInNlc3Npb25JbmRleCI6M30seyJrZXkiOiJvYXV0aF9jbGllbnRfaWQiLCJ2YWx1ZSI6ImtjX3Rlc3RfY2xpX1JFUExBQ0VfTUUiLCJlbmFibGVkIjp0cnVlLCJ0eXBlIjoiZGVmYXVsdCIsInNlc3Npb25WYWx1ZSI6ImtjX3Rlc3RfY2xpX1JFUExBQ0VfTUUiLCJjb21wbGV0ZVNlc3Npb25WYWx1ZSI6ImtjX3Rlc3RfY2xpX1JFUExBQ0VfTUUiLCJzZXNzaW9uSW5kZXgiOjR9LHsia2V5Ijoib2F1dGhfcmVkaXJlY3RfdXJpIiwidmFsdWUiOiJodHRwczovL29hdXRoLnBzdG1uLmlvL3YxL2NhbGxiYWNrIiwiZW5hYmxlZCI6dHJ1ZSwidHlwZSI6ImRlZmF1bHQiLCJzZXNzaW9uVmFsdWUiOiJodHRwczovL29hdXRoLnBzdG1uLmlvL3YxL2NhbGxiYWNrIiwiY29tcGxldGVTZXNzaW9uVmFsdWUiOiJodHRwczovL29hdXRoLnBzdG1uLmlvL3YxL2NhbGxiYWNrIiwic2Vzc2lvbkluZGV4Ijo1fV0=)

Public workspace: https://www.postman.com/kcabor/kcabor-api

Source and issues: https://github.com/Kcabor/kcabor-postman

`kcabor-api-v1.postman_collection.json` is a Postman v2.1 collection with every `/v1` endpoint (149 requests in 19 folders, including a Connect folder for platforms) plus the OAuth endpoints. Each request has an example body and an example response taken from the OpenAPI spec.

## Use it

1. Click **Run in Postman** above to fork the collection with the Kcabor Test environment, or in Postman go to Import and choose the collection plus `kcabor-test.postman_environment.json` (and `kcabor-live.postman_environment.json` if you need live).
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
