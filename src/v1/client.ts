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
        "/Customer/v1/Stores/current"
      ),
  };

  /** Product catalog, search, and facets */
  public readonly products = {
    list: (params?: ProductListParams) =>
      this.http.request<ApiEnvelope<Product[]>>("GET", "/Customer/v1/Products", {
        query: params ? { ...params } : undefined,
      }),

    getBySlug: (slug: string, languageId?: string) =>
      this.http.request<ApiEnvelope<Product>>(
        "GET",
        `/Customer/v1/Products/${encodeURIComponent(slug)}`,
        { query: languageId ? { languageId } : undefined }
      ),

    getById: (id: string, languageId?: string) =>
      this.http.request<ApiEnvelope<Product>>(
        "GET",
        `/Customer/v1/Products/${encodeURIComponent(id)}`,
        { query: languageId ? { languageId } : undefined }
      ),

    getRelated: (id: string) =>
      this.http.request<ApiEnvelope<Product[]>>(
        "GET",
        `/Customer/v1/Products/${encodeURIComponent(id)}/related`
      ),

    search: (params?: ProductSearchParams) =>
      this.http.request<ApiEnvelope<Product[]>>(
        "GET",
        "/Customer/v1/Products/search",
        { query: params ? { ...params } : undefined }
      ),

    getFacets: (params?: Pick<ProductSearchParams, "search" | "categoryId" | "categorySlug" | "brandId" | "brandSlug" | "tagId">) =>
      this.http.request<ApiEnvelope<unknown>>(
        "GET",
        "/Customer/v1/Products/facets",
        { query: params ? { ...params } : undefined }
      ),
  };

  /** Store categories */
  public readonly categories = {
    getTree: () =>
      this.http.request<ApiEnvelope<Category[]>>(
        "GET",
        "/Customer/v1/Categories/tree"
      ),

    getById: (id: string) =>
      this.http.request<ApiEnvelope<Category>>(
        "GET",
        `/Customer/v1/Categories/${encodeURIComponent(id)}`
      ),

    getBySlug: (slug: string, languageId?: string) =>
      this.http.request<ApiEnvelope<Category>>(
        "GET",
        `/Customer/v1/Categories/slug/${encodeURIComponent(slug)}`,
        { query: languageId ? { languageId } : undefined }
      ),
  };

  /** Brands */
  public readonly brands = {
    list: () =>
      this.http.request<ApiEnvelope<Brand[]>>("GET", "/Customer/v1/Brands"),

    getById: (id: string) =>
      this.http.request<ApiEnvelope<Brand>>(
        "GET",
        `/Customer/v1/Brands/${encodeURIComponent(id)}`
      ),

    getBySlug: (slug: string) =>
      this.http.request<ApiEnvelope<Brand>>(
        "GET",
        `/Customer/v1/Brands/slug/${encodeURIComponent(slug)}`
      ),
  };

  /** Tags */
  public readonly tags = {
    list: () =>
      this.http.request<ApiEnvelope<Tag[]>>("GET", "/Customer/v1/Tags"),
  };

  /** Product pricing */
  public readonly prices = {
    getEffective: (productId: string, variantId?: string) =>
      this.http.request<ApiEnvelope<unknown>>(
        "GET",
        `/Customer/v1/Prices/${encodeURIComponent(productId)}`,
        { query: variantId ? { variantId } : undefined }
      ),

    calculate: (payload: CalculatePriceRequest) =>
      this.http.request<ApiEnvelope<CalculatedPrice>>(
        "POST",
        "/Customer/v1/Prices/calculate",
        { body: payload }
      ),
  };

  /** Shopping cart */
  public readonly cart = {
    get: () =>
      this.http.request<ApiEnvelope<Cart>>("GET", "/Customer/v1/Cart"),

    getCount: () =>
      this.http.request<ApiEnvelope<number>>("GET", "/Customer/v1/Cart/Count"),

    addItem: (payload: AddToCartRequest) =>
      this.http.request<ApiEnvelope<Cart>>("POST", "/Customer/v1/Cart", {
        body: payload,
      }),

    updateItem: (payload: UpdateCartItemRequest) =>
      this.http.request<ApiEnvelope<Cart>>("PUT", "/Customer/v1/Cart", {
        body: payload,
      }),

    removeItem: (id: string) =>
      this.http.request<ApiEnvelope<unknown>>(
        "DELETE",
        `/Customer/v1/Cart/${encodeURIComponent(id)}`
      ),
  };

  /** Orders */
  public readonly orders = {
    list: () =>
      this.http.request<ApiEnvelope<Order[]>>("GET", "/Customer/v1/Orders"),

    getById: (id: string) =>
      this.http.request<ApiEnvelope<Order>>(
        "GET",
        `/Customer/v1/Orders/${encodeURIComponent(id)}`
      ),

    trackByCode: (code: string) =>
      this.http.request<ApiEnvelope<Order>>(
        "GET",
        `/Customer/v1/Orders/${encodeURIComponent(code)}`
      ),

    create: (payload: CreateOrderRequest) =>
      this.http.request<ApiEnvelope<Order>>("POST", "/Customer/v1/Orders", {
        body: payload,
      }),

    cancel: (payload: { orderId: string; reason?: string }) =>
      this.http.request<ApiEnvelope<unknown>>(
        "POST",
        "/Customer/v1/Orders/cancel",
        { body: payload }
      ),
  };

  /** Customer wishlist */
  public readonly wishlist = {
    get: () =>
      this.http.request<ApiEnvelope<Product[]>>("GET", "/Customer/v1/Wishlist"),
  };

  /** Customer delivery addresses */
  public readonly addresses = {
    list: () =>
      this.http.request<ApiEnvelope<CustomerAddress[]>>(
        "GET",
        "/Customer/v1/Addresses"
      ),

    create: (payload: CustomerAddress) =>
      this.http.request<ApiEnvelope<CustomerAddress>>(
        "POST",
        "/Customer/v1/Addresses",
        { body: payload }
      ),

    update: (payload: CustomerAddress) =>
      this.http.request<ApiEnvelope<CustomerAddress>>(
        "PUT",
        "/Customer/v1/Addresses",
        { body: payload }
      ),

    remove: (id: string) =>
      this.http.request<ApiEnvelope<unknown>>(
        "DELETE",
        `/Customer/v1/Addresses/${encodeURIComponent(id)}`
      ),
  };

  /** CMS store content & banners (via unified Developer Gateway) */
  public readonly cms = {
    getPages: (languageId?: string) =>
      this.http.request<ApiEnvelope<CmsPage[]>>("GET", "/api/v1/delivery/pages", {
        query: languageId ? { languageId } : undefined,
      }),

    getPageBySlug: (slug: string) =>
      this.http.request<ApiEnvelope<CmsPage>>(
        "GET",
        `/api/v1/delivery/pages/by-slug/${encodeURIComponent(slug)}`
      ),

    getMenus: () =>
      this.http.request<ApiEnvelope<CmsMenu[]>>("GET", "/api/v1/delivery/menus"),

    getStoreBanners: (storeId: string) =>
      this.http.request<ApiEnvelope<StoreBanner[]>>(
        "GET",
        `/api/v1/delivery/stores/${encodeURIComponent(storeId)}/banners`
      ),
  };
}

export function createShare2SellsClient(
  config: Share2SellsClientConfig
): Share2SellsClient {
  return new Share2SellsClient(config);
}
