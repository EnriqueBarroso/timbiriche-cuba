"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { useCartStore } from "@/lib/store/useCartStore";
import { getSellerWhatsAppUrl } from "@/lib/contact";
import { buildOrderMessage, getTotalsByCurrency } from "@/lib/order-message";
import { formatPrice } from "@/lib/utils";

// Recibimos los datos del restaurante como props desde la página principal
interface FloatingCartBarProps {
    businessId: string;
    businessName: string;
    businessPhoneNumber: string;
}

export default function FloatingCartBar({ businessId, businessName, businessPhoneNumber }: FloatingCartBarProps) {
    const [isOpen, setIsOpen] = useState(false);
    const { items, businessId: cartBusinessId } = useCartStore();
    const [messageStatus, setMessageStatus] = useState("");

    // Se calcula desde `items`: los getters del store se saltan el estado inicial
    // del servidor y provocaban un error de hidratación.
    const lines = items.map((item) => ({ ...item, currency: item.currency ?? "USD" }));
    const totalItems = items.reduce((total, item) => total + item.quantity, 0);
    const totalPrice = getTotalsByCurrency(lines)
        .map(([currency, total]) => formatPrice(total, currency))
        .join(" · ");
    const sellerMatchesCart = cartBusinessId === businessId;
    const sellerPhoneIsValid = getSellerWhatsAppUrl(businessPhoneNumber, "") !== null;

    // Si el carrito está vacío, no renderizamos absolutamente nada
    if (totalItems === 0) return null;

    const handleWhatsAppCheckout = () => {
        const message = buildOrderMessage(businessName, lines);
        if (!sellerMatchesCart) {
            setMessageStatus("El carrito pertenece a otro restaurante. Abre el menú de ese negocio para preparar su consulta.");
            return;
        }
        const whatsappUrl = getSellerWhatsAppUrl(businessPhoneNumber, message);
        if (!whatsappUrl) {
            setMessageStatus("Este restaurante no tiene un teléfono válido para WhatsApp. No se ha abierto ninguna conversación.");
            return;
        }

        const whatsappWindow = window.open(whatsappUrl, "_blank");
        if (!whatsappWindow) {
            setMessageStatus("El navegador bloqueó WhatsApp. No se ha enviado ningún pedido; permite ventanas emergentes e inténtalo de nuevo.");
            return;
        }
        whatsappWindow.opener = null;
        setMessageStatus("Se abrió un borrador en WhatsApp. Revísalo y envíalo allí si quieres completar el pedido.");
    };

    return (
        <>
            {/* Barra Flotante: en móvil va encima de BottomNav (h-16) */}
            <div className="fixed bottom-16 md:bottom-0 left-0 w-full p-4 z-40 bg-transparent">
                <button
                    onClick={() => setIsOpen(true)}
                    className="w-full bg-black text-white rounded-full p-4 shadow-2xl flex items-center justify-between hover:bg-gray-800 transition-colors"
                >
                    <div className="flex items-center gap-3">
                        <div className="bg-white text-black rounded-full w-7 h-7 flex items-center justify-center text-sm font-bold">
                            {totalItems}
                        </div>
                        <span className="font-semibold text-base">Ver pedido</span>
                    </div>
                    <span className="font-bold text-lg">{totalPrice}</span>
                </button>
            </div>

            {/* Modal del Resumen (Paso 2 del Mockup) */}
            {isOpen && (
                <div className="fixed inset-0 z-[60] flex flex-col justify-end sm:items-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-white w-full max-w-md rounded-t-3xl p-5 shadow-2xl animate-in slide-in-from-bottom-full duration-300">

                        {/* Header Modal */}
                        <div className="flex justify-between items-center mb-4 pb-4 border-b">
                            <h2 className="text-lg font-bold text-gray-900">Tu Pedido en {businessName}</h2>
                            <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-gray-600">
                                <X size={24} />
                            </button>
                        </div>

                        {/* Lista de Productos del Carrito */}
                        <div className="max-h-[50vh] overflow-y-auto mb-4">
                            {items.map((item) => (
                                <div key={item.id} className="flex flex-col py-3 border-b border-gray-50">
                                    <div className="flex justify-between items-start">
                                        <span className="text-sm font-semibold text-gray-800">{item.title}</span>
                                        <span className="text-sm font-bold">{formatPrice(item.price * item.quantity, item.currency)}</span>
                                    </div>
                                    {/* Controles + / - dentro del carrito como en el mockup */}
                                    <div className="flex items-center gap-4 mt-2">
                                        <div className="flex items-center border border-gray-200 rounded-md">
                                            <button
                                                onClick={() => {
                                                    if (totalItems === 1) setIsOpen(false);
                                                    useCartStore.getState().updateQuantity(item.id, item.quantity - 1);
                                                }}
                                                className="px-3 py-1 text-gray-500 hover:bg-gray-50"
                                            >-</button>
                                            <span className="px-2 text-sm font-semibold">{item.quantity}</span>
                                            <button
                                                onClick={() => useCartStore.getState().addItem(item, useCartStore.getState().businessId!)} 
                                                className="px-3 py-1 text-gray-500 hover:bg-gray-50"
                                            >+</button>
                                        </div>
                                        <button className="text-xs text-gray-400 flex items-center gap-1">
                                            ✏️ Agregar Nota
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Desglose de Totales (Subtotal, IVA, Total) */}
                        <div className="space-y-2 mb-6 text-sm">
                            <div className="flex justify-between text-gray-500">
                                <span>Artículo(s)</span>
                                <span>{totalItems}</span>
                            </div>
                            <div className="flex justify-between text-gray-500">
                                <span>Subtotal</span>
                                <span>{totalPrice}</span>
                            </div>
                            {/* Placeholder para IVA si lo necesitas en el futuro */}
                            {/* <div className="flex justify-between text-gray-500">
          <span>IVA (10%)</span>
          <span>${(totalPrice * 0.1).toFixed(2)}</span>
        </div> */}
                            <div className="flex justify-between font-bold text-lg text-gray-900 pt-2 border-t">
                                <span>Total</span>
                                <span>{totalPrice}</span>
                            </div>
                        </div>

                        {/* Botón "Siguiente" estilo Mockup */}
                        {!sellerMatchesCart && (
                            <p className="mb-3 text-sm text-amber-800" role="alert">
                                El carrito pertenece a otro restaurante. No se compartirán sus productos con este negocio.
                            </p>
                        )}
                        {!sellerPhoneIsValid && (
                            <p className="mb-3 text-sm text-amber-800" role="alert">
                                Este restaurante no tiene un teléfono válido para WhatsApp. No se puede preparar el pedido por esta vía.
                            </p>
                        )}
                        {messageStatus && <p className="mb-3 text-sm text-gray-700" role="status">{messageStatus}</p>}
                        <button
                            onClick={handleWhatsAppCheckout}
                            disabled={!sellerMatchesCart || !sellerPhoneIsValid}
                            className="w-full bg-[#D32F2F] text-white rounded-lg p-3 text-base font-bold text-center hover:bg-red-700 active:scale-95 transition-all"
                        >
                            Preparar pedido en WhatsApp
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}
