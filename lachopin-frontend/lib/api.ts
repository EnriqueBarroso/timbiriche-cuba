import { withoutDemoContact } from "@/lib/demo";

// ---------------------------------------------------------------------------
// Plain TypeScript types — mirrors what the NestJS API returns
// ---------------------------------------------------------------------------

export interface ProductImage {
  id: string;
  url: string;
  productId: string;
}

export interface BusinessInProduct {
  id: string;
  storeName: string;
  slug: string | null;
  avatar: string | null;
  phoneNumber: string | null;
  isVerified: boolean;
  isRestaurant: boolean;
  rating: number;
  acceptsZelle: boolean;
  zelleEmail: string | null;
  cupExchangeRate?: number | null;
}

export interface ApiProduct {
  id: string;
  title: string;
  description: string;
  price: number;
  currency: string;
  category: string;
  type: string;
  isActive: boolean;
  isSold: boolean;
  isPromoted: boolean;
  isFlashOffer: boolean;
  /** Destacado en su propia tienda (lo decide el dueño). */
  isPinned?: boolean;
  views: number;
  businessId: string;
  createdAt: string;
  updatedAt: string;
  images: ProductImage[];
  business: BusinessInProduct;
}

export interface ProductInBusiness {
  id: string;
  title: string;
  description: string;
  price: number;
  currency: string;
  category: string;
  type: string;
  isActive: boolean;
  isSold: boolean;
  isPromoted: boolean;
  isFlashOffer: boolean;
  /** Destacado en su propia tienda (lo decide el dueño). */
  isPinned?: boolean;
  views: number;
  createdAt: string;
  images: ProductImage[];
}

// Vista pública de un negocio: la API no incluye `email` ni `ownerUserId`, y
// `zelleEmail` llega como null si el negocio no acepta Zelle.
export interface ApiBusiness {
  id: string;
  storeName: string;
  description: string | null;
  slug: string | null;
  isWholesale: boolean;
  avatar: string | null;
  coverImage: string | null;
  phoneNumber: string | null;
  address: string | null;
  openTime: string | null;
  closeTime: string | null;
  isVerified: boolean;
  isRestaurant: boolean;
  isFeatured: boolean;
  rating: number;
  acceptsZelle: boolean;
  zelleEmail: string | null;
  cupExchangeRate: number | null;
  /** Aspecto de su página: ver lib/store-theme.ts. */
  themeColor?: string | null;
  headerStyle?: string | null;
  createdAt: string;
  products: ProductInBusiness[];
  _count: {
    followers: number;
    products: number;
  };
}

// Vista completa: solo para el dueño (/businesses/me) o el admin
// (/businesses/admin y /businesses/email/:email).
export interface ApiBusinessPrivate extends ApiBusiness {
  email: string;
  ownerUserId: string;
}

export interface ApiFollowing {
  followerId: string;
  businessId: string;
  business: {
    id: string;
    storeName: string;
    slug: string | null;
    avatar: string | null;
    _count: { products: number };
  };
}

export interface ApiOrder {
  id: string;
  createdAt: string;
  updatedAt: string;
  status: string;
  buyerId: string;
  productId: string;
  businessId: string;
  product: { id: string; title: string; price: number; currency: string };
  business: { id: string; storeName: string; slug: string | null; avatar: string | null };
}

export interface ProductsPage {
  products: ApiProduct[];
  total: number;
  totalPages: number;
  currentPage: number;
}

export type ProductType = 'MARKETPLACE' | 'EATS';
export type SortOrder = 'recent' | 'price_asc' | 'price_desc';

export interface ProductFilters {
  type?: ProductType;
  isPromoted?: boolean;
  isFlashOffer?: boolean;
  category?: string;
  query?: string;
  sort?: SortOrder;
  minPrice?: number;
  maxPrice?: number;
  limit?: number;
  page?: number;
  businessId?: string;
}

export interface UpdateProductPayload {
  title?: string;
  description?: string;
  price?: number;
  currency?: string;
  category?: string;
  isSold?: boolean;
  isPromoted?: boolean;
  isActive?: boolean;
  isFlashOffer?: boolean;
  isPinned?: boolean;
  images?: string[];
}

export interface UpdateBusinessPayload {
  storeName?: string;
  description?: string;
  email?: string;
  phoneNumber?: string;
  isWholesale?: boolean;
  avatar?: string;
  coverImage?: string;
  address?: string;
  openTime?: string;
  closeTime?: string;
  acceptsZelle?: boolean;
  zelleEmail?: string;
  isVerified?: boolean;
  isRestaurant?: boolean;
  isFeatured?: boolean;
  /** 0 desactiva los precios en CUP. */
  cupExchangeRate?: number;
  themeColor?: string;
  headerStyle?: string;
}

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

function normalizeApiUrl(url: string): string {
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `https://${url}`;
}
const BASE_URL = normalizeApiUrl(process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001');

interface ApiFetchOptions extends Omit<RequestInit, 'headers'> {
  headers?: Record<string, string>;
  token?: string;
}

// Error HTTP de la API. Para distinguir casos (p. ej. 404) se compara `status`,
// nunca el texto del mensaje: ese viene del body y puede cambiar.
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    // Código propio de la API cuando lo envía (p. ej. PRODUCT_SOLD).
    readonly code?: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function apiFetch<T>(path: string, options?: ApiFetchOptions): Promise<T> {
  const { token, headers: extraHeaders, ...init } = options ?? {};
  const url = `${BASE_URL}${path}`;
  let res: Response;
  try {
    res = await fetch(url, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...extraHeaders,
      },
    });
  } catch (err) {
    console.error(`[apiFetch] fetch failed — URL: ${url}`, err);
    throw err;
  }

  if (!res.ok) {
    let message = `Error ${res.status} en ${path}`;
    let code: string | undefined;
    try {
      const body = await res.json();
      // El ValidationPipe de NestJS devuelve `message` como array de textos
      if (body?.message) message = [body.message].flat().join(', ');
      if (typeof body?.code === 'string') code = body.code;
    } catch {
      // response without JSON body — use default message
    }
    throw new ApiError(res.status, message, code);
  }

  return res.json() as Promise<T>;
}

function buildQuery(filters: Record<string, string | boolean | number | undefined>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined) params.set(key, String(value));
  }
  const q = params.toString();
  return q ? `?${q}` : '';
}

// ---------------------------------------------------------------------------
// Products
// ---------------------------------------------------------------------------

// Las lecturas públicas ocultan el contacto de las tiendas de ejemplo.
function hideDemoContact(product: ApiProduct): ApiProduct {
  return product.business
    ? { ...product, business: withoutDemoContact(product.business) }
    : product;
}

export async function getProducts(filters?: ProductFilters): Promise<ApiProduct[]> {
  const query = buildQuery({ ...filters });
  return (await apiFetch<ApiProduct[]>(`/products${query}`)).map(hideDemoContact);
}

export async function getProductsPage(
  filters: ProductFilters & { page: number; limit?: number },
): Promise<ProductsPage> {
  const query = buildQuery({ ...filters });
  const page = await apiFetch<ProductsPage>(`/products${query}`);
  return { ...page, products: page.products.map(hideDemoContact) };
}

// Como getProductsPage, pero con vendidos y desactivados. Solo admin.
export async function getAdminProductsPage(
  filters: ProductFilters & { page: number; limit?: number },
  token?: string,
): Promise<ProductsPage> {
  const query = buildQuery({ ...filters });
  return apiFetch<ProductsPage>(`/products/admin${query}`, { token });
}

export async function getPromotedProducts(): Promise<ApiProduct[]> {
  return getProducts({ isPromoted: true, type: 'MARKETPLACE' });
}

export async function getFlashOffers(): Promise<ApiProduct[]> {
  return getProducts({ isFlashOffer: true });
}

export async function getProductById(id: string): Promise<ApiProduct> {
  if (!id) throw new Error('getProductById: id es requerido.');
  return hideDemoContact(await apiFetch<ApiProduct>(`/products/${id}`));
}

// Como getProductById, pero también devuelve productos vendidos o desactivados
// (la ruta pública da 410). La API solo lo permite al dueño y al admin.
export async function getProductForManagement(id: string, token?: string): Promise<ApiProduct> {
  return apiFetch<ApiProduct>(`/products/${id}/manage`, { token });
}

export async function recordProductView(id: string): Promise<void> {
  await apiFetch<{ success: boolean }>(`/products/${id}/view`, { method: 'POST' });
}

export async function updateProduct(
  id: string,
  data: UpdateProductPayload,
  token?: string,
): Promise<ApiProduct> {
  return apiFetch<ApiProduct>(`/products/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
    token,
  });
}

export async function deleteProduct(id: string, token?: string): Promise<void> {
  await apiFetch<{ message: string }>(`/products/${id}`, { method: 'DELETE', token });
}

export async function createProduct(
  data: {
    title: string;
    description?: string;
    price: number;
    currency?: string;
    category: string;
    businessId: string;
    type?: ProductType;
    isFlashOffer?: boolean;
    images?: string[];
  },
  token?: string,
): Promise<{ message: string; product: ApiProduct }> {
  return apiFetch<{ message: string; product: ApiProduct }>('/products', {
    method: 'POST',
    body: JSON.stringify(data),
    token,
  });
}

// ---------------------------------------------------------------------------
// Businesses
// ---------------------------------------------------------------------------

export interface BusinessFilters {
  isVerified?: boolean;
  isFeatured?: boolean;
  isRestaurant?: boolean;
  category?: string;
}

export interface CreateBusinessPayload {
  email: string;
  storeName: string;
  avatar?: string;
  phoneNumber?: string;
  isRestaurant?: boolean;
  description?: string;
  isVerified?: boolean;
  isWholesale?: boolean;
}

export async function createBusiness(
  data: CreateBusinessPayload,
  token?: string,
): Promise<{ message: string; business: ApiBusiness }> {
  return apiFetch<{ message: string; business: ApiBusiness }>('/businesses', {
    method: 'POST',
    body: JSON.stringify(data),
    token,
  });
}

export async function getBusinesses(filters?: BusinessFilters): Promise<ApiBusiness[]> {
  const query = buildQuery({ ...filters });
  return (await apiFetch<ApiBusiness[]>(`/businesses${query}`)).map(withoutDemoContact);
}

export async function getBusinessById(id: string): Promise<ApiBusiness> {
  if (!id) throw new Error('getBusinessById: id es requerido.');
  return withoutDemoContact(await apiFetch<ApiBusiness>(`/businesses/${id}`));
}

export async function getBusinessBySlug(slug: string): Promise<ApiBusiness> {
  if (!slug) throw new Error('getBusinessBySlug: slug es requerido.');
  return withoutDemoContact(await apiFetch<ApiBusiness>(`/businesses/slug/${slug}`));
}

// Lookup por email de contacto del negocio (no del usuario autenticado): úsalo
// solo cuando el email en sí es el dato conocido (p. ej. herramientas de
// admin). La API exige token de administrador. Para resolver "el negocio del
// usuario actual" usa getBusinessByOwnerId o getMyBusiness.
export async function getBusinessByEmail(
  email: string,
  token?: string,
): Promise<ApiBusinessPrivate | null> {
  if (!email) return null;
  try {
    return await apiFetch<ApiBusinessPrivate>(`/businesses/email/${encodeURIComponent(email)}`, {
      token,
    });
  } catch (error: unknown) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

// Negocio completo del usuario del token (incluye email y el zelleEmail
// guardado aunque Zelle esté desactivado). null si el usuario no tiene negocio.
export async function getMyBusiness(token: string): Promise<ApiBusinessPrivate | null> {
  try {
    return await apiFetch<ApiBusinessPrivate>('/businesses/me', { token });
  } catch (error: unknown) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

// Listado completo con datos privados. La API exige token de administrador.
export async function getBusinessesAdmin(token?: string): Promise<ApiBusinessPrivate[]> {
  return apiFetch<ApiBusinessPrivate[]>('/businesses/admin', { token });
}

// Resuelve el negocio de un usuario de Clerk vía Business.ownerUserId. Devuelve
// la vista pública: sirve cuando solo hacen falta id/slug (p. ej. en Navbar).
export async function getBusinessByOwnerId(
  userId: string,
  token?: string,
): Promise<ApiBusiness | null> {
  if (!userId) return null;
  try {
    return await apiFetch<ApiBusiness>(`/businesses/owner/${encodeURIComponent(userId)}`, {
      token,
    });
  } catch (error: unknown) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export async function getBusinessProducts(businessId: string): Promise<ApiProduct[]> {
  if (!businessId) throw new Error('getBusinessProducts: businessId es requerido.');
  return (await apiFetch<ApiProduct[]>(`/businesses/${businessId}/products`)).map(hideDemoContact);
}

// Incluye vendidos y desactivados. La API solo lo permite al dueño y al admin.
export async function getBusinessProductsForManagement(
  businessId: string,
  token?: string,
): Promise<ApiProduct[]> {
  return apiFetch<ApiProduct[]>(`/businesses/${businessId}/products/manage`, { token });
}

export async function updateBusiness(
  id: string,
  data: UpdateBusinessPayload,
  token?: string,
): Promise<ApiBusiness> {
  return apiFetch<ApiBusiness>(`/businesses/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
    token,
  });
}

// Borra también sus productos. Solo admin; 409 si tiene pedidos registrados.
export async function deleteBusiness(id: string, token?: string): Promise<void> {
  await apiFetch<{ message: string }>(`/businesses/${id}`, { method: 'DELETE', token });
}

// La API toma el usuario del token, tanto aquí como en toggleFollow.
export async function getFollowing(token?: string): Promise<ApiFollowing[]> {
  return apiFetch<ApiFollowing[]>('/businesses/following', { token });
}

export async function toggleFollow(
  businessId: string,
  token?: string,
): Promise<{ isFollowing: boolean }> {
  return apiFetch<{ isFollowing: boolean }>(`/businesses/${businessId}/follow`, {
    method: 'POST',
    token,
  });
}

export async function checkIfFollowing(
  businessId: string,
  userId: string,
): Promise<{ isFollowing: boolean }> {
  return apiFetch<{ isFollowing: boolean }>(
    `/businesses/${businessId}/is-following?userId=${encodeURIComponent(userId)}`,
  );
}

// ---------------------------------------------------------------------------
// Orders
// ---------------------------------------------------------------------------

export interface CreateOrderPayload {
  buyerId: string;
  productId: string;
  businessId: string;
}

export interface CreateOrderResponse {
  message: string;
  order: ApiOrder;
}

export async function createOrder(
  payload: CreateOrderPayload,
  token?: string,
): Promise<CreateOrderResponse> {
  return apiFetch<CreateOrderResponse>('/orders', {
    method: 'POST',
    body: JSON.stringify(payload),
    token,
  });
}
