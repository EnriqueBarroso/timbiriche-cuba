"use server";

import { auth } from "@clerk/nextjs/server";
import { getBusinessByOwnerId } from "@/lib/api";
import type { CartItem } from "@/contexts/CartContext";
import { resolveCartVendors, type ResolvedCartVendor } from "@/lib/cart-vendor-resolution";

const MAX_CART_ITEMS = 100;

// Se resuelve en el servidor: la API solo admite por CORS un dominio, así que
// desde el navegador fallaría en las vistas previas de Vercel.
export async function resolveCartVendorsAction(
  items: CartItem[],
): Promise<ResolvedCartVendor<CartItem>[]> {
  if (!Array.isArray(items) || items.length > MAX_CART_ITEMS) {
    throw new Error("Carrito no válido");
  }

  const { userId } = await auth();
  const [vendors, own] = await Promise.all([
    resolveCartVendors(items),
    userId ? getBusinessByOwnerId(userId).catch(() => null) : null,
  ]);

  // Puede quedar en el carrito algo añadido antes de iniciar sesión.
  return vendors.map((vendor) =>
    own && vendor.businessId === own.id
      ? { ...vendor, available: false, reasons: [...vendor.reasons, "own_business" as const] }
      : vendor,
  );
}
