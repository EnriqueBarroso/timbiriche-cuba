"use client";

import { useState } from "react";
import { MessageCircle, Ban, Zap, Wallet, ImageIcon, MapPin, BadgeCheck, Clock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import FavoriteButton from "@/components/FavoriteButton";
import AddToCartButton from "@/components/AddToCartButton";
import PriceFlip from "@/components/PriceFlip";
import EditOwnProductLink from "@/components/EditOwnProductLink";
import { useOwnBusiness } from "@/contexts/OwnBusinessContext";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { formatPrice, BLUR_PLACEHOLDER, optimizeImage } from "@/lib/utils";
import DemoBadge from "@/components/DemoBadge";
import { getLaChopinWhatsAppUrl, getSellerWhatsAppUrl } from "@/lib/contact";
import { isDemoBusiness } from "@/lib/demo";

interface ProductCardProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  product: any;
  compact?: boolean;
  categoryLabel?: string;
}

function timeAgo(date: string | Date): string {
  const now = new Date();
  const then = new Date(date);
  const diffMs = now.getTime() - then.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return "ahora mismo";
  if (diffMins < 60) return `hace ${diffMins} min`;
  if (diffHours < 24) return `hace ${diffHours}h`;
  if (diffDays === 1) return "ayer";
  if (diffDays < 7) return `hace ${diffDays} días`;
  if (diffDays < 30) return `hace ${Math.floor(diffDays / 7)} sem`;
  return `hace ${Math.floor(diffDays / 30)} mes`;
}

export function ProductCard({ product, compact = false, categoryLabel }: ProductCardProps) {
  const [imgError, setImgError] = useState(false);
  const ownBusiness = useOwnBusiness();

  const rawImageUrl = product.images?.[0]?.url;
  const hasValidImage =
    typeof rawImageUrl === "string" &&
    (rawImageUrl.startsWith("http") || rawImageUrl.startsWith("/")) &&
    !imgError;

  const mainImage = hasValidImage ? rawImageUrl : "/placeholder.png";
  const title = product.title || "Producto sin nombre";
  const price = product.price || 0;
  const currency = product.currency || "USD";

  const business = product.business;
  const businessName = business?.storeName || business?.name || "Vendedor";
  const businessPhone = business?.phoneNumber || "";
  const isVerified = business?.isVerified || false;
  const isRestaurant = business?.isRestaurant || false;
  const businessAddress = business?.address || "";

  const whatsappMessage = `Hola, vi tu anuncio en LaChopin: *${title}*. ¿Sigue disponible?`;
  const whatsappLink = getSellerWhatsAppUrl(businessPhone, whatsappMessage);
  const hasValidPhone = whatsappLink !== null;
  const isDemo = isDemoBusiness(business);
  const isOwn = !!ownBusiness && ownBusiness.id === (business?.id ?? product.businessId);

  const isSold = product.isSold || false;
  const isFlashOffer = product.isFlashOffer || false;
  const zelleEmail = business?.zelleEmail || "";
  const acceptsZelle = !!business?.acceptsZelle && !!zelleEmail && !zelleEmail.toLowerCase().endsWith("@demo.lachopin.com");
  const createdAt = product.createdAt;

  const favoriteData = { id: product.id, title, price, image: mainImage, currency, business };

  const handleContactClick = (e: React.MouseEvent) => {
    if (!businessPhone) {
      e.preventDefault();
      toast.error("Este vendedor no tiene WhatsApp configurado");
    }
  };

  return (
    <Card className="group relative flex flex-col overflow-hidden transition-shadow duration-200 hover:shadow-md">

      {/* ── IMAGEN ─────────────────────────────────────────── */}
      <div className={`relative aspect-[4/3] bg-muted ${isSold ? "grayscale opacity-70" : ""}`}>
        <Link href={`/product/${product.id}`} className="relative block h-full w-full">
          {hasValidImage ? (
            <Image
              src={optimizeImage(rawImageUrl, 400)}
              alt={title}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              placeholder="blur"
              blurDataURL={BLUR_PLACEHOLDER}
              quality={75}
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-muted">
              <ImageIcon className="w-10 h-10 text-muted-foreground" />
            </div>
          )}
        </Link>

        {/* Badge Flash — arriba izquierda */}
        {!isSold && isFlashOffer && (
          <div className="absolute top-2 left-2 z-20">
            <span className="flex items-center gap-1 bg-amber-500 text-white px-2 py-0.5 rounded-md text-[10px] font-black uppercase leading-none h-5">
              <Zap size={10} className="fill-white" /> Flash
            </span>
          </div>
        )}

        {/* Favoritos — arriba derecha */}
        <div className="absolute right-2 top-2 z-10">
          <FavoriteButton product={favoriteData} />
        </div>

        {/* Timestamp + Zelle — abajo izquierda */}
        {!isSold && (
          <div className="absolute bottom-2 left-2 z-20 flex items-center gap-1.5">
            {acceptsZelle && (
              <span className="flex items-center gap-1 bg-purple-600 text-white px-1.5 py-0.5 rounded-md text-[9px] font-black">
                <Wallet size={9} /> Z
              </span>
            )}
            {createdAt && (
              <span className="flex items-center gap-1 bg-black/40 text-white px-1.5 py-0.5 rounded-md text-[8px] font-medium">
                <Clock size={8} /> {timeAgo(createdAt)}
              </span>
            )}
          </div>
        )}

        {/* Cartel VENDIDO */}
        {isSold && (
          <div className="absolute inset-0 flex items-center justify-center z-20">
            <span className="bg-black/75 text-white px-5 py-1.5 rounded-full font-black text-sm -rotate-12 border-2 border-white/60 shadow-xl">
              VENDIDO
            </span>
          </div>
        )}
      </div>

      {/* ── CONTENIDO ──────────────────────────────────────── */}
      <div className="flex flex-1 flex-col p-4">

        {categoryLabel && (
          <Badge variant="outline" className="text-xs w-fit mb-2">
            {categoryLabel}
          </Badge>
        )}

        {isDemo && <DemoBadge className="mb-2" />}

        {/* Título */}
        <Link href={`/product/${product.id}`}>
          <h3 className={`text-sm md:text-base font-medium line-clamp-2 mb-1 transition-colors ${
            isSold ? "text-muted-foreground" : "text-foreground hover:text-primary"
          }`}>
            {title}
          </h3>
        </Link>

        {/* Business — oculto en modo compact */}
        {!compact && product.businessId && (
          <Link
            href={`/vendedor/${business?.slug || product.businessId}`}
            className="flex items-center gap-1 mb-2 group/business min-w-0"
          >
            <span className="text-xs text-muted-foreground truncate group-hover/business:text-foreground transition-colors">
              {businessName}
            </span>
            {isVerified && <BadgeCheck size={12} className="text-primary shrink-0" />}
            {isRestaurant && (
              <span className="text-[8px] font-bold text-orange-500 bg-orange-50 px-1 rounded-full border border-orange-100 shrink-0">
                Resto
              </span>
            )}
            {businessAddress && (
              <span className="hidden sm:flex items-center gap-0.5 text-[10px] text-muted-foreground/70 truncate shrink-0">
                <MapPin size={8} className="shrink-0" />
                {businessAddress.split(",")[0]}
              </span>
            )}
          </Link>
        )}

        {/* Precio + CTA — al fondo de la card */}
        <div className="mt-auto">
          <div className="mb-3">
            {price === 0 ? (
              <span className="text-xs font-black text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-100">
                🏷️ Varios Precios
              </span>
            ) : (
              <div className="flex items-baseline gap-1.5 flex-wrap">
                <PriceFlip
                  amount={price}
                  currency={currency}
                  cupExchangeRate={isSold ? null : business?.cupExchangeRate}
                  className={`text-lg font-bold ${isSold ? "text-muted-foreground line-through" : "text-primary"}`}
                />
                {!isSold && isFlashOffer && (
                  <span className="flex items-center text-amber-600 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md text-[10px] font-black uppercase leading-none h-5">
                    Rebajado
                  </span>
                )}
              </div>
            )}
          </div>

          {isOwn ? (
            <EditOwnProductLink slug={ownBusiness.slug} productId={product.id} />
          ) : isDemo ? (
            // Nada que comprar: el botón lleva a pedir una tienda como esta.
            <a
              href={getLaChopinWhatsAppUrl("Hola, he visto la tienda de ejemplo y quiero una para mi negocio en LaChopin.")}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-2 py-2.5 text-center text-xs font-bold text-amber-950 transition-colors hover:bg-amber-100 active:scale-[0.98]"
            >
              <MessageCircle size={14} className="shrink-0" />
              Quiero una tienda así
            </a>
          ) : (
          <div className="space-y-2">
            {isSold ? (
              <button disabled className="flex w-full items-center justify-center gap-2 rounded-xl bg-muted py-2.5 text-xs font-semibold text-muted-foreground cursor-not-allowed">
                <Ban size={14} /> No disponible
              </button>
            ) : hasValidPhone ? (
              <a
                href={whatsappLink!}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleContactClick}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-border py-2.5 text-xs font-bold text-foreground transition-colors hover:bg-accent hover:text-accent-foreground active:scale-95"
              >
                <MessageCircle size={14} className="shrink-0" />
                Contactar vendedor
              </a>
            ) : (
              <button
                type="button"
                disabled
                onClick={handleContactClick}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-muted py-2.5 text-xs font-semibold text-muted-foreground cursor-not-allowed"
              >
                Sin WhatsApp
              </button>
            )}
            <AddToCartButton product={product} disabled={isSold} />
          </div>
          )}
        </div>
      </div>
    </Card>
  );
}
