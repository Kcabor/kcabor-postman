#!/usr/bin/env node
/**
 * Builds the Postman v2.1 collection and environments from sdks/spec/openapi.json.
 *
 *   php artisan scramble:export --path=sdks/spec/openapi.json   (from the repo root)
 *   node sdks/postman/scripts/generate.mjs
 *
 * No dependencies. Example bodies come from the schema (example, default, enum, type).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const spec = JSON.parse(readFileSync(join(root, '..', 'spec', 'openapi.json'), 'utf8'));

const resolve = (schema) => {
  let s = schema;
  let guard = 0;
  while (s && s.$ref && guard++ < 20) {
    s = s.$ref.replace(/^#\//, '').split('/').reduce((o, k) => o?.[k], spec);
  }
  return s ?? {};
};

const sampleString = (name, s) => {
  if (s.format === 'date-time') return '2026-12-01T09:30:00Z';
  if (s.format === 'date') return '2026-12-01';
  if (s.format === 'email') return 'ada@example.com';
  if (s.format === 'uri' || /url$/.test(name)) return 'https://example.com/webhooks/kcabor';
  if (/phone/.test(name)) return '+2348012345678';
  if (/address/.test(name)) return '12 Admiralty Way, Lekki Phase 1, Lagos';
  if (/^name$/.test(name)) return 'Ada Obi';
  if (/reason/.test(name)) return 'Customer asked to cancel';
  if (/reference/.test(name)) return 'ORDER-1001';
  if (/quote_id/.test(name)) return '{{quote_id}}';
  if (/instructions|notes|description/.test(name)) return 'Call on arrival';
  if (name === 'delivery_method') return 'motorcycle';
  return 'string';
};

const sample = (schema, name = '', depth = 0) => {
  const s = resolve(schema);
  if (depth > 6) return undefined;
  if (s.example !== undefined) return s.example;
  if (s.examples && s.examples.length) return s.examples[0];
  if (s.default !== undefined) return s.default;
  if (s.enum && s.enum.length) return s.enum[0];
  const variants = s.anyOf || s.oneOf;
  if (variants) {
    const pick = variants.map(resolve).find((v) => v.type !== 'null') || variants[0];
    return sample(pick, name, depth + 1);
  }
  if (s.allOf) return Object.assign({}, ...s.allOf.map((v) => sample(v, name, depth + 1)));
  let type = Array.isArray(s.type) ? s.type.find((t) => t !== 'null') : s.type;
  if (!type && s.properties) type = 'object';
  switch (type) {
    case 'object': {
      const out = {};
      for (const [key, value] of Object.entries(s.properties || {})) {
        const v = sample(value, key, depth + 1);
        if (v !== undefined) out[key] = v;
      }
      return out;
    }
    case 'array': {
      const item = sample(s.items || {}, name, depth + 1);
      return item === undefined ? [] : [item];
    }
    case 'integer':
      if (/lat/.test(name)) return 6;
      return s.minimum ?? 1;
    case 'number':
      if (/^lat$/.test(name)) return 6.4474;
      if (/^lng$/.test(name)) return 3.4733;
      return s.minimum ?? 1;
    case 'boolean':
      return false;
    case 'string':
      return sampleString(name, s);
    default:
      return undefined;
  }
};

const pathVar = (name) => {
  const map = {
    deliveryId: 'delivery_id', quoteId: 'quote_id', errandId: 'errand_id', rideId: 'ride_id',
    purchaseId: 'purchase_id', serviceId: 'service_id', invoiceId: 'invoice_id', storeId: 'store_id',
    productId: 'product_id', categoryId: 'category_id', orderId: 'order_id', syncId: 'sync_id',
    endpointId: 'endpoint_id', eventId: 'event_id', store: 'customer_store_id', quote: 'customer_quote_id',
    order: 'customer_order_id',
  };
  return map[name] || name;
};

const isCustomer = (path) => path.startsWith('/customer/');

const folders = new Map();
let count = 0;

for (const [path, ops] of Object.entries(spec.paths)) {
  for (const [method, op] of Object.entries(ops)) {
    if (!['get', 'post', 'put', 'patch', 'delete'].includes(method)) continue;
    count++;
    const isConnect = path.startsWith('/connected-accounts') || path.startsWith('/connect/') || path.startsWith('/sandbox/connected-accounts');
    const folderName = isCustomer(path) ? 'Customer API (OAuth)' : (isConnect ? 'Connect' : (op.tags?.[0] || 'Other'));
    const segments = path.replace(/^\//, '').split('/').map((seg) => {
      const m = seg.match(/^\{(.+)\}$/);
      return m ? `{{${pathVar(m[1])}}}` : seg;
    });
    const query = (op.parameters || [])
      .filter((p) => resolve(p).in === 'query')
      .map((p) => {
        const param = resolve(p);
        const value = sample(param.schema || {}, param.name);
        return { key: param.name, value: value === undefined ? '' : String(value), description: param.description || '', disabled: true };
      });
    const headers = [{ key: 'Accept', value: 'application/json' }];
    // Operations marked x-kcabor-connect accept Kcabor-Account. The header is disabled: enable it to act for a connected account (platforms only).
    if (op['x-kcabor-connect']) {
      headers.push({ key: 'Kcabor-Account', value: '{{kcabor_account}}', disabled: true, description: 'Platforms only: a connected account id (acct_...) to act for. Enable it and set the kcabor_account variable.' });
    }
    let body;
    const json = op.requestBody?.content?.['application/json'];
    if (json) {
      headers.push({ key: 'Content-Type', value: 'application/json' });
      body = { mode: 'raw', raw: JSON.stringify(sample(json.schema) ?? {}, null, 2), options: { raw: { language: 'json' } } };
    } else if (method === 'post') {
      headers.push({ key: 'Content-Type', value: 'application/json' });
      body = { mode: 'raw', raw: '{}', options: { raw: { language: 'json' } } };
    }
    const okResponse = Object.entries(op.responses || {}).find(([code]) => /^2/.test(code));
    const responses = [];
    if (okResponse) {
      const content = resolve(okResponse[1]).content?.['application/json'];
      if (content) {
        responses.push({
          name: `${okResponse[0]} example`,
          originalRequest: { method: method.toUpperCase(), header: headers, url: { raw: `{{baseUrl}}/${segments.join('/')}`, host: ['{{baseUrl}}'], path: segments } },
          status: 'OK',
          code: Number(okResponse[0]),
          _postman_previewlanguage: 'json',
          header: [{ key: 'Content-Type', value: 'application/json' }],
          body: JSON.stringify(sample(content.schema) ?? {}, null, 2),
        });
      }
    }
    const item = {
      name: op.summary || `${method.toUpperCase()} ${path}`,
      request: {
        method: method.toUpperCase(),
        header: headers,
        url: { raw: `{{baseUrl}}/${segments.join('/')}`, host: ['{{baseUrl}}'], path: segments, query },
        description: (op.description || '') + `\n\n\`${method.toUpperCase()} /v1${path}\``,
        ...(body ? { body } : {}),
        ...(isCustomer(path) ? { auth: { type: 'bearer', bearer: [{ key: 'token', value: '{{customer_access_token}}', type: 'string' }] } } : {}),
      },
      response: responses,
    };
    if (!folders.has(folderName)) folders.set(folderName, []);
    folders.get(folderName).push(item);
  }
}

// OAuth endpoints live on the API host root, outside /v1 and outside the Scramble spec.
const form = (pairs) => ({ mode: 'urlencoded', urlencoded: pairs.map(([key, value]) => ({ key, value, type: 'text' })) });
folders.set('OAuth 2.0 (customer)', [
  {
    name: 'Authorize (open in a browser)',
    request: {
      method: 'GET',
      header: [],
      url: {
        raw: '{{authorizeUrl}}?response_type=code&client_id={{oauth_client_id}}&redirect_uri={{oauth_redirect_uri}}&scope=profile:read addresses:read catalogue:read orders:read orders:write&state=xyz&code_challenge={{pkce_challenge}}&code_challenge_method=S256',
        host: ['{{authorizeUrl}}'],
        query: [
          ['response_type', 'code'], ['client_id', '{{oauth_client_id}}'], ['redirect_uri', '{{oauth_redirect_uri}}'],
          ['scope', 'profile:read addresses:read catalogue:read orders:read orders:write'], ['state', 'xyz'],
          ['code_challenge', '{{pkce_challenge}}'], ['code_challenge_method', 'S256'],
        ].map(([key, value]) => ({ key, value })),
      },
      description: 'The consent screen is a web page on the partner portal. The pre-request script makes a fresh PKCE verifier/challenge pair (pkce_verifier, pkce_challenge). Open the URL in a browser, approve, and copy the code from the redirect into the oauth_code variable.',
    },
    event: [{
      listen: 'prerequest',
      script: { type: 'text/javascript', exec: [
        "const bytes = CryptoJS.lib.WordArray.random(32);",
        "const b64url = (w) => CryptoJS.enc.Base64.stringify(w).replace(/\\+/g, '-').replace(/\\//g, '_').replace(/=+$/, '');",
        "const verifier = b64url(bytes);",
        "pm.collectionVariables.set('pkce_verifier', verifier);",
        "pm.collectionVariables.set('pkce_challenge', b64url(CryptoJS.SHA256(verifier)));",
      ] },
    }],
    response: [],
  },
  {
    name: 'Exchange code for tokens',
    request: {
      method: 'POST', header: [{ key: 'Accept', value: 'application/json' }],
      url: { raw: '{{oauthBaseUrl}}/oauth/token', host: ['{{oauthBaseUrl}}'], path: ['oauth', 'token'] },
      auth: { type: 'noauth' },
      body: form([['grant_type', 'authorization_code'], ['code', '{{oauth_code}}'], ['redirect_uri', '{{oauth_redirect_uri}}'], ['client_id', '{{oauth_client_id}}'], ['code_verifier', '{{pkce_verifier}}']]),
      description: 'Confidential clients also send client_secret. Saves access_token and refresh_token into collection variables.',
    },
    event: [{ listen: 'test', script: { type: 'text/javascript', exec: [
      "const r = pm.response.json();",
      "if (r.access_token) { pm.collectionVariables.set('customer_access_token', r.access_token); }",
      "if (r.refresh_token) { pm.collectionVariables.set('customer_refresh_token', r.refresh_token); }",
    ] } }],
    response: [],
  },
  {
    name: 'Refresh tokens',
    request: {
      method: 'POST', header: [{ key: 'Accept', value: 'application/json' }],
      url: { raw: '{{oauthBaseUrl}}/oauth/token', host: ['{{oauthBaseUrl}}'], path: ['oauth', 'token'] },
      auth: { type: 'noauth' },
      body: form([['grant_type', 'refresh_token'], ['refresh_token', '{{customer_refresh_token}}'], ['client_id', '{{oauth_client_id}}']]),
      description: 'Refresh tokens rotate: store the new one. Replaying a used refresh token revokes the whole grant.',
    },
    event: [{ listen: 'test', script: { type: 'text/javascript', exec: [
      "const r = pm.response.json();",
      "if (r.access_token) { pm.collectionVariables.set('customer_access_token', r.access_token); }",
      "if (r.refresh_token) { pm.collectionVariables.set('customer_refresh_token', r.refresh_token); }",
    ] } }],
    response: [],
  },
  {
    name: 'Revoke a token',
    request: {
      method: 'POST', header: [{ key: 'Accept', value: 'application/json' }],
      url: { raw: '{{oauthBaseUrl}}/oauth/revoke', host: ['{{oauthBaseUrl}}'], path: ['oauth', 'revoke'] },
      auth: { type: 'noauth' },
      body: form([['token', '{{customer_refresh_token}}'], ['client_id', '{{oauth_client_id}}']]),
    },
    response: [],
  },
  {
    name: 'Authorization server metadata',
    request: { method: 'GET', header: [], auth: { type: 'noauth' }, url: { raw: '{{oauthBaseUrl}}/.well-known/oauth-authorization-server', host: ['{{oauthBaseUrl}}'], path: ['.well-known', 'oauth-authorization-server'] } },
    response: [],
  },
  {
    name: 'Protected resource metadata',
    request: { method: 'GET', header: [], auth: { type: 'noauth' }, url: { raw: '{{oauthBaseUrl}}/.well-known/oauth-protected-resource', host: ['{{oauthBaseUrl}}'], path: ['.well-known', 'oauth-protected-resource'] } },
    response: [],
  },
]);

const preRequest = [
  "// Every POST gets an Idempotency-Key unless the request already sets one.",
  "// Required on money-moving POSTs (deliveries, cancels, errands, rides, bill purchases, order adjustments, customer orders).",
  "if (pm.request.method === 'POST' && !pm.request.headers.has('Idempotency-Key') && !pm.request.url.getPath().startsWith('/oauth')) {",
  "  const key = pm.variables.replaceIn('{{$guid}}');",
  "  pm.request.headers.add({ key: 'Idempotency-Key', value: key });",
  "  pm.collectionVariables.set('last_idempotency_key', key);",
  "}",
];

const tests = [
  "// Save ids from responses so the next request can use them.",
  "try {",
  "  const body = pm.response.json();",
  "  const d = body && body.data;",
  "  if (d && !Array.isArray(d) && typeof d.id === 'string') {",
  "    const map = { delivery_quote: 'quote_id', delivery: 'delivery_id', errand_quote: 'errand_quote_id', errand: 'errand_id', ride_quote: 'ride_quote_id', ride: 'ride_id', bill_purchase: 'purchase_id', webhook_endpoint: 'endpoint_id', event: 'event_id', connected_account: 'kcabor_account' };",
  "    if (map[d.object]) { if (map[d.object] === 'kcabor_account' && pm.environment.has('kcabor_account')) { pm.environment.set('kcabor_account', d.id); } else { pm.collectionVariables.set(map[d.object], d.id); } }",
  "  }",
  "  if (body && body.error) { console.log('Kcabor error', body.error.code, body.error.request_id); }",
  "} catch (e) {}",
];

const collection = {
  info: {
    _postman_id: randomUUID(),
    name: 'Kcabor API v1',
    description: 'Every Kcabor Developer API endpoint (api.kcabor.com/v1). Pick the "Kcabor Test" or "Kcabor Live" environment and set secret_key. Test keys (kc_test_sk_...) never reach real riders or move real money.\n\nGenerated from the OpenAPI spec by sdks/postman/scripts/generate.mjs.',
    schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
  },
  auth: { type: 'bearer', bearer: [{ key: 'token', value: '{{secret_key}}', type: 'string' }] },
  event: [
    { listen: 'prerequest', script: { type: 'text/javascript', exec: preRequest } },
    { listen: 'test', script: { type: 'text/javascript', exec: tests } },
  ],
  variable: [{ key: 'baseUrl', value: 'https://api.kcabor.com/v1', type: 'string' }, ...[
    'quote_id', 'delivery_id', 'errand_quote_id', 'errand_id', 'ride_quote_id', 'ride_id', 'purchase_id', 'service_id', 'invoice_id',
    'store_id', 'product_id', 'category_id', 'order_id', 'sync_id', 'endpoint_id', 'event_id', 'customer_store_id',
    'customer_quote_id', 'customer_order_id', 'customer_access_token', 'customer_refresh_token', 'oauth_code',
    'pkce_verifier', 'pkce_challenge', 'last_idempotency_key', 'kcabor_account',
  ].map((key) => ({ key, value: '' }))],
  // Default host so the collection works without an environment and Postman's publisher check can see api.kcabor.com; environments override it.
  item: [...folders.entries()].map(([name, item]) => ({ name, item })),
};

writeFileSync(join(root, 'kcabor-api-v1.postman_collection.json'), JSON.stringify(collection, null, 2) + '\n');

const environment = (name, prefix) => ({
  id: randomUUID(),
  name,
  values: [
    { key: 'baseUrl', value: 'https://api.kcabor.com/v1', type: 'default', enabled: true },
    { key: 'oauthBaseUrl', value: 'https://api.kcabor.com', type: 'default', enabled: true },
    { key: 'authorizeUrl', value: 'https://partners.kcabor.com/oauth/authorize', type: 'default', enabled: true },
    { key: 'secret_key', value: `${prefix}_sk_REPLACE_ME`, type: 'secret', enabled: true },
    { key: 'oauth_client_id', value: `${prefix}_cli_REPLACE_ME`, type: 'default', enabled: true },
    { key: 'oauth_redirect_uri', value: 'https://oauth.pstmn.io/v1/callback', type: 'default', enabled: true },
    { key: 'kcabor_account', value: '', type: 'default', enabled: true },
  ],
  _postman_variable_scope: 'environment',
});

writeFileSync(join(root, 'kcabor-test.postman_environment.json'), JSON.stringify(environment('Kcabor Test', 'kc_test'), null, 2) + '\n');
writeFileSync(join(root, 'kcabor-live.postman_environment.json'), JSON.stringify(environment('Kcabor Live', 'kc_live'), null, 2) + '\n');

console.log(`Wrote ${count} API requests in ${folders.size} folders (+ OAuth).`);
