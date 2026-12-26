"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Heart, ShoppingCart, Plus, Store, User } from "lucide-react";
import { useFavorites } from "@/contexts/FavoritesContext";
import { useCart } from "@/contexts/CartContext";
import { useOwnBusiness } from "@/contexts/OwnBusinessContext";

export default function BottomNav() {
  const pathname = usePathname();
  const { favorites } = useFavorites();
  const { cartCount } = useCart();
  const ownBusiness = useOwnBusiness();

  // Quien ya tiene negocio va directo a publicar; el resto, a la página comercial.
  const addAction = !ownBusiness?.slug
    ? { href: "/vender", label: "Vender en LaChopin" }
    : ownBusiness.isRestaurant
      ? { href: `/vender/nuevo-plato?negocio=${ownBusiness.slug}`, label: "Añadir plato" }
      : { href: `/vendedor/${ownBusiness.slug}/productos/nuevo`, label: "Añadir producto" };

  const isActive = (path: string) => path === "/carrito"
    ? pathname === "/carrito" || pathname === "/checkout"
    : pathname === path;

  // Ocultar barra en rutas de edición o administración para ganar espacio
  if (pathname?.startsWith("/editar") || pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <div className="fixed bottom-0 left-0 z-50 w-full h-16 bg-white border-t border-gray-200 md:hidden pb-safe">
      <div className="mx-auto grid h-full max-w-xl grid-cols-6">
        
        {/* 1. INICIO */}
        <Link
          href="/"
          aria-label="Ir al inicio"
          className={`inline-flex min-w-0 flex-col items-center justify-center px-1 hover:bg-gray-50 group ${
            isActive("/") ? "text-blue-600" : "text-gray-500"
          }`}
        >
          <Home className={`w-6 h-6 mb-1 ${isActive("/") ? "fill-current" : ""}`} />
          <span className="whitespace-nowrap text-[9px] font-medium">Inicio</span>
        </Link>

        {/* 2. FAVORITOS (Con Badge) */}
        <Link
          href="/favoritos"
          aria-label="Ver mis favoritos"
          className={`inline-flex min-w-0 flex-col items-center justify-center px-1 hover:bg-gray-50 group relative ${
            isActive("/favoritos") ? "text-red-500" : "text-gray-500"
          }`}
        >
          <div className="relative">
            <Heart 
              className={`w-6 h-6 mb-1 transition-transform active:scale-90 ${
                isActive("/favoritos") || favorites.length > 0 ? "fill-current" : ""
              }`} 
            />
            
            {/* Badge Rojo */}
            {favorites.length > 0 && (
              <span className="absolute -top-1.5 -right-2 flex h-4 w-4 items-center justify-center rounded-full bg-red-600 text-[9px] font-bold text-white border-2 border-white animate-in zoom-in">
                {favorites.length > 9 ? "+9" : favorites.length}
              </span>
            )}
          </div>
          <span className="whitespace-nowrap text-[9px] font-medium">Favoritos</span>
        </Link>

        <Link
          href="/carrito"
          aria-label={`Carrito, ${cartCount} ${cartCount === 1 ? "unidad" : "unidades"}`}
          className={`relative inline-flex min-w-0 flex-col items-center justify-center px-1 hover:bg-gray-50 group ${
            isActive("/carrito") ? "text-blue-600" : "text-gray-500"
          }`}
        >
          <span className="relative">
            <ShoppingCart className="mb-1 h-6 w-6" />
            {cartCount > 0 && (
              <span className="absolute -right-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full border-2 border-white bg-blue-600 px-0.5 text-[9px] font-bold leading-none text-white">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
          </span>
          <span className="whitespace-nowrap text-[9px] font-medium">Carrito</span>
        </Link>

        {/* 3. VENDER (Botón Flotante Central) */}
        <div className="flex items-center justify-center relative">
            <Link
              href={addAction.href}
              aria-label={addAction.label}
              className="absolute -top-6 flex items-center justify-center w-14 h-14 bg-blue-600 rounded-full shadow-lg shadow-blue-600/30 text-white hover:bg-blue-700 active:scale-95 transition-all border-4 border-gray-50"
            >
              <Plus className="w-8 h-8" />
            </Link>
            {/* Texto invisible para mantener el grid alineado, o visible si prefieres */}
            <span className="text-[10px] font-medium mt-8 text-blue-600 opacity-0">Vender</span>
        </div>

        {/* 4. TIENDAS */}
        <Link
          href="/tiendas"
          aria-label="Ver tiendas"
          className={`inline-flex min-w-0 flex-col items-center justify-center px-1 hover:bg-gray-50 group ${
            isActive("/tiendas") ? "text-blue-600" : "text-gray-500"
          }`}
        >
          <Store className={`w-6 h-6 mb-1 ${isActive("/tiendas") ? "fill-current" : ""}`} />
          <span className="whitespace-nowrap text-[9px] font-medium">Tiendas</span>
        </Link>

        {/* 5. PERFIL */}
        <Link
          href="/perfil"
          aria-label="Mi perfil"
          className={`inline-flex min-w-0 flex-col items-center justify-center px-1 hover:bg-gray-50 group ${
            isActive("/perfil") ? "text-blue-600" : "text-gray-500"
          }`}
        >
          <User className={`w-6 h-6 mb-1 ${isActive("/perfil") ? "fill-current" : ""}`} />
          <span className="whitespace-nowrap text-[9px] font-medium">Perfil</span>
        </Link>

      </div>
    </div>
  );
}
