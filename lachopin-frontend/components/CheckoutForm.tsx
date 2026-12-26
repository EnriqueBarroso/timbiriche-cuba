"use client";

import { useEffect, useState } from "react";
import { AlertCircle, LoaderCircle, MessageCircle, RefreshCw, ShieldAlert } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { resolveCartVendorsAction } from "@/app/checkout/actions";
import type { ResolvedCartVendor } from "@/lib/cart-vendor-resolution";
import type { CartItem } from "@/contexts/CartContext";
import { getSellerWhatsAppUrl } from "@/lib/contact";
import { buildOrderMessage, getTotalsByCurrency, type OrderMessageLine } from "@/lib/order-message";
import { formatPrice } from "@/lib/utils";

type CartVendor = ResolvedCartVendor<CartItem>;

const unavailableReasonText: Record<string, string> = {
  business_id_missing: "Este producto antiguo no tiene un vendedor asignado. No se enviará hasta resolver su identidad.",
  business_not_found: "El negocio ya no está disponible en la plataforma.",
  business_lookup_failed: "No se pudo consultar el negocio. Comprueba tu conexión e inténtalo de nuevo.",
  business_id_mismatch: "La API devolvió un negocio distinto al solicitado.",
  invalid_business_phone: "El teléfono publicado no tiene un formato válido para WhatsApp. No se usará el contacto general de LaChopin.",
  own_business: "Es tu propia tienda: no puedes hacerte pedidos a ti mismo.",
  demo_business: "Es una tienda de ejemplo: enseña cómo funciona LaChopin y no acepta pedidos.",
  product_not_found: "Uno o más productos ya no están disponibles en la plataforma.",
  product_inactive: "Uno o más productos ya no están a la venta. Quítalos del carrito para continuar.",
  product_sold: "Uno o más productos ya se han vendido. Quítalos del carrito para continuar.",
  product_lookup_failed: "No se pudo verificar uno o más productos. Inténtalo de nuevo.",
  product_business_mismatch: "No se pudo confirmar que todos los productos pertenecen a este negocio.",
};

// Líneas con el precio y la moneda actuales de la API, nunca los guardados en
// el navegador. La pantalla y el mensaje de WhatsApp salen de aquí, así que
// siempre muestran lo mismo. null si falta por comprobar algún producto.
function getVerifiedLines(vendor: CartVendor): OrderMessageLine[] | null {
  const productById = new Map(vendor.products.map((product) => [product.id, product]));
  const lines: OrderMessageLine[] = [];
  for (const item of vendor.items) {
    const product = productById.get(item.id);
    if (!product) return null;
    lines.push({ title: product.title, quantity: item.quantity, price: product.price, currency: product.currency });
  }
  return lines;
}

function getVendorWhatsAppUrl(vendor: CartVendor): string | null {
  const lines = getVerifiedLines(vendor);
  if (!vendor.available || !vendor.business || !lines) return null;

  return getSellerWhatsAppUrl(vendor.business.phoneNumber, buildOrderMessage(vendor.business.storeName, lines));
}

export default function CheckoutForm() {
  const { items, isLoaded } = useCart();
  const [vendors, setVendors] = useState<CartVendor[]>([]);
  const [resolvedKey, setResolvedKey] = useState<{ items: CartItem[]; retry: number } | null>(null);
  const [retry, setRetry] = useState(0);
  const [openMessage, setOpenMessage] = useState("");
  const isResolving = items.length > 0 && (resolvedKey?.items !== items || resolvedKey.retry !== retry);

  useEffect(() => {
    if (!isLoaded || items.length === 0) return;
    let active = true;
    void resolveCartVendorsAction(items)
      .then((result) => {
        if (active) setVendors(result);
      })
      .catch(() => {
        if (!active) return;
        const unavailableGroups = new Map<string | null, CartItem[]>();
        for (const item of items) {
          const businessId = item.businessId?.trim() || null;
          const group = unavailableGroups.get(businessId) ?? [];
          group.push(item);
          unavailableGroups.set(businessId, group);
        }
        setVendors([...unavailableGroups].map(([businessId, group]) => ({
          businessId,
          items: group,
          available: false,
          reasons: [businessId ? "business_lookup_failed" : "business_id_missing"],
          products: [],
          business: null,
        })));
      })
      .finally(() => {
        if (active) setResolvedKey({ items, retry });
      });

    return () => { active = false; };
  }, [items, isLoaded, retry]);

  const openVendorOrder = (vendor: CartVendor) => {
    const url = getVendorWhatsAppUrl(vendor);
    if (!url) {
      setOpenMessage("Este pedido no está disponible para WhatsApp.");
      return;
    }

    const whatsappWindow = window.open(url, "_blank");
    if (!whatsappWindow) {
      setOpenMessage("El navegador bloqueó la apertura de WhatsApp. No se ha enviado ningún pedido; permite ventanas emergentes e inténtalo de nuevo.");
      return;
    }
    whatsappWindow.opener = null;
    setOpenMessage("Se abrió un borrador en WhatsApp. Revisa el mensaje y envíalo allí para completar el pedido.");
  };

  if (!isLoaded || isResolving) {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white p-6 text-gray-600" role="status">
        <LoaderCircle className="h-5 w-5 animate-spin" />
        <span>Comprobando vendedores y productos…</span>
      </div>
    );
  }

  if (items.length === 0) {
    return <p className="rounded-2xl bg-white p-6 text-gray-600">Tu carrito está vacío.</p>;
  }

  return (
    <section className="space-y-5" aria-labelledby="checkout-title">
      <div>
        <h2 id="checkout-title" className="text-xl font-bold text-gray-900">Pedidos por vendedor</h2>
        <p className="mt-1 text-sm text-gray-600">Cada pedido se prepara por separado. No compartimos datos personales; puedes acordar los detalles directamente con cada vendedor.</p>
      </div>

      {openMessage && (
        <p className="rounded-xl bg-blue-50 p-3 text-sm text-blue-900" role="status">{openMessage}</p>
      )}

      {vendors.map((vendor, index) => {
        const isUnassigned = !vendor.businessId;
        const productById = new Map(vendor.products.map((product) => [product.id, product]));
        const totals = getTotalsByCurrency(getVerifiedLines(vendor) ?? []);

        return (
          <article key={vendor.businessId ?? `unassigned-${index}`} className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  {vendor.business?.storeName ?? (isUnassigned ? "Productos pendientes de asignación" : "Vendedor no disponible")}
                </h3>
                <p className={`mt-1 text-sm font-medium ${vendor.available ? "text-green-700" : "text-amber-800"}`}>
                  {vendor.available ? "Datos comprobados · cuenta de WhatsApp no verificada" : "Pedido no disponible"}
                </p>
              </div>
              {!vendor.available && <ShieldAlert className="h-5 w-5 text-amber-600" aria-hidden="true" />}
            </div>

            <ul className="mt-4 divide-y divide-gray-100">
              {vendor.items.map((item) => {
                const product = productById.get(item.id);
                return (
                  <li key={item.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                    <span className="min-w-0 text-gray-800">{product?.title ?? item.title} <span className="text-gray-500">× {item.quantity}</span></span>
                    <span className="shrink-0 font-medium text-gray-900">
                      {product ? formatPrice(product.price * item.quantity, product.currency) : "Precio pendiente de verificación"}
                    </span>
                  </li>
                );
              })}
            </ul>

            <div className="flex justify-between border-t border-gray-100 pt-3 text-sm font-bold text-gray-900">
              <span>Subtotal verificado</span>
              <span>{totals.length ? totals.map(([currency, total]) => formatPrice(total, currency)).join(" · ") : "No disponible"}</span>
            </div>

            {!vendor.available && (
              <div className="mt-4 space-y-2" role="alert">
                {vendor.reasons.map((reason) => (
                  <p key={reason} className="flex gap-2 text-sm text-amber-900">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    {unavailableReasonText[reason] ?? "No se pudo validar este pedido."}
                  </p>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => openVendorOrder(vendor)}
              disabled={!vendor.available}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-3 font-semibold text-white transition-colors hover:bg-[#20bd5a] disabled:cursor-not-allowed disabled:bg-gray-300"
            >
              <MessageCircle className="h-5 w-5" />
              Pedir a este vendedor por WhatsApp
            </button>
          </article>
        );
      })}

      <button type="button" onClick={() => { setRetry((value) => value + 1); setOpenMessage(""); }} className="inline-flex items-center gap-2 text-sm font-medium text-blue-700 hover:text-blue-900">
        <RefreshCw className="h-4 w-4" /> Volver a comprobar disponibilidad
      </button>
      <p className="text-xs leading-relaxed text-gray-500">Los subtotales usan precios actuales de la API. Confirma disponibilidad, entrega y cualquier dato necesario directamente con cada vendedor.</p>
    </section>
  );
}
