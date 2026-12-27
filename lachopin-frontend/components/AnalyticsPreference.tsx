"use client";

import { useSyncExternalStore } from "react";
import {
  getAnalyticsConsent,
  setAnalyticsConsent,
  subscribeToAnalyticsConsent,
} from "@/lib/analytics-consent";

const STATUS = {
  granted: "Ahora mismo: aceptadas. Google Analytics está midiendo tus visitas.",
  denied: "Ahora mismo: rechazadas. Google Analytics no se carga.",
  none: "Todavía no has elegido. Google Analytics no se carga.",
};

/** Control para cambiar de opinión sobre las cookies analíticas (en /cookies). */
export default function AnalyticsPreference() {
  const consent = useSyncExternalStore(subscribeToAnalyticsConsent, getAnalyticsConsent, () => null);
  const buttonStyles =
    "bg-blue-600 text-white text-sm font-bold px-4 py-2 rounded-xl hover:bg-blue-700 active:scale-95 transition-all disabled:bg-gray-200 disabled:text-gray-500 disabled:active:scale-100";

  return (
    <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
      <p className="text-sm text-gray-700 mb-4" role="status">
        {STATUS[consent ?? "none"]}
      </p>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={consent === "denied"} onClick={() => setAnalyticsConsent("denied")} className={buttonStyles}>
          Rechazar analíticas
        </button>
        <button type="button" disabled={consent === "granted"} onClick={() => setAnalyticsConsent("granted")} className={buttonStyles}>
          Aceptar analíticas
        </button>
      </div>
    </div>
  );
}
