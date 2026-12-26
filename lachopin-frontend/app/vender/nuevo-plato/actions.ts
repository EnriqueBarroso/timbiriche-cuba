"use server";

import { ApiError, createProduct } from "@/lib/api";
import { getManageableBusiness } from "@/lib/business-access";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";

const MAX_IMAGES = 5;
const MAX_PRICE = 2_147_483_647; // Int de Postgres

interface NewDish {
  title: string;
  price: string;
  category: string;
  images: string[];
}

// Las fotos se suben desde el navegador a Cloudinary; aquí solo llegan URLs.
function isCloudinaryUrl(value: unknown): value is string {
  if (typeof value !== "string" || !URL.canParse(value)) return false;
  const { protocol, hostname } = new URL(value);
  return protocol === "https:" && hostname === "res.cloudinary.com";
}

function priceError(price: number): string | null {
  if (!Number.isFinite(price) || price < 0) return "Escribe un precio válido.";
  if (!Number.isInteger(price)) {
    const lower = Math.floor(price);
    const options = lower >= 1 ? `${lower} o ${lower + 1}` : "1";
    return `El precio no admite centavos. Pon ${options} en lugar de ${price}.`;
  }
  if (price < 1) return "El precio debe ser de 1 como mínimo.";
  if (price > MAX_PRICE) return "El precio es demasiado alto.";
  return null;
}

// Devuelve `error` con un texto para el usuario: en producción Next oculta el
// mensaje de los errores lanzados desde una Server Action.
export async function createFoodProduct(
  businessSlug: string,
  data: NewDish,
): Promise<{ error?: string }> {
  const title = typeof data?.title === "string" ? data.title.trim() : "";
  if (!title) return { error: "Escribe el nombre del plato." };

  const rawPrice = typeof data.price === "string" ? data.price.trim() : "";
  const price = rawPrice ? Number(rawPrice) : NaN;
  const invalidPrice = priceError(price);
  if (invalidPrice) return { error: invalidPrice };

  const category = typeof data.category === "string" ? data.category.trim() : "";
  if (!category) return { error: "Elige una categoría." };

  const { images } = data;
  if (!Array.isArray(images) || images.length > MAX_IMAGES || !images.every(isCloudinaryUrl)) {
    return { error: "Alguna foto no es válida. Quítala y vuelve a subirla." };
  }

  try {
    const business = businessSlug ? await getManageableBusiness(businessSlug) : null;
    if (!business) return { error: "No tienes permiso para publicar en este negocio." };

    const { getToken } = await auth();
    const token = await getToken();
    await createProduct({
      title,
      price,
      category,
      businessId: business.id,
      type: "EATS",
      images,
    }, token ?? undefined);
  } catch (error) {
    console.error("Error al crear el plato:", error);
    if (error instanceof ApiError && [401, 403].includes(error.status)) {
      return { error: "Tu sesión no permite publicar aquí. Vuelve a iniciar sesión." };
    }
    return { error: "No se pudo añadir el plato. Inténtalo de nuevo en un momento." };
  }

  revalidatePath(`/vendedor/${businessSlug}/productos`);
  return {};
}
