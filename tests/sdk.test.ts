import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_BASE_URL,
  SDK_VERSION,
  Share2SellsApiError,
  Share2SellsClient,
  createShare2SellsClient,
  v1,
} from "../src/index";

interface CapturedCall {
  url: string;
  method: string;
  headers: Record<string, string>;
  body?: string;
}

function createMockFetch(
  status = 200,
  payload: unknown = { succeeded: true, data: {} }
): { fetch: typeof fetch; calls: CapturedCall[] } {
  const calls: CapturedCall[] = [];
  const mockFetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input.toString();
    const headers: Record<string, string> = {};
    if (init?.headers && typeof init.headers === "object") {
      for (const [k, v] of Object.entries(
        init.headers as Record<string, string>
      )) {
        headers[k.toLowerCase()] = v;
      }
    }
    calls.push({
      url,
      method: init?.method ?? "GET",
      headers,
      body: typeof init?.body === "string" ? init.body : undefined,
    });

    const bodyText =
      typeof payload === "string" ? payload : JSON.stringify(payload);
    return new Response(bodyText, {
      status,
      headers: { "Content-Type": "application/json" },
    });
  }) as typeof fetch;

  return { fetch: mockFetch, calls };
}

test("1. Exports SDK_VERSION and v1 namespace cleanly", () => {
  assert.equal(SDK_VERSION, "1.0.0");
  assert.equal(v1.API_VERSION, "v1");
  assert.equal(DEFAULT_BASE_URL, "https://getapi.share2sells.com");
});

test("2. Throws clear error when apiKey is missing or whitespace", () => {
  assert.throws(
    () => createShare2SellsClient({ apiKey: "" }),
    /non-empty apiKey/
  );
  assert.throws(
    () => createShare2SellsClient({ apiKey: "   " }),
    /non-empty apiKey/
  );
});

test("3. Sends X-Api-Key header and normalizes baseUrl trailing slashes", async () => {
  const { fetch, calls } = createMockFetch(200, {
    succeeded: true,
    data: { id: "store-1", name: "Test Store" },
  });

  const client = new Share2SellsClient({
    apiKey: "s2s_live_abc123",
    baseUrl: "https://getapi.share2sells.com///",
    fetch,
  });

  const res = await client.store.getCurrent();
  assert.equal(res.data.name, "Test Store");
  assert.equal(calls.length, 1);
  assert.equal(
    calls[0].url,
    "https://getapi.share2sells.com/Customer/v1/Stores/current"
  );
  assert.equal(calls[0].method, "GET");
  assert.equal(calls[0].headers["x-api-key"], "s2s_live_abc123");
  assert.equal(calls[0].headers["accept"], "application/json");
});

test("4. Products module serializes query params, skips empty values, and encodes Unicode slugs", async () => {
  const { fetch, calls } = createMockFetch(200, { succeeded: true, data: [] });
  const client = createShare2SellsClient({ apiKey: "s2s_test", fetch });

  await client.products.list({
    page: 2,
    pageSize: 12,
    search: undefined,
    brandId: "",
  });
  assert.equal(
    calls[0].url,
    "https://getapi.share2sells.com/Customer/v1/Products?page=2&pageSize=12"
  );

  await client.products.getBySlug("حذاء رياضي");
  assert.equal(
    calls[1].url,
    "https://getapi.share2sells.com/Customer/v1/Products/%D8%AD%D8%B0%D8%A7%D8%A1%20%D8%B1%D9%8A%D8%A7%D8%B6%D9%8A"
  );

  await client.products.search({ minPrice: 10, maxPrice: 100, inStock: true });
  assert.equal(
    calls[2].url,
    "https://getapi.share2sells.com/Customer/v1/Products/search?minPrice=10&maxPrice=100&inStock=true"
  );

  await client.products.getRelated("prod-1");
  assert.equal(
    calls[3].url,
    "https://getapi.share2sells.com/Customer/v1/Products/prod-1/related"
  );

  await client.products.getFacets({ categorySlug: "shoes" });
  assert.equal(
    calls[4].url,
    "https://getapi.share2sells.com/Customer/v1/Products/facets?categorySlug=shoes"
  );
});

test("5. Categories, Brands, Tags, and Prices modules hit exact Storefront endpoints", async () => {
  const { fetch, calls } = createMockFetch();
  const client = createShare2SellsClient({ apiKey: "s2s_test", fetch });

  await client.categories.getTree();
  await client.categories.getBySlug("electronics");
  await client.brands.list();
  await client.tags.list();
  await client.prices.getEffective("p-1", "v-1");
  await client.prices.calculate({ productId: "p-1", quantity: 3 });

  assert.equal(calls[0].url, "https://getapi.share2sells.com/Customer/v1/Categories/tree");
  assert.equal(calls[1].url, "https://getapi.share2sells.com/Customer/v1/Categories/slug/electronics");
  assert.equal(calls[2].url, "https://getapi.share2sells.com/Customer/v1/Brands");
  assert.equal(calls[3].url, "https://getapi.share2sells.com/Customer/v1/Tags");
  assert.equal(calls[4].url, "https://getapi.share2sells.com/Customer/v1/Prices/p-1?variantId=v-1");
  assert.equal(calls[5].method, "POST");
  assert.equal(calls[5].url, "https://getapi.share2sells.com/Customer/v1/Prices/calculate");
  assert.equal(calls[5].headers["content-type"], "application/json");
  assert.deepEqual(JSON.parse(calls[5].body!), { productId: "p-1", quantity: 3 });
});

test("6. Cart, Orders, Wishlist, Addresses, and CMS modules work end-to-end", async () => {
  const { fetch, calls } = createMockFetch();
  const client = createShare2SellsClient({ apiKey: "s2s_test", fetch });

  await client.cart.get();
  await client.cart.getCount();
  await client.cart.addItem({ productId: "p-1", quantity: 2 });
  await client.cart.updateItem({ id: "item-1", quantity: 5 });
  await client.cart.removeItem("item-1");

  await client.orders.list();
  await client.orders.trackByCode("ORD-1001");
  await client.orders.create({
    customerName: "Ali",
    customerPhone: "+905551234567",
    shippingAddress: "Istanbul",
  });
  await client.orders.cancel({ orderId: "o-1", reason: "Changed mind" });

  await client.wishlist.get();
  await client.addresses.list();
  await client.cms.getPages();
  await client.cms.getMenus();
  await client.cms.getStoreBanners("01a03e44-0186-7d66-8b98-5b4a376ed3bb");

  assert.equal(calls[0].url, "https://getapi.share2sells.com/Customer/v1/Cart");
  assert.equal(calls[1].url, "https://getapi.share2sells.com/Customer/v1/Cart/Count");
  assert.equal(calls[2].method, "POST");
  assert.equal(calls[3].method, "PUT");
  assert.equal(calls[4].method, "DELETE");
  assert.equal(calls[4].url, "https://getapi.share2sells.com/Customer/v1/Cart/item-1");

  assert.equal(calls[6].url, "https://getapi.share2sells.com/Customer/v1/Orders/ORD-1001");
  assert.equal(calls[7].method, "POST");
  assert.equal(calls[8].url, "https://getapi.share2sells.com/Customer/v1/Orders/cancel");

  assert.equal(calls[9].url, "https://getapi.share2sells.com/Customer/v1/Wishlist");
  assert.equal(calls[10].url, "https://getapi.share2sells.com/Customer/v1/Addresses");
  assert.equal(calls[11].url, "https://getapi.share2sells.com/api/v1/delivery/pages");
  assert.equal(calls[12].url, "https://getapi.share2sells.com/api/v1/delivery/menus");
  assert.equal(
    calls[13].url,
    "https://getapi.share2sells.com/api/v1/delivery/stores/01a03e44-0186-7d66-8b98-5b4a376ed3bb/banners"
  );
});

test("7. Error handling produces Share2SellsApiError with status helpers (401, 403, 404, 429)", async () => {
  const cases = [
    { status: 401, check: (e: Share2SellsApiError) => e.isUnauthorized },
    { status: 403, check: (e: Share2SellsApiError) => e.isForbidden },
    { status: 404, check: (e: Share2SellsApiError) => e.isNotFound },
    { status: 429, check: (e: Share2SellsApiError) => e.isRateLimited },
  ];

  for (const tc of cases) {
    const { fetch } = createMockFetch(tc.status, {
      success: false,
      message: `Error ${tc.status}`,
    });
    const client = createShare2SellsClient({ apiKey: "s2s_test", fetch });

    await assert.rejects(
      () => client.store.getCurrent(),
      (err: unknown) => {
        if (!(err instanceof Share2SellsApiError)) return false;
        assert.equal(err.status, tc.status);
        assert.equal(err.message, `Error ${tc.status}`);
        assert.equal(tc.check(err), true);
        return true;
      }
    );
  }
});

test("8. Handles timeouts cleanly via AbortController", async () => {
  const slowFetch = ((_url: RequestInfo | URL, init?: RequestInit) =>
    new Promise((_resolve, reject) => {
      init?.signal?.addEventListener("abort", () => {
        const abortErr = new Error("Aborted");
        abortErr.name = "AbortError";
        reject(abortErr);
      });
    })) as typeof fetch;

  const client = createShare2SellsClient({
    apiKey: "s2s_test",
    timeoutMs: 25,
    fetch: slowFetch,
  });

  await assert.rejects(
    () => client.store.getCurrent(),
    (err: unknown) => {
      if (!(err instanceof Share2SellsApiError)) return false;
      assert.equal(err.status, 408);
      assert.match(err.message, /timed out/i);
      return true;
    }
  );
});
