import { HttpClient } from "./http";
import type {
  AddToCartRequest,
  ApiEnvelope,
  Brand,
  CalculatedPrice,
  CalculatePriceRequest,
  Cart,
  Category,
  CmsMenu,
  CmsPage,
  CustomerAddress,
  CreateOrderRequest,
  Order,
  PaginatedResponse,
  Product,
  ProductListParams,
  ProductSearchParams,
  Share2SellsClientConfig,
  StoreBanner,
  StoreProfile,
  Tag,
  UpdateCartItemRequest,
} from "./types";

export const API_VERSION = "v1";

export class Share2SellsClient {
  public readonly apiVersion = API_VERSION;
  private readonly http: HttpClient;

  constructor(config: Share2SellsClientConfig) {
    this.http = new HttpClient(config);
  }

  /** Store profile endpoints */
  public readonly store = {
    /** Fetch the store profile associated with your API key. */
    getCurrent: () =>
      this.http.request<ApiEnvelope<StoreProfile>>(
        "GET",
        "/v1/store"
      ),
  };

  /** Product catalog, search, and facets */
  public readonly products = {
    list: (params?: ProductListParams) =>
      this.http.request<ApiEnvelope<PaginatedResponse<Product> | Product[]>>("GET", "/v1/products", {
        query: params ? { ...params } : undefined,
      }),

    getBySlug: (slug: string, languageId?: string) =>
      this.http.request<ApiEnvelope<Product>>(
        "GET",
        `/v1/products/${encodeURIComponent(slug)}`,
        { query: languageId ? { languageId } : undefined }
      ),

    getById: (id: string, languageId?: string) =>
      this.http.request<ApiEnvelope<Product>>(
        "GET",
        `/v1/products/${encodeURIComponent(id)}`,
        { query: languageId ? { languageId } : undefined }
      ),

    getRelated: (id: string) =>
      this.http.request<ApiEnvelope<Product[]>>(
        "GET",
        `/v1/products/${encodeURIComponent(id)}/related`
      ),

    search: (params?: ProductSearchParams) =>
      this.http.request<ApiEnvelope<PaginatedResponse<Product> | Product[]>>(
        "GET",
        "/v1/products/search",
        { query: params ? { ...params } : undefined }
      ),

    getFacets: (params?: Pick<ProductSearchParams, "search" | "categoryId" | "categorySlug" | "brandId" | "brandSlug" | "tagId">) =>
      this.http.request<ApiEnvelope<unknown>>(
        "GET",
        "/v1/products/facets",
        { query: params ? { ...params } : undefined }
      ),
  };

  /** Store categories */
  public readonly categories = {
    getTree: () =>
      this.http.request<ApiEnvelope<Category[]>>(
        "GET",
        "/v1/categories"
      ),

    getById: (id: string) =>
      this.http.request<ApiEnvelope<Category>>(
        "GET",
        `/Customer/v1/Categories/${encodeURIComponent(id)}`
      ),

    getBySlug: (slug: string, languageId?: string) =>
      this.http.request<ApiEnvelope<Category>>(
        "GET",
        `/v1/categories/${encodeURIComponent(slug)}`,
        { query: languageId ? { languageId } : undefined }
      ),
  };

  /** Brands */
  public readonly brands = {
    list: () =>
      this.http.request<ApiEnvelope<Brand[]>>("GET", "/v1/brands"),

    getById: (id: string) =>
      this.http.request<ApiEnvelope<Brand>>(
        "GET",
        `/v1/brands/${encodeURIComponent(id)}`
      ),

    getBySlug: (slug: string) =>
      this.http.request<ApiEnvelope<Brand>>(
        "GET",
        `/v1/brands/slug/${encodeURIComponent(slug)}`
      ),
  };

  /** Tags */
  public readonly tags = {
    list: () =>
      this.http.request<ApiEnvelope<Tag[]>>("GET", "/v1/tags"),
  };

  /** Product pricing */
  public readonly prices = {
    getEffective: (productId: string, variantId?: string) =>
      this.http.request<ApiEnvelope<unknown>>(
        "GET",
        `/v1/prices/${encodeURIComponent(productId)}`,
        { query: variantId ? { variantId } : undefined }
      ),

    calculate: (payload: CalculatePriceRequest) =>
      this.http.request<ApiEnvelope<CalculatedPrice>>(
        "POST",
        "/v1/prices/calculate",
        { body: payload }
      ),
  };

  /** Shopping cart */
  public readonly cart = {
    get: () =>
      this.http.request<ApiEnvelope<Cart>>("GET", "/v1/cart"),

    getCount: () =>
      this.http.request<ApiEnvelope<number>>("GET", "/v1/cart/count"),

    addItem: (payload: AddToCartRequest) =>
      this.http.request<ApiEnvelope<Cart>>("POST", "/v1/cart", {
        body: payload,
      }),

    updateItem: (payload: UpdateCartItemRequest) =>
      this.http.request<ApiEnvelope<Cart>>("PUT", "/v1/cart", {
        body: payload,
      }),

    removeItem: (id: string) =>
      this.http.request<ApiEnvelope<unknown>>(
        "DELETE",
        `/v1/cart/${encodeURIComponent(id)}`
      ),
  };

  /** Orders */
  public readonly orders = {
    list: () =>
      this.http.request<ApiEnvelope<Order[]>>("GET", "/v1/orders"),

    getById: (id: string) =>
      this.http.request<ApiEnvelope<Order>>(
        "GET",
        `/v1/orders/${encodeURIComponent(id)}`
      ),

    /**
     * Track an order by its code. When `phone` is given, it is sent only in
     * the `X-Order-Phone` header (never in the URL or query string).
     */
    trackByCode: (code: string, phone?: string) => {
      const trimmedPhone = phone?.trim();
      return this.http.request<ApiEnvelope<Order>>(
        "GET",
        `/v1/orders/${encodeURIComponent(code)}`,
        trimmedPhone ? { headers: { "X-Order-Phone": trimmedPhone } } : undefined
      );
    },

    create: (payload: CreateOrderRequest) =>
      this.http.request<ApiEnvelope<Order>>("POST", "/v1/orders", {
        body: payload,
      }),

    cancel: (payload: { orderId: string; reason?: string }) =>
      this.http.request<ApiEnvelope<unknown>>(
        "POST",
        "/v1/orders/cancel",
        { body: payload }
      ),
  };

  /** Customer wishlist */
  public readonly wishlist = {
    get: () =>
      this.http.request<ApiEnvelope<Product[]>>("GET", "/v1/wishlist"),
  };

  /** Customer delivery addresses */
  public readonly addresses = {
    list: () =>
      this.http.request<ApiEnvelope<CustomerAddress[]>>(
        "GET",
        "/v1/addresses"
      ),

    create: (payload: CustomerAddress) =>
      this.http.request<ApiEnvelope<CustomerAddress>>(
        "POST",
        "/v1/addresses",
        { body: payload }
      ),

    update: (payload: CustomerAddress) =>
      this.http.request<ApiEnvelope<CustomerAddress>>(
        "PUT",
        "/v1/addresses",
        { body: payload }
      ),

    remove: (id: string) =>
      this.http.request<ApiEnvelope<unknown>>(
        "DELETE",
        `/v1/addresses/${encodeURIComponent(id)}`
      ),
  };

  /** CMS store content & banners (via unified Developer Gateway) */
  public readonly cms = {
    getPages: (languageId?: string) =>
      this.http.request<ApiEnvelope<CmsPage[]>>("GET", "/v1/pages", {
        query: languageId ? { languageId } : undefined,
      }),

    getPageBySlug: (slug: string) =>
      this.http.request<ApiEnvelope<CmsPage>>(
        "GET",
        `/v1/pages/${encodeURIComponent(slug)}`
      ),

    getMenus: () =>
      this.http.request<ApiEnvelope<CmsMenu[]>>("GET", "/v1/menus"),

    getStoreBanners: (storeId: string) =>
      this.http.request<ApiEnvelope<StoreBanner[]>>(
        "GET",
        `/v1/stores/${encodeURIComponent(storeId)}/banners`
      ),
  };
}

export function createShare2SellsClient(
  config: Share2SellsClientConfig
): Share2SellsClient {
  return new Share2SellsClient(config);
}
