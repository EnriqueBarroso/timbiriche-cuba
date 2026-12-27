"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Heart, Package, Plus, ShoppingCart, Store, User, type LucideIcon } from "lucide-react";
import { useFavorites } from "@/contexts/FavoritesContext";
import { useCart } from "@/contexts/CartContext";
import { useAccountKind, useOwnBusiness } from "@/contexts/OwnBusinessContext";

interface TabProps {
  href: string;
  label: string;
  ariaLabel: string;
  icon: LucideIcon;
  active: boolean;
  activeClass?: string;
  /** Rellena el icono. Solo para siluetas simples: la tienda o la caja quedan como una mancha. */
  fill?: boolean;
  badge?: string | null;
  badgeClass?: string;
}

function Tab({ href, label, ariaLabel, icon: Icon, active, activeClass = "text-blue-600", fill = false, badge, badgeClass = "bg-blue-600" }: TabProps) {
  return (
    <Link
      href={href}
      aria-label={ariaLabel}
      aria-current={active ? "page" : undefined}
      className={`inline-flex min-w-0 flex-col items-center justify-center gap-1 active:bg-gray-50 ${active ? `font-bold ${activeClass}` : "font-medium text-gray-600"}`}
    >
      <span className="relative flex h-8 items-center">
        <Icon className={`h-6 w-6 ${fill ? "fill-current" : ""}`} strokeWidth={active ? 2.4 : 1.9} />
        {badge && (
          <span className={`absolute -right-2.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full border-2 border-white px-0.5 text-[9px] font-bold leading-none text-white ${badgeClass}`}>
            {badge}
          </span>
        )}
      </span>
      <span className="whitespace-nowrap text-[11px] leading-none">{label}</span>
    </Link>
  );
}

// Va dentro de la barra, con su texto a la misma altura que los demás: si
// sobresale, la barra de compra de la página de producto lo tapa.
function AddButton({ href, label, ariaLabel }: { href: string; label: string; ariaLabel: string }) {
  return (
    <Link href={href} aria-label={ariaLabel} className="group inline-flex min-w-0 flex-col items-center justify-center gap-1 font-medium text-gray-600">
      <span className="flex h-8 w-14 items-center justify-center rounded-full bg-blue-600 text-white transition-transform group-active:scale-95">
        <Plus className="h-5 w-5" strokeWidth={2.75} />
      </span>
      <span className="whitespace-nowrap text-[11px] leading-none">{label}</span>
    </Link>
  );
}

// La barra cambia según quién mira:
// - negocio: su tienda, añadir y sus productos (sin favoritos ni carrito);
// - cliente con cuenta: favoritos y carrito, sin el botón de añadir;
// - sin cuenta: favoritos, carrito y «Vender», que lleva a pedir una tienda.
// Siempre son cinco huecos, para que el del centro quede en el centro.
export default function BottomNav() {
  const pathname = usePathname();
  const { favorites } = useFavorites();
  const { cartCount } = useCart();
  const ownBusiness = useOwnBusiness();
  const kind = useAccountKind();

  // Ocultar barra en rutas de edición o administración para ganar espacio
  if (pathname?.startsWith("/editar") || pathname?.startsWith("/admin")) {
    return null;
  }

  const bar = "fixed bottom-0 left-0 z-50 h-16 w-full border-t border-gray-200 bg-white md:hidden";
  const home = <Tab href="/" label="Inicio" ariaLabel="Ir al inicio" icon={Home} active={pathname === "/"} fill={pathname === "/"} />;

  if (kind === "business" && ownBusiness?.slug) {
    const store = `/vendedor/${ownBusiness.slug}`;
    const products = `${store}/productos`;
    const isEditing = pathname === `${store}/editar`;

    return (
      <nav aria-label="Menú de tu negocio" className={bar}>
        <div className="mx-auto grid h-full max-w-xl grid-cols-5">
          {home}
          <Tab href={store} label="Mi tienda" ariaLabel="Ver mi tienda" icon={Store} active={pathname === store} />
          {ownBusiness.isRestaurant
            ? <AddButton href={`/vender/nuevo-plato?negocio=${ownBusiness.slug}`} label="Añadir" ariaLabel="Añadir plato" />
            : <AddButton href={`${products}/nuevo`} label="Añadir" ariaLabel="Añadir producto" />}
          <Tab href={products} label="Productos" ariaLabel="Mis productos" icon={Package} active={pathname === products} />
          <Tab href="/perfil" label="Perfil" ariaLabel="Datos de mi negocio" icon={User} active={isEditing || pathname === "/perfil"} />
        </div>
      </nav>
    );
  }

  // Con sesión pero sin saber aún si tiene tienda: los huecos se reservan para
  // no enseñar un segundo el carrito a un negocio.
  if (kind === "loading") {
    return (
      <nav aria-label="Menú principal" className={bar}>
        <div className="mx-auto grid h-full max-w-xl grid-cols-5">
          {home}
          <span className="col-span-3" />
          <Tab href="/perfil" label="Perfil" ariaLabel="Mi perfil" icon={User} active={pathname === "/perfil"} fill={pathname === "/perfil"} />
        </div>
      </nav>
    );
  }

  const isCart = pathname === "/carrito" || pathname === "/checkout";
  const isGuest = kind === "guest";

  return (
    <nav aria-label="Menú principal" className={bar}>
      <div className="mx-auto grid h-full max-w-xl grid-cols-5">
        {home}
        <Tab
          href="/favoritos"
          label="Favoritos"
          ariaLabel="Ver mis favoritos"
          icon={Heart}
          active={pathname === "/favoritos"}
          activeClass="text-red-500"
          fill={pathname === "/favoritos" || favorites.length > 0}
          badge={favorites.length > 0 ? (favorites.length > 9 ? "+9" : String(favorites.length)) : null}
          badgeClass="bg-red-600"
        />
        {isGuest && <AddButton href="/vender" label="Vender" ariaLabel="Vender en LaChopin" />}
        <Tab
          href="/carrito"
          label="Carrito"
          ariaLabel={`Carrito, ${cartCount} ${cartCount === 1 ? "unidad" : "unidades"}`}
          icon={ShoppingCart}
          active={isCart}
          badge={cartCount > 0 ? (cartCount > 99 ? "99+" : String(cartCount)) : null}
        />
        {!isGuest && <Tab href="/tiendas" label="Tiendas" ariaLabel="Ver tiendas" icon={Store} active={pathname === "/tiendas"} />}
        <Tab href="/perfil" label="Perfil" ariaLabel="Mi perfil" icon={User} active={pathname === "/perfil"} fill={pathname === "/perfil"} />
      </div>
    </nav>
  );
}
