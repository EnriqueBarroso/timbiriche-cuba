// app/sitemap.ts
import type { MetadataRoute } from "next";
import { getBusinesses, getProducts } from "@/lib/api";
import { isDemoBusiness } from "@/lib/demo";

// Sin esto el sitemap se genera una sola vez, en el build, y las tiendas y
// productos nuevos no aparecerían hasta el siguiente despliegue.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://www.lachopin.com";

  const staticPages: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: new Date(), changeFrequency: "daily", priority: 1 },
    { url: `${baseUrl}/tiendas`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/eats`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/ofertas`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/mayoristas`, lastModified: new Date(), changeFrequency: "daily", priority: 0.8 },
    { url: `${baseUrl}/servicios-digitales`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/vender`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/como-funciona`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/ayuda`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.3 },
    { url: `${baseUrl}/terminos`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.2 },
    { url: `${baseUrl}/privacidad`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.2 },
  ];

  // Cada bloque falla por separado: si uno no responde, el resto se publica.
  let businessPages: MetadataRoute.Sitemap = [];
  let productPages: MetadataRoute.Sitemap = [];

  try {
    const businesses = await getBusinesses();
    businessPages = businesses
      .filter((business) => business.slug && !isDemoBusiness(business))
      .map((business) => ({
        url: `${baseUrl}/vendedor/${business.slug}`,
        changeFrequency: "weekly" as const,
        priority: 0.8,
      }));
  } catch (error) {
    console.error("Error generando sitemap de tiendas:", error);
  }

  try {
    const products = await getProducts();
    productPages = products.filter((product) => !isDemoBusiness(product.business)).map((product) => ({
      url: `${baseUrl}/product/${product.id}`,
      lastModified: new Date(product.updatedAt),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));
  } catch (error) {
    console.error("Error generando sitemap de productos:", error);
  }

  return [...staticPages, ...businessPages, ...productPages];
}
