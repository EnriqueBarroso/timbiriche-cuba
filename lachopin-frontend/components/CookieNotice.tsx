"use client";

import { useState, useEffect, useSyncExternalStore } from "react";
import { Cookie, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  getAnalyticsConsent,
  setAnalyticsConsent,
  subscribeToAnalyticsConsent,
} from "@/lib/analytics-consent";

// Aceptar y Rechazar comparten estilo a propósito: rechazar tiene que ser tan
// fácil y visible como aceptar.
const BUTTON_STYLES =
  "bg-blue-600 text-white text-sm font-bold px-4 py-2 rounded-xl hover:bg-blue-700 active:scale-95 transition-all";

export default function CookieNotice() {
  const [ready, setReady] = useState(false);
  const consent = useSyncExternalStore(subscribeToAnalyticsConsent, getAnalyticsConsent, () => null);
  // En los menús deja libre la barra «Ver pedido». En la ficha de producto, la
  // barra de compra taparía los botones del aviso.
  const pathname = usePathname();
  const hasBottomBar = pathname?.endsWith("/menu") || pathname?.startsWith("/product/");

  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 1500);
    return () => clearTimeout(timer);
  }, []);

  const handleAccept = () => setAnalyticsConsent("granted");
  const handleDecline = () => setAnalyticsConsent("denied");

  if (!ready || consent) return null;

  return (
    <div className={`fixed ${hasBottomBar ? "bottom-40 md:bottom-24" : "bottom-20 md:bottom-4"} left-4 right-4 z-50 animate-in slide-in-from-bottom-4 fade-in duration-500`}>
      <div className="max-w-lg mx-auto bg-white rounded-2xl shadow-xl border border-gray-200 p-4 md:p-5">
        <div className="flex items-start gap-3">
          <div className="shrink-0 bg-yellow-100 p-2 rounded-full">
            <Cookie className="w-5 h-5 text-yellow-700" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-gray-700 leading-relaxed">
              Usamos cookies necesarias para que la web funcione. Si aceptas,
              también usaremos cookies de Google Analytics para saber cómo se
              usa la web.{" "}
              <Link
                href="/cookies"
                className="text-blue-600 font-medium hover:underline"
              >
                Más información
              </Link>
            </p>
            <div className="flex items-center gap-2 mt-3">
              <button type="button" onClick={handleDecline} className={BUTTON_STYLES}>
                Rechazar
              </button>
              <button type="button" onClick={handleAccept} className={BUTTON_STYLES}>
                Aceptar
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={handleDecline}
            className="shrink-0 text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Cerrar sin aceptar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
