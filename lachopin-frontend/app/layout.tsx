import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { esES } from "@clerk/localizations";

// Componentes UI
import Navbar from "@/components/Navbar";
import MainWrapper from "@/components/MainWrapper";
import Footer from "@/components/Footer";
import { Toaster } from "sonner";
import SyncUser from "@/components/SyncUser";
import BottomNav from "@/components/BottomNav";
import AdminButton from "@/components/AdminButton";
import CookieNotice from "@/components/CookieNotice";
import Analytics from "@/components/Analytics";

// Providers (Contextos)
import { CartProvider } from "@/contexts/CartContext";
import { FavoritesProvider } from "@/contexts/FavoritesContext";
import { OwnBusinessProvider } from "@/contexts/OwnBusinessContext";

// Configuración de la URL base para SEO
// Prioriza tu dominio real en producción
const baseUrl = process.env.NEXT_PUBLIC_APP_URL
  ? process.env.NEXT_PUBLIC_APP_URL
  : (process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:3000");

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff", // Puedes cambiar esto al color principal de tu marca
};

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: "LaChopin | Tiendas y Negocios de Cuba con Pedidos por WhatsApp",
    template: "%s | LaChopin",
  },
  description:
    "Encuentra tiendas, restaurantes y mayoristas en Cuba. Pide directo por WhatsApp, sin intermediarios.",
  keywords: [
    "cuba",
    "compras online",
    "ventas cuba",
    "lachopin",
    "celulares",
    "ropa",
    "tiendas cuba",
    "negocios cuba",
    "pedidos whatsapp cuba",
    "restaurantes cuba",
    "mayoristas cuba",
  ],
  authors: [{ name: "LaChopin Team" }],
  creator: "LaChopin",
  publisher: "LaChopin",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "32x32" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    title: "LaChopin 🇨🇺 - Tiendas y negocios de Cuba",
    description: "Encuentra tiendas, restaurantes y mayoristas en Cuba. Pide directo por WhatsApp, sin intermediarios.",
    url: "https://www.lachopin.com",
    siteName: "LaChopin",
    locale: "es_ES",
    type: "website",
    images: [
      {
        url: "/opengraph-image.png", // ¡Recuerda actualizar esta imagen en la carpeta public!
        width: 1200,
        height: 630,
        alt: "LaChopin - Tiendas y negocios de Cuba",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "LaChopin | Tiendas y Negocios de Cuba",
    description: "Encuentra tiendas, restaurantes y mayoristas en Cuba. Pide directo por WhatsApp, sin intermediarios.",
    images: ["/opengraph-image.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
  verification: {
    google: "Nzf6-O8WHWnyktJv2kTAffTX65ANuA0BEkChzgaWYpc", // 👇 Añade esta línea
  },
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider localization={esES}>
      <html lang="es">
        <body className={`${GeistSans.variable} ${GeistMono.variable} font-sans min-h-screen flex flex-col bg-background`}>
          {/* Sincronización de Usuario (Invisible) */}
          <SyncUser />

          {/* Estado Global (Carrito y Favoritos) */}
          <OwnBusinessProvider>
          <CartProvider>
            <FavoritesProvider>

              {/* Layout Principal */}
              <div className="flex min-h-screen flex-col pb-20 md:pb-0">

                {/* Navbar Superior */}
                <Navbar />

                {/* Botón de Admin Flotante (Solo visible para admins según lógica interna) */}
                <div className="fixed top-20 right-4 z-50 md:top-24">
                  <AdminButton />
                </div>

                {/* Contenido Principal */}
                <MainWrapper>{children}</MainWrapper>

                {/* Footer */}
                <Footer />

                {/* Navegación Móvil Inferior */}
                <BottomNav />
              </div>

            </FavoritesProvider>
          </CartProvider>
          </OwnBusinessProvider>

          {/* Utilidades Globales */}
          {/* En móvil sale por encima del menú y de la barra de compra del producto. */}
          <Toaster position="bottom-center" mobileOffset={{ bottom: 152 }} richColors closeButton />
          <CookieNotice />
          <Analytics />

        </body>
      </html>
    </ClerkProvider>
  );
}