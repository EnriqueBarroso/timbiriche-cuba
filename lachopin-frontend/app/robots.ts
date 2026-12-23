// app/robots.ts
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = "https://www.lachopin.com";

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Solo páginas privadas o personales. "$" limita la regla a la ruta
        // exacta, para no bloquear tiendas cuyo slug empiece igual.
        disallow: [
          "/admin",
          "/api/",
          "/editar/",
          "/mis-publicaciones",
          "/perfil",
          "/favoritos",
          "/carrito",
          "/checkout",
          "/vender/nuevo",
          "/vendedor/dashboard$",
          "/vendedor/productos$",
          "/vendedor/*/editar",
          "/vendedor/*/productos",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}