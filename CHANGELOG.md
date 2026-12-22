# Changelog

## 1.0.4
- `orders.trackByCode(code, phone?)`: optional phone, sent only in the `X-Order-Phone` header (never in the URL). Guest orders now need the phone to be tracked.

## 1.0.3
- Updated `StoreProfile`, `Product`, `Category`, and `PaginatedResponse<T>` types to match live API responses (`settings` nested object, `primaryMediaUrl`, `hasOptions`, `variantCount`, `currencyCode`, and `{ count, data }` pagination).

## 1.0.2
- Updated all client endpoints to the unified clean `/v1/*` Developer Gateway REST paths (`/v1/store`, `/v1/products`, `/v1/categories`, `/v1/orders`, `/v1/pages`, `/v1/menus`, `/v1/stores/{storeId}/banners`).

## 1.0.1
- Expanded `README.md` with full API reference table, Next.js App Router example, configuration options, and error-handling guide.
- Added comprehensive npm `keywords`, `repository`, `bugs`, and `publishConfig.access = "public"` metadata.

## 1.0.0
- Initial release of `@share2sells/storefront-sdk`.
- Added `createShare2SellsClient` and versioned `@share2sells/storefront-sdk/v1` entrypoint.
- Covered Store, Products, Categories, Brands, Tags, Prices, Cart, Orders, Wishlist, Addresses, and CMS Delivery endpoints.
