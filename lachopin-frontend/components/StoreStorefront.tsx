"use client";

import { useDeferredValue, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import Link from "next/link";
import { BadgeCheck, Clock, ImageIcon, MapPin, MessageCircle, Search, Star, Wallet, X } from "lucide-react";
import type { ApiBusiness, ProductInBusiness } from "@/lib/api";
import { formatPrice, optimizeImage } from "@/lib/utils";
import { getCategoryLabel } from "@/lib/categories";
import { getLaChopinWhatsAppUrl, getSellerWhatsAppUrl } from "@/lib/contact";
import { isDemoBusiness } from "@/lib/demo";
import { getHeaderStyle, getStoreColor } from "@/lib/store-theme";
import { useOwnBusiness } from "@/contexts/OwnBusinessContext";
import AddToCartButton from "@/components/AddToCartButton";
import DemoBadge from "@/components/DemoBadge";
import EditOwnProductLink from "@/components/EditOwnProductLink";
import FavoriteButton from "@/components/FavoriteButton";
import OwnerPanel from "@/components/OwnerPanel";
import PriceFlip from "@/components/PriceFlip";

const SORTS = {
  recent: "Más recientes",
  price_asc: "Menor precio",
  price_desc: "Mayor precio",
} as const;
type Sort = keyof typeof SORTS;

const normalize = (text: string) =>
  text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

const isHttpUrl = (url?: string | null): url is string => !!url && /^https?:\/\//.test(url);

export default function StoreStorefront({ business }: { business: ApiBusiness }) {
  const isOwner = useOwnBusiness()?.id === business.id;
  const isDemo = isDemoBusiness(business);

  const [category, setCategory] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("recent");
  const deferredQuery = useDeferredValue(query);
  const [currency, setCurrency] = useState<"USD" | "CUP">("USD");
  const hasPinned = business.products.some((product) => product.isPinned);

  const categories = useMemo(() => {
    const groups = new Map<string, { count: number; image?: string }>();
    for (const product of business.products) {
      const id = product.category || "others";
      const group = groups.get(id) ?? { count: 0 };
      group.count += 1;
      group.image ??= product.images.find((image) => isHttpUrl(image.url))?.url;
      groups.set(id, group);
    }
    return [...groups]
      .map(([id, group]) => ({ id, label: getCategoryLabel(id), ...group }))
      .sort((a, b) => b.count - a.count);
  }, [business.products]);

  const visibleProducts = useMemo(() => {
    const words = normalize(deferredQuery).split(/\s+/).filter(Boolean);
    return business.products
      .filter((product) => !category || (product.category || "others") === category)
      .filter((product) => {
        const text = normalize(`${product.title} ${product.description ?? ""}`);
        return words.every((word) => text.includes(word));
      })
      .sort((a, b) => {
        if (sort === "price_asc") return a.price - b.price;
        if (sort === "price_desc") return b.price - a.price;
        // Los que destaca el dueño van delante.
        return Number(!!b.isPinned) - Number(!!a.isPinned) || b.createdAt.localeCompare(a.createdAt);
      });
  }, [business.products, category, deferredQuery, sort]);

  const clearFilters = () => {
    setCategory(null);
    setQuery("");
  };

  return (
    <div
      className="min-h-screen bg-white pb-12"
      style={{ "--store-accent": getStoreColor(business.themeColor) } as CSSProperties}
    >
      <StoreSign business={business} isDemo={isDemo} isOwner={isOwner} />

      {isOwner && (
        <div className="mx-auto max-w-[1600px] px-4 py-6 md:px-8">
          <OwnerPanel business={business} wide />
        </div>
      )}

      {business.products.length === 0 ? (
        <p className="mx-auto max-w-[1600px] px-4 py-20 text-center text-gray-600 md:px-8">
          {isOwner
            ? "Tu tienda aún no tiene productos. Añade el primero con el botón de arriba."
            : "Esta tienda aún no ha publicado productos."}
        </p>
      ) : (
        <>
          {/* BARRA DE COMPRA. En pantallas estrechas va en dos filas y, al bajar,
              la búsqueda se esconde bajo el Navbar y quedan fijas las categorías. */}
          <div
            className={`sticky z-30 border-b border-gray-200 bg-white lg:top-[72px] ${
              categories.length > 1 ? "top-3 md:top-4" : "top-[68px] md:top-[72px]"
            }`}
          >
            <div className="mx-auto flex max-w-[1600px] flex-col gap-3 px-4 py-3 md:px-8 lg:flex-row lg:items-center lg:justify-between">
              {categories.length > 1 && (
                <nav
                  aria-label="Categorías de la tienda"
                  className="order-2 -mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] md:-mx-8 md:px-8 lg:order-1 lg:mx-0 lg:px-0 [&::-webkit-scrollbar]:hidden"
                >
                  <CategoryTab
                    label="Todo"
                    count={business.products.length}
                    active={category === null}
                    onClick={() => setCategory(null)}
                  />
                  {categories.map(({ id, label, count, image }) => (
                    <CategoryTab
                      key={id}
                      label={label}
                      count={count}
                      image={image}
                      active={category === id}
                      onClick={() => setCategory(id)}
                    />
                  ))}
                </nav>
              )}

              <div className="order-1 flex min-w-0 flex-1 gap-2 lg:order-2 lg:max-w-xl">
                <label className="relative min-w-0 flex-1">
                  <span className="sr-only">Buscar en esta tienda</span>
                  <Search
                    size={18}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                  />
                  <input
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Buscar productos"
                    className="h-11 w-full rounded-lg border border-gray-300 bg-white pl-10 pr-3 text-base text-gray-900 placeholder:text-gray-500 focus:border-[var(--store-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--store-accent)]/25 md:text-sm"
                  />
                </label>
                <label className="w-36 shrink-0 sm:w-56">
                  <span className="sr-only">Ordenar productos</span>
                  <select
                    value={sort}
                    onChange={(event) => setSort(event.target.value as Sort)}
                    className="h-11 w-full rounded-lg border border-gray-300 bg-white px-2 text-sm text-gray-900 focus:border-[var(--store-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--store-accent)]/25"
                  >
                    {Object.entries(SORTS).map(([value, label]) => (
                      <option key={value} value={value}>
                        {value === "recent" && hasPinned ? "Destacados primero" : label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>
          </div>

          <section aria-label="Productos" className="mx-auto max-w-[1600px] px-4 pt-6 md:px-8 md:pt-8">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
              <div className="flex items-baseline gap-3">
                <h2 className="text-xl font-black tracking-tight text-gray-900 md:text-2xl">
                  {category ? getCategoryLabel(category) : "Todos los productos"}
                </h2>
                <p className="shrink-0 text-sm text-gray-600" role="status">
                  {visibleProducts.length} {visibleProducts.length === 1 ? "producto" : "productos"}
                </p>
              </div>
              {!!business.cupExchangeRate && (
                <CurrencySwitch rate={business.cupExchangeRate} value={currency} onChange={setCurrency} />
              )}
            </div>

            {visibleProducts.length > 0 ? (
              <ul className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 md:gap-x-5 lg:grid-cols-4 xl:grid-cols-5">
                {visibleProducts.map((product, index) => (
                  <li key={product.id} className="flex">
                    <StoreProduct product={product} business={business} isOwner={isOwner} eager={index < 5} currency={currency} />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="py-16 text-center">
                <p className="font-bold text-gray-900">
                  {query.trim() ? `No hay productos que coincidan con «${query.trim()}».` : "No hay productos aquí."}
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-gray-300 px-4 text-sm font-bold text-gray-900 hover:bg-gray-50"
                >
                  <X size={16} /> Ver todos los productos
                </button>
              </div>
            )}
          </section>
        </>
      )}

      <StoreInfo business={business} />
    </div>
  );
}

// El rótulo: el nombre pintado en grande sobre el color de la tienda, como en
// la fachada de un comercio, con su foto al lado.
function StoreSign({
  business,
  isDemo,
  isOwner,
}: {
  business: ApiBusiness;
  isDemo: boolean;
  isOwner: boolean;
}) {
  const style = getHeaderStyle(business.headerStyle);
  const cover =
    style === "color" ? undefined : [business.coverImage, business.products[0]?.images[0]?.url].find(isHttpUrl);
  const isPhoto = style === "photo" && !!cover;
  const contactUrl = isDemo
    ? getLaChopinWhatsAppUrl("Hola, he visto la tienda de ejemplo y quiero una para mi negocio en LaChopin.")
    : getSellerWhatsAppUrl(
        business.phoneNumber,
        `¡Hola! Vi "${business.storeName}" en LaChopin y quisiera más información.`,
      );

  return (
    <header className={`relative grid bg-[var(--store-accent)] text-white ${
        cover && !isPhoto ? "md:grid-cols-[3fr_2fr]" : ""
      }`}
    >
      {cover && (
        <div className={isPhoto ? "absolute inset-0" : "relative h-32 sm:h-56 md:order-2 md:h-auto"}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={optimizeImage(cover, 1200)}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
          {isPhoto && <div className="absolute inset-0 bg-black/60" />}
        </div>
      )}

      <div
        className={`relative flex flex-col justify-center gap-4 px-4 py-5 md:gap-5 ${
          isPhoto ? "min-h-[300px] md:min-h-[420px]" : "md:min-h-[340px]"
        } md:px-8 md:py-10 2xl:pl-[max(2rem,calc((100vw-1600px)/2+2rem))]`}
      >
        <div className="flex items-center gap-3">
          {isHttpUrl(business.avatar) && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={optimizeImage(business.avatar, 160)}
              alt=""
              className="h-12 w-12 rounded-lg bg-white object-cover md:h-16 md:w-16"
            />
          )}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold">
            <span>{business.isWholesale ? "Venta mayorista" : "Tienda"}</span>
            {isDemo ? (
              <DemoBadge />
            ) : business.isVerified ? (
              <span className="inline-flex items-center gap-1">
                <BadgeCheck size={16} /> Verificada
              </span>
            ) : null}
          </div>
        </div>

        <div>
          <h1 className="max-w-[16ch] text-balance break-words text-[clamp(2.25rem,5vw,4.75rem)] font-black leading-[0.95] tracking-[-0.035em]">
            {business.storeName}
          </h1>
          {business.description && (
            <p className="mt-3 max-w-[60ch] text-sm leading-relaxed text-white/90 md:mt-4 md:text-base">{business.description}</p>
          )}
        </div>

        {isDemo && (
          <p className="max-w-[60ch] text-sm font-semibold">
            Tienda de ejemplo: así se vería tu negocio. Sus productos no están a la venta.
          </p>
        )}

        {!isOwner && contactUrl && (
          <a
            href={contactUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-white px-6 font-bold text-gray-900 transition-colors hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:w-fit"
          >
            <MessageCircle size={20} className="text-[#128C4B]" />
            {isDemo ? "Quiero una tienda así" : "Escribir por WhatsApp"}
          </a>
        )}
      </div>
    </header>
  );
}

function CurrencySwitch({
  rate,
  value,
  onChange,
}: {
  rate: number;
  value: "USD" | "CUP";
  onChange: (currency: "USD" | "CUP") => void;
}) {
  return (
    <div className="flex items-center gap-3">
      <p className="text-sm text-gray-600">1 USD = {formatPrice(rate, "CUP")}</p>
      <div role="group" aria-label="Moneda de los precios" className="relative grid grid-cols-2 rounded-lg bg-gray-100 p-1">
        <span
          aria-hidden="true"
          className={`absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-md bg-[var(--store-accent)] transition-transform duration-300 ease-out motion-reduce:transition-none ${
            value === "CUP" ? "translate-x-full" : ""
          }`}
        />
        {(["USD", "CUP"] as const).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={value === option}
            onClick={() => onChange(option)}
            className={`relative min-h-9 px-4 text-sm font-bold transition-colors duration-300 ${
              value === option ? "text-white" : "text-gray-700 hover:text-gray-900"
            }`}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}

function CategoryTab({
  label,
  count,
  image,
  active,
  onClick,
}: {
  label: string;
  count: number;
  image?: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex h-11 shrink-0 items-center gap-2 rounded-lg border text-sm font-bold transition-colors ${
        image ? "pl-1.5 pr-3" : "px-4"
      } ${
        active
          ? "border-[var(--store-accent)] bg-[var(--store-accent)] text-white"
          : "border-gray-300 bg-white text-gray-900 hover:border-gray-900"
      }`}
    >
      {image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={optimizeImage(image, 80)} alt="" loading="lazy" className="h-8 w-8 rounded-md object-cover" />
      )}
      {label}
      <span className={active ? "font-medium text-white/85" : "font-medium text-gray-600"}>{count}</span>
    </button>
  );
}

function StoreProduct({
  product,
  business,
  isOwner,
  eager,
  currency,
}: {
  product: ProductInBusiness;
  business: ApiBusiness;
  isOwner: boolean;
  eager: boolean;
  currency: "USD" | "CUP";
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const image = product.images.find((item) => isHttpUrl(item.url))?.url;
  const href = `/product/${product.id}`;
  const contactUrl = getSellerWhatsAppUrl(
    business.phoneNumber,
    `Hola, vi *${product.title}* en la tienda de ${business.storeName} en LaChopin. ¿Podrías confirmarme si sigue disponible?`,
  );

  return (
    <article className="flex w-full flex-col">
      <div className="relative">
        <Link href={href} className="block overflow-hidden rounded-lg bg-gray-100" tabIndex={-1} aria-hidden="true">
          {image && !imageFailed ? (
            // <img> y no next/image: el dueño puede pegar fotos de cualquier web.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={optimizeImage(image, 600)}
              alt=""
              loading={eager ? "eager" : "lazy"}
              onError={() => setImageFailed(true)}
              className="aspect-square w-full object-cover"
            />
          ) : (
            <span className="flex aspect-square w-full items-center justify-center text-gray-400">
              <ImageIcon size={36} />
            </span>
          )}
        </Link>
        {!isOwner && (
          <div className="absolute right-2 top-2">
            <FavoriteButton
              product={{
                id: product.id,
                title: product.title,
                price: product.price,
                image: image ?? "/placeholder.png",
                currency: product.currency,
                business: {
                  name: business.storeName,
                  phone: business.phoneNumber ?? "",
                  avatar: business.avatar ?? undefined,
                },
              }}
            />
          </div>
        )}
        {(product.isPinned || product.isFlashOffer) && (
          <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-md bg-gray-900 px-2 py-1 text-xs font-bold text-white">
            {product.isPinned && <Star size={12} fill="currentColor" />}
            {product.isPinned ? "Destacado" : "Oferta"}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col pt-3">
        <PriceFlip
          amount={product.price}
          currency={product.currency}
          cupExchangeRate={business.cupExchangeRate}
          shown={currency}
          className="w-fit text-lg font-black leading-none tracking-tight text-gray-900 md:text-xl"
        />
        <h3 className="mb-3 mt-2 line-clamp-2 text-sm leading-snug text-gray-800 md:text-base">
          <Link href={href} className="hover:underline">{product.title}</Link>
        </h3>

        <div className="mt-auto flex gap-2">
          {isOwner ? (
            <EditOwnProductLink slug={business.slug} productId={product.id} />
          ) : (
            <>
              <AddToCartButton
                product={{ ...product, business: { id: business.id, storeName: business.storeName } }}
                storeStyle
              />
              {contactUrl && (
                <a
                  href={contactUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Preguntar por ${product.title} en WhatsApp`}
                  title="Preguntar por WhatsApp"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-gray-300 text-[#128C4B] transition-colors hover:border-gray-900"
                >
                  <MessageCircle size={20} />
                </a>
              )}
            </>
          )}
        </div>
      </div>
    </article>
  );
}

function StoreInfo({ business }: { business: ApiBusiness }) {
  const schedule =
    business.openTime && business.closeTime ? `De ${business.openTime} a ${business.closeTime}` : null;
  const facts = [
    schedule && { icon: Clock, title: "Horario", text: schedule },
    business.address && { icon: MapPin, title: "Dónde está", text: business.address },
    business.acceptsZelle && { icon: Wallet, title: "Pago", text: "Acepta Zelle. Acuerda el pago con la tienda." },
    {
      icon: MessageCircle,
      title: "Cómo se compra",
      text: "Añade lo que quieras al carrito y envía el pedido por WhatsApp. El pago y la entrega se acuerdan con la tienda.",
    },
  ].filter((fact) => !!fact);

  return (
    <section
      aria-label="Información de la tienda"
      className="mx-auto mt-14 max-w-[1600px] px-4 md:px-8"
    >
      <dl className="grid gap-6 border-t border-gray-200 pt-8 sm:grid-cols-2 lg:flex lg:justify-between lg:gap-12">
        {facts.map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex max-w-md gap-3">
            <Icon size={20} className="mt-0.5 shrink-0 text-[var(--store-accent)]" />
            <div>
              <dt className="font-bold text-gray-900">{title}</dt>
              <dd className="mt-1 text-sm leading-relaxed text-gray-700">{text}</dd>
            </div>
          </div>
        ))}
      </dl>
    </section>
  );
}
