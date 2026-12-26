// Tiendas de ejemplo: enseñan la plataforma, pero no venden. Se muestran con una
// etiqueta, sin contacto ni pedidos, y fuera de los buscadores.
// Para convertir una en tienda real, quita su slug de esta lista.
const DEMO_BUSINESS_SLUGS = new Set([
  "paladar-dona-milagros",
  "distribuidora-el-puerto",
  "cafeteria-el-rincon",
  "variedades-mi-hogar",
]);

export function isDemoBusiness(business?: { slug?: string | null } | null): boolean {
  return !!business?.slug && DEMO_BUSINESS_SLUGS.has(business.slug);
}

/** Quita el teléfono y el Zelle de una tienda de ejemplo; las demás no cambian. */
export function withoutDemoContact<
  T extends {
    slug: string | null;
    phoneNumber: string | null;
    acceptsZelle: boolean;
    zelleEmail: string | null;
  },
>(business: T): T {
  if (!isDemoBusiness(business)) return business;
  return { ...business, phoneNumber: null, acceptsZelle: false, zelleEmail: null };
}
