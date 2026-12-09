export type FetchLike = typeof fetch;

export interface Share2SellsClientConfig {
  /** Storefront API key (`X-Api-Key`) generated from your Share2Sells dashboard. */
  apiKey: string;
  /** Unified Storefront Gateway URL. Defaults to `https://getapi.share2sells.com`. */
  baseUrl?: string;
  /** Request timeout in milliseconds. Defaults to `15000`. */
  timeoutMs?: number;
  /** Custom `fetch` implementation (useful for testing or custom runtimes). */
  fetch?: FetchLike;
}

export interface ApiEnvelope<T> {
  succeeded?: boolean;
  success?: boolean;
  data: T;
  message?: string;
  errors?: string[];
}

export interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  hasNextPage?: boolean;
}

export interface PaginatedResponse<T> {
  count: number;
  data: T[];
}

export interface StoreProfileSettings {
  id?: string;
  storeId?: string;
  whatsAppOrdersEnabled?: boolean;
  whatsAppOrderNumber?: string;
  phone?: string;
  address?: string;
  postalCode?: string;
  currencyCode?: string;
  latitude?: number;
  longitude?: number;
}

export interface StoreProfile {
  id: string;
  name: string;
  slug: string;
  description?: string;
  logoUrl?: string;
  coverImageUrl?: string;
  whatsAppOrdersEnabled?: boolean;
  whatsAppOrderNumber?: string;
  phone?: string;
  address?: string;
  city?: string;
  country?: string;
  currencyCode?: string;
  settings?: StoreProfileSettings;
}

export interface ProductOptionValue {
  id: string;
  name: string;
  colorHex?: string;
}

export interface ProductOption {
  id: string;
  code: string;
  name: string;
  isRequired?: boolean;
  values: ProductOptionValue[];
}

export interface ProductVariant {
  id: string;
  sku: string;
  name: string;
  price?: number;
  compareAtPrice?: number;
  inStock?: boolean;
  optionValues?: Array<{ optionId: string; valueId: string }>;
}

export interface Product {
  id: string;
  code?: string;
  slug: string;
  name: string;
  sku?: string;
  shortDescription?: string;
  description?: string;
  price: number;
  compareAtPrice?: number | null;
  currency?: string;
  currencyCode?: string;
  primaryMediaUrl?: string;
  images?: string[];
  hasOptions?: boolean;
  variantCount?: number;
  activeVariantCount?: number;
  inStock?: boolean;
  availableQuantity?: number;
  categoryId?: string;
  categorySlug?: string;
  brandId?: string;
  brandSlug?: string;
  options?: ProductOption[];
  variants?: ProductVariant[];
}

export interface ProductListParams {
  search?: string;
  sortField?: string;
  sortOrder?: string;
  page?: number;
  pageSize?: number;
  brandId?: string;
  categoryId?: string;
  tagId?: string;
  languageId?: string;
}

export interface ProductSearchParams {
  search?: string;
  sort?: string;
  page?: number;
  pageSize?: number;
  categoryId?: string;
  categorySlug?: string;
  brandId?: string;
  brandSlug?: string;
  tagId?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  languageId?: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description?: string;
  image?: string;
  parentId?: string | null;
  displayOrder?: number;
  productCount?: number;
  childCount?: number;
  children?: Category[];
}

export interface Brand {
  id: string;
  slug: string;
  name: string;
  description?: string;
  logoUrl?: string;
}

export interface Tag {
  id: string;
  slug: string;
  name: string;
}

export interface CalculatePriceRequest {
  productId: string;
  variantId?: string;
  quantity: number;
  currency?: string;
}

export interface CalculatedPrice {
  unitAmount: number;
  unitCompareAt?: number;
  quantity: number;
  totalAmount: number;
  discountAmount: number;
  currency: string;
}

export interface AddToCartRequest {
  productId: string;
  variantId?: string;
  quantity: number;
}

export interface UpdateCartItemRequest {
  id: string;
  quantity: number;
}

export interface CartItem {
  id: string;
  productId: string;
  variantId?: string;
  name: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  currency?: string;
}

export interface Cart {
  id?: string;
  items: CartItem[];
  subtotal?: number;
  total?: number;
  currency?: string;
}

export interface CreateOrderRequest {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  shippingAddress: string;
  notes?: string;
  items?: Array<{
    productId: string;
    variantId?: string;
    quantity: number;
  }>;
}

export interface Order {
  id: string;
  orderNumber?: string;
  trackingCode?: string;
  status: string;
  totalAmount: number;
  currency?: string;
  createdAt?: string;
}

export interface CustomerAddress {
  id?: string;
  fullName: string;
  phone: string;
  country?: string;
  city: string;
  street: string;
  postalCode?: string;
  isDefault?: boolean;
}

export interface CmsPage {
  id: number | string;
  title: string;
  slug: string;
  content?: string;
}

export interface CmsMenu {
  id: number | string;
  name: string;
  items?: Array<{ label: string; url: string }>;
}

export interface StoreBanner {
  id: number;
  storeId: string;
  title: string;
  description?: string | null;
  imageFileId: number;
  imageUrl: string;
  targetUrl?: string | null;
  displayOrder: number;
}
