import "server-only";
import { currentUser } from "@clerk/nextjs/server";
import { getBusinessByOwnerId, getBusinessBySlug, getProductById } from "@/lib/api";
import type { ApiBusiness, ApiProduct } from "@/lib/api";
import { isAdmin } from "@/lib/utils";

// Quién puede gestionar qué: el dueño, su negocio; el admin, cualquiera.
// La API vuelve a comprobarlo; esto evita actuar sobre el negocio equivocado.

/**
 * Negocio sobre el que se va a actuar. Con `slug` es siempre el de ese panel
 * (nunca el del usuario conectado, que siendo admin puede ser otro); sin
 * `slug`, el propio. Devuelve null si no existe o no hay permiso.
 */
export async function getManageableBusiness(slug?: string): Promise<ApiBusiness | null> {
  const user = await currentUser();
  if (!user) return null;

  const own = await getBusinessByOwnerId(user.id);
  if (!slug || own?.slug === slug) return own;
  if (!isAdmin(user.emailAddresses[0]?.emailAddress)) return null;

  return getBusinessBySlug(slug).catch(() => null);
}

/** Producto que el usuario conectado puede editar o borrar, o null. */
export async function getManageableProduct(productId: string): Promise<ApiProduct | null> {
  const user = await currentUser();
  if (!user) return null;

  const product = await getProductById(productId).catch(() => null);
  if (!product) return null;
  if (isAdmin(user.emailAddresses[0]?.emailAddress)) return product;

  const own = await getBusinessByOwnerId(user.id);
  return own && own.id === product.businessId ? product : null;
}
