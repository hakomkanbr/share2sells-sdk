# `@share2sells/storefront-sdk`

Official TypeScript & JavaScript SDK for the **Share2Sells Storefront & CMS Delivery API**.

Build custom storefronts, restaurant menus, mobile apps, and headless e-commerce experiences powered by Share2Sells using a clean, typed, zero-dependency client.

## Features

- **Zero runtime dependencies** — uses native `fetch` (Node.js 18+, Next.js, Edge runtimes, and browsers).
- **Full TypeScript support** — complete request/response interfaces and ESM + CJS builds.
- **Versioned API imports** — import from `@share2sells/storefront-sdk` or pin to `@share2sells/storefront-sdk/v1`.
- **Complete Storefront & CMS coverage** — Store profile, products, search/facets, categories, brands, tags, pricing, cart, orders, wishlist, addresses, pages, menus, and banners.
- **Typed Error Handling** — `Share2SellsApiError` with status helpers (`isUnauthorized`, `isForbidden`, `isNotFound`, `isRateLimited`).

---

## Installation

```bash
npm install @share2sells/storefront-sdk
```

```bash
pnpm add @share2sells/storefront-sdk
```

```bash
yarn add @share2sells/storefront-sdk
```

---

## Configuration

Generate a Storefront API Key from your Share2Sells merchant dashboard, then initialize the client:

```ts
import { createShare2SellsClient } from "@share2sells/storefront-sdk";

// Or pin explicitly to v1:
// import { createShare2SellsClient } from "@share2sells/storefront-sdk/v1";

export const share2sells = createShare2SellsClient({
  apiKey: process.env.SHARE2SELLS_API_KEY!,
  // Optional overrides:
  baseUrl: "https://getapi.share2sells.com", // default gateway URL
  timeoutMs: 15000, // default request timeout (15s)
});
```

> **Security Tip:** Keep your `SHARE2SELLS_API_KEY` on the server side (e.g. Next.js Route Handlers, Server Components, or backend BFF) using `.env.local`.

---

## Quick Start Examples

### 1. Fetch Store Profile & Banners

```ts
const storeRes = await share2sells.store.getCurrent();
const store = storeRes.data;

console.log(store.name, store.currencyCode, store.whatsAppOrderNumber);

// Load homepage banners for this store
const bannersRes = await share2sells.cms.getStoreBanners(store.id);
const banners = bannersRes.data;
```

### 2. Browse Categories & Products

```ts
// Category tree
const categoriesRes = await share2sells.categories.getTree();

// Paginated products
const productsRes = await share2sells.products.list({
  page: 1,
  pageSize: 12,
});

// Search with filters
const searchRes = await share2sells.products.search({
  search: "shawarma",
  inStock: true,
  minPrice: 50,
  maxPrice: 300,
});

// Single product by slug or ID
const productRes = await share2sells.products.getBySlug("chicken-shawarma");
```

### 3. Calculate Price & Create Order

```ts
// Calculate effective price for a product/variant
const priceRes = await share2sells.prices.calculate({
  productId: "prod-123",
  variantId: "var-large",
  quantity: 2,
});

// Create a new order
const orderRes = await share2sells.orders.create({
  customerName: "Ahmad",
  customerPhone: "+905551234567",
  shippingAddress: "Main Street, Building 4",
  notes: "Extra garlic sauce",
  items: [
    {
      productId: "prod-123",
      variantId: "var-large",
      quantity: 2,
    },
  ],
});

console.log("Order tracking code:", orderRes.data.trackingCode);
```

### 4. Next.js App Router Example

```ts
// app/api/products/route.ts
import { NextResponse } from "next/server";
import { createShare2SellsClient } from "@share2sells/storefront-sdk";

const client = createShare2SellsClient({
  apiKey: process.env.SHARE2SELLS_API_KEY!,
});

export async function GET() {
  const res = await client.products.list({ page: 1, pageSize: 24 });
  return NextResponse.json(res.data);
}
```

---

## API Reference

| Module | Methods | Description |
| :--- | :--- | :--- |
| `client.store` | `getCurrent()` | Fetch store profile, logo, cover, currency, and WhatsApp settings |
| `client.products` | `list(params?)`, `getBySlug(slug, languageId?)`, `getById(id, languageId?)`, `getRelated(id)`, `search(params?)`, `getFacets(params?)` | Catalog listing, filtering, facets, and product details |
| `client.categories` | `getTree()`, `getById(id)`, `getBySlug(slug, languageId?)` | Hierarchical category tree and single category lookup |
| `client.brands` | `list()`, `getById(id)`, `getBySlug(slug)` | Store brands |
| `client.tags` | `list()` | Product tags |
| `client.prices` | `getEffective(productId, variantId?)`, `calculate(payload)` | Dynamic pricing calculation |
| `client.cart` | `get()`, `getCount()`, `addItem(payload)`, `updateItem(payload)`, `removeItem(id)` | Server-side shopping cart operations |
| `client.orders` | `list()`, `getById(id)`, `trackByCode(code)`, `create(payload)`, `cancel(payload)` | Order creation, tracking, and cancellation |
| `client.wishlist` | `get()` | Customer wishlist items |
| `client.addresses` | `list()`, `create(payload)`, `update(payload)`, `remove(id)` | Customer delivery addresses |
| `client.cms` | `getPages(languageId?)`, `getPageBySlug(slug)`, `getMenus()`, `getStoreBanners(storeId)` | CMS pages, navigation menus, and store banners |

---

## Error Handling

All failed API requests throw a `Share2SellsApiError`:

```ts
import { Share2SellsApiError } from "@share2sells/storefront-sdk";

try {
  await share2sells.products.getBySlug("non-existent");
} catch (error) {
  if (error instanceof Share2SellsApiError) {
    console.error({
      status: error.status,
      message: error.message,
      errors: error.errors,
    });

    if (error.isUnauthorized) {
      // Check SHARE2SELLS_API_KEY
    } else if (error.isNotFound) {
      // Handle 404 item not found
    } else if (error.isRateLimited) {
      // Retry with exponential backoff
    }
  }
}
```

---

## Links

- **Developer Portal & Docs:** [https://developer.share2sells.com](https://developer.share2sells.com)
- **GitHub Repository:** [https://github.com/hakomkanbr/share2sells-sdk](https://github.com/hakomkanbr/share2sells-sdk)
- **License:** MIT
