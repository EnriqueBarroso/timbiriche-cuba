import { ApiError, getBusinessById, getProductById } from "@/lib/api";
import type { ApiBusiness, ApiProduct } from "@/lib/api";
import { getWhatsAppNumberCandidate } from "@/lib/contact";
import { isDemoBusiness } from "@/lib/demo";

export interface CartItemVendorIdentity {
  id: string;
  businessId: string | null;
}

export type CartVendorUnavailableReason =
  | "business_id_missing"
  | "business_not_found"
  | "business_lookup_failed"
  | "business_id_mismatch"
  | "invalid_business_phone"
  | "demo_business"
  | "own_business"
  | "product_not_found"
  | "product_inactive"
  | "product_sold"
  | "product_lookup_failed"
  | "product_business_mismatch";

export interface ResolvedCartVendor<TItem extends CartItemVendorIdentity> {
  businessId: string | null;
  items: TItem[];
  available: boolean;
  reasons: CartVendorUnavailableReason[];
  products: Pick<ApiProduct, "id" | "title" | "price" | "currency">[];
  business: Pick<ApiBusiness, "id" | "storeName"> & {
    phoneNumber: string | null;
    whatsappNumberCandidate: string | null;
  } | null;
}

/**
 * Produces an international number candidate from a server-sourced phone.
 * Eight-digit Cuban local numbers follow the existing storefront convention
 * and receive Cuba's country calling code. This validates shape only; it
 * cannot prove that the phone number is registered with WhatsApp.
 */
function getLookupFailureReason(error: unknown): "business_not_found" | "business_lookup_failed" {
  return error instanceof ApiError && error.status === 404
    ? "business_not_found"
    : "business_lookup_failed";
}

function getProductFailureReason(error: unknown): CartVendorUnavailableReason {
  if (error instanceof ApiError) {
    if (error.status === 404) return "product_not_found";
    if (error.code === "PRODUCT_INACTIVE") return "product_inactive";
    if (error.code === "PRODUCT_SOLD") return "product_sold";
  }
  return "product_lookup_failed";
}

/** Resolves seller data from the API and verifies every cart product server-side. */
export async function resolveCartVendors<TItem extends CartItemVendorIdentity>(
  cartItems: readonly TItem[],
): Promise<ResolvedCartVendor<TItem>[]> {
  const groupedItems = new Map<string | null, TItem[]>();

  for (const item of cartItems) {
    const businessId = typeof item.businessId === "string" && item.businessId.trim()
      ? item.businessId.trim()
      : null;
    const group = groupedItems.get(businessId) ?? [];
    group.push(item);
    groupedItems.set(businessId, group);
  }

  return Promise.all([...groupedItems.entries()].map(async ([businessId, items]) => {
    if (!businessId) {
      return {
        businessId: null,
        items,
        available: false,
        reasons: ["business_id_missing"],
        products: [],
        business: null,
      };
    }

    const reasons = new Set<CartVendorUnavailableReason>();
    const [businessResult, ...productResults] = await Promise.all([
      getBusinessById(businessId).then(
        (business) => ({ success: true as const, business }),
        (error: unknown) => ({ success: false as const, error }),
      ),
      ...[...new Set(items.map((item) => item.id))].map((productId) =>
        getProductById(productId).then(
          (product) => ({ success: true as const, productId, product }),
          (error: unknown) => ({ success: false as const, productId, error }),
        ),
      ),
    ]);

    let business: ResolvedCartVendor<TItem>["business"] = null;
    let whatsappNumber: string | null = null;

    if (businessResult.success) {
      const resolvedBusiness = businessResult.business;
      if (!resolvedBusiness || resolvedBusiness.id !== businessId) {
        reasons.add("business_id_mismatch");
      } else {
        const rawPhone: unknown = resolvedBusiness.phoneNumber;
        whatsappNumber = getWhatsAppNumberCandidate(rawPhone);
        if (isDemoBusiness(resolvedBusiness)) reasons.add("demo_business");
        else if (!whatsappNumber) reasons.add("invalid_business_phone");

        business = {
          id: resolvedBusiness.id,
          storeName: resolvedBusiness.storeName,
          phoneNumber: typeof rawPhone === "string" ? rawPhone : null,
          whatsappNumberCandidate: whatsappNumber,
        };
      }
    } else {
      reasons.add(getLookupFailureReason(businessResult.error));
    }

    const productResultsById = new Map(
      productResults.map((result) => [result.productId, result]),
    );

    const products: ResolvedCartVendor<TItem>["products"] = [];
    for (const item of items) {
      const result = productResultsById.get(item.id);
      if (!result) {
        reasons.add("product_lookup_failed");
      } else if (!result.success) {
        reasons.add(getProductFailureReason(result.error));
      } else {
        const product = result.product;
        if (!product.isActive) reasons.add("product_inactive");
        if (product.isSold) reasons.add("product_sold");
        const productBusinessId: unknown = product.businessId;
        const relatedBusinessId: unknown = product.business?.id;

        if (
          product.id !== item.id ||
          productBusinessId !== businessId ||
          relatedBusinessId !== businessId
        ) {
          reasons.add("product_business_mismatch");
        } else if (product.isActive && !product.isSold) {
          products.push({
            id: product.id,
            title: product.title,
            price: product.price,
            currency: product.currency,
          });
        }
      }
    }

    return {
      businessId,
      items,
      available: reasons.size === 0,
      reasons: [...reasons],
      products,
      business,
    };
  }));
}
