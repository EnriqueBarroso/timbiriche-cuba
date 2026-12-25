"use client";

import { ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/contexts/CartContext";
import type { CartProduct } from "@/contexts/CartContext";

interface Props {
  product: CartProduct & { images?: Array<{ url?: string | null }> };
  compact?: boolean;
  disabled?: boolean;
}

export default function AddToCartButton({ product, compact = false, disabled = false }: Props) {
  const { addItem } = useCart();

  const handleAddToCart = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();

    const businessId = product.business?.id?.trim();
    if (!businessId) {
      toast.error("Este producto no tiene un vendedor válido y no se puede añadir al carrito.");
      return;
    }

    const added = addItem({
      id: String(product.id),
      title: product.title,
      price: product.price,
      image: product.images?.[0]?.url || product.image || "/placeholder.jpg",
      currency: product.currency || "USD",
      business: { ...product.business, id: businessId },
    });

    if (added) toast.success("Añadido al carrito");
  };

  return (
    <button
      type="button"
      onClick={handleAddToCart}
      disabled={disabled}
      className={compact
        ? "flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-blue-200 bg-blue-50 text-blue-700 shadow-sm transition-colors hover:bg-blue-100 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 md:h-14 md:w-14"
        : "flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-blue-100 bg-blue-50 px-3 py-2.5 font-semibold text-blue-700 shadow-sm transition-colors hover:bg-blue-100 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"}
      title={disabled ? "Producto no disponible" : "Añadir al carrito"}
      aria-label={disabled ? "Producto no disponible" : `Añadir ${product.title} al carrito`}
    >
      <ShoppingCart className={compact ? "h-5 w-5" : "h-4 w-4"} />
      {!compact && <span>Añadir al carrito</span>}
    </button>
  );
}
