"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/contexts/CartContext";

export default function CartPage() {
  const { items, removeItem, updateQuantity, cartTotal, clearCart, isLoaded } = useCart();

  if (!isLoaded) {
    return <div className="mx-auto max-w-4xl px-4 py-12 text-gray-600" role="status">Cargando carrito…</div>;
  }

  if (items.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center bg-gray-50 p-4">
        <div className="mb-4 rounded-full bg-white p-6 shadow-sm"><ShoppingBag size={48} className="text-gray-300" /></div>
        <h1 className="mb-2 text-2xl font-bold text-gray-900">Tu carrito está vacío</h1>
        <p className="mb-8 max-w-sm text-center text-gray-500">Explora los productos y añade lo que quieras pedir.</p>
        <Link href="/" className="rounded-full bg-blue-600 px-8 py-3 font-medium text-white shadow-lg transition-colors hover:bg-blue-700">Explorar productos</Link>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 py-8 md:py-12">
      <div className="mx-auto max-w-4xl px-4">
        <div className="mb-8 flex items-center gap-2">
          <Link href="/" aria-label="Volver al inicio" className="rounded-full p-2 text-gray-500 transition-colors hover:bg-white"><ArrowLeft size={20} /></Link>
          <h1 className="text-2xl font-bold text-gray-900">Carrito ({items.length})</h1>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <section aria-label="Productos del carrito" className="space-y-4 lg:col-span-2">
            {items.map((item) => (
              <article key={item.id} className="flex gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
                <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-gray-100">
                  <Image src={item.image || "https://placehold.co/600x400"} alt={item.title} fill sizes="96px" className="object-cover" />
                </div>
                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div>
                    <h2 className="line-clamp-2 font-semibold text-gray-900">{item.title}</h2>
                    {item.businessName && <p className="mt-1 text-xs text-gray-500">Vendedor: {item.businessName}</p>}
                    {!item.businessId && <p className="mt-1 text-xs font-medium text-amber-800">Pendiente de asignar vendedor</p>}
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center rounded-lg border border-gray-200 bg-gray-50">
                      <button type="button" aria-label={`Reducir cantidad de ${item.title}`} onClick={() => updateQuantity(item.id, item.quantity - 1)} disabled={item.quantity <= 1} className="rounded-l-lg p-2 text-gray-600 hover:bg-gray-200 disabled:opacity-40"><Minus size={16} /></button>
                      <span className="w-10 text-center text-sm font-medium text-gray-900">{item.quantity}</span>
                      <button type="button" aria-label={`Aumentar cantidad de ${item.title}`} onClick={() => updateQuantity(item.id, item.quantity + 1)} className="rounded-r-lg p-2 text-gray-600 hover:bg-gray-200"><Plus size={16} /></button>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-bold text-gray-900">${(item.price * item.quantity).toFixed(2)}</span>
                      <button type="button" aria-label={`Eliminar ${item.title}`} onClick={() => removeItem(item.id)} className="text-gray-400 transition-colors hover:text-red-500"><Trash2 size={18} /></button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
            <div className="flex justify-end pt-2">
              <button type="button" onClick={clearCart} className="flex items-center gap-1 text-sm text-red-600 transition-colors hover:text-red-800"><Trash2 size={14} /> Vaciar carrito</button>
            </div>
          </section>

          <aside className="lg:col-span-1">
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm lg:sticky lg:top-24">
              <h2 className="mb-4 text-lg font-bold text-gray-900">Resumen provisional</h2>
              <div className="mb-6 flex justify-between text-gray-600"><span>Subtotal estimado</span><span>${(cartTotal || 0).toFixed(2)}</span></div>
              <Link href="/checkout" className="flex w-full items-center justify-center rounded-xl bg-blue-600 py-3.5 text-center font-bold text-white transition-colors hover:bg-blue-700">Revisar vendedores y continuar</Link>
              <p className="mt-4 text-center text-xs leading-relaxed text-gray-500">Los precios se comprobarán de nuevo antes de preparar cada pedido por separado.</p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
