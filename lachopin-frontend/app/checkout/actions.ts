"use server";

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
  return resolveCartVendors(items);
}
