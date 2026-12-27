"use client";

import Link from "next/link";
import { Link2, Package, Plus, Settings } from "lucide-react";
import { toast } from "sonner";
import type { ApiBusiness } from "@/lib/api";
import { getSellerWhatsAppUrl } from "@/lib/contact";
import CupRateForm from "@/components/CupRateForm";

const ACTION =
  "flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm font-bold text-gray-800 transition-colors hover:bg-gray-50 active:scale-[0.98]";

// Lo que ve el dueño en su página pública, en lugar de los botones de compra.
export default function OwnerPanel({ business, wide = false }: { business: ApiBusiness; wide?: boolean }) {
  const base = `/vendedor/${business.slug}`;
  const hasWhatsApp = getSellerWhatsAppUrl(business.phoneNumber, "") !== null;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${base}`);
      toast.success("Enlace de tu tienda copiado");
    } catch {
      toast.error("No se pudo copiar el enlace");
    }
  };

  return (
    <section
      aria-label="Gestión de tu tienda"
      className="rounded-2xl border border-black/10 bg-white p-4 shadow-sm"
    >
      <div className={wide ? "lg:flex lg:items-center lg:justify-between lg:gap-8" : ""}>
      <div>
        <p className="font-black text-gray-900">Esta es tu tienda</p>
        <p className="mt-1 text-sm text-gray-600">
          Tus clientes ven aquí los botones de compra y WhatsApp.
        </p>
        {!hasWhatsApp && (
          <p role="status" className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
            Falta un WhatsApp válido y no puedes recibir pedidos. Añádelo en «Editar tienda».
          </p>
        )}
      </div>
      <div className={`mt-3 grid grid-cols-2 gap-2 ${wide ? "md:grid-cols-4 lg:mt-0 lg:flex lg:shrink-0" : ""}`}>
        <Link
          href={business.isRestaurant ? `/vender/nuevo-plato?negocio=${business.slug}` : `${base}/productos/nuevo`}
          className={`flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-center font-black text-white transition-all hover:brightness-105 active:scale-[0.98] ${
            wide ? "col-span-2 bg-[var(--store-accent)] text-sm md:col-span-1" : "col-span-2 bg-[#B84C24]"
          }`}
        >
          <Plus size={18} /> {business.isRestaurant ? "Agregar plato" : "Agregar producto"}
        </Link>
        <Link href={`${base}/productos`} className={ACTION}>
          <Package size={16} /> {business.isRestaurant ? "Mis platos" : "Mis productos"}
        </Link>
        <Link href={`${base}/editar`} className={ACTION}>
          <Settings size={16} /> Editar tienda
        </Link>
        <button type="button" onClick={copyLink} className={`${ACTION} col-span-2 ${wide ? "md:col-span-1" : ""}`}>
          <Link2 size={16} /> Copiar enlace{wide ? "" : " para compartir"}
        </button>
      </div>
      </div>
      {business.slug && <CupRateForm slug={business.slug} rate={business.cupExchangeRate} />}
    </section>
  );
}
