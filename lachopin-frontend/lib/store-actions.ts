"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { updateBusiness, updateProduct } from "@/lib/api";
import { getManageableBusiness } from "@/lib/business-access";

/** Cambio CUP/USD del negocio. 0 desactiva los precios en CUP. */
export async function updateCupRate(slug: string, rate: number): Promise<{ error?: string }> {
  if (!Number.isFinite(rate) || rate < 0 || rate > 1_000_000) {
    return { error: "Escribe un cambio válido, por ejemplo cuántos CUP vale 1 USD hoy." };
  }

  try {
    const business = await getManageableBusiness(slug);
    if (!business) return { error: "No tienes permiso para cambiar esta tienda." };

    const { getToken } = await auth();
    await updateBusiness(business.id, { cupExchangeRate: rate }, (await getToken()) ?? undefined);
  } catch (error) {
    console.error("Error al guardar el cambio CUP:", error);
    return { error: "No se pudo guardar el cambio. Inténtalo de nuevo." };
  }

  revalidatePath("/vendedor/[slug]", "page");
  return {};
}

/** Destaca un producto dentro de su tienda. La API comprueba el dueño. */
export async function setProductPinned(productId: string, isPinned: boolean): Promise<{ error?: string }> {
  try {
    const { getToken } = await auth();
    await updateProduct(productId, { isPinned }, (await getToken()) ?? undefined);
  } catch (error) {
    console.error("Error al destacar el producto:", error);
    return { error: "No se pudo cambiar el destacado. Inténtalo de nuevo." };
  }

  revalidatePath("/vendedor/[slug]", "page");
  revalidatePath("/vendedor/[slug]/productos", "page");
  return {};
}
