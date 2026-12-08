# `@share2sells/storefront-sdk`

Official TypeScript & JavaScript SDK for the **Share2Sells Storefront & CMS Delivery API**.

- **Zero dependencies** (uses native `fetch` in Node.js 18+, Next.js, browsers, and edge runtimes)
- **Versioned imports** (`@share2sells/storefront-sdk` and `@share2sells/storefront-sdk/v1`)
- **Full TypeScript types** included

## Installation

```bash
npm install @share2sells/storefront-sdk
```

## Quick Start

```ts
import { createShare2SellsClient } from "@share2sells/storefront-sdk";
// Or import a pinned API version explicitly:
// import { createShare2SellsClient } from "@share2sells/storefront-sdk/v1";

const client = createShare2SellsClient({
  apiKey: process.env.SHARE2SELLS_API_KEY!,
  // Optional: defaults to https://getapi.share2sells.com
});

// 1. Fetch store info
const store = await client.store.getCurrent();

// 2. List products
const products = await client.products.list({ page: 1, pageSize: 12 });

// 3. Get product by slug
const item = await client.products.getBySlug("cotton-shirt");

// 4. Fetch categories & CMS banners
const categories = await client.categories.getTree();
const banners = await client.cms.getStoreBanners(store.data.id);
```

## Error Handling

```ts
import { Share2SellsApiError } from "@share2sells/storefront-sdk";

try {
  await client.products.getBySlug("missing-item");
} catch (err) {
  if (err instanceof Share2SellsApiError) {
    console.error(err.status, err.message);
    if (err.isRateLimited) {
      // Retry after a short delay
    }
  }
}
```
