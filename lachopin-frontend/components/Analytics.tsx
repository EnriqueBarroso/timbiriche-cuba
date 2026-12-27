"use client";

import { useEffect, useSyncExternalStore } from "react";
import Script from "next/script";
import { GoogleAnalytics } from "@next/third-parties/google";
import {
  GA_ID,
  deleteAnalyticsCookies,
  forgetOldConsent,
  getAnalyticsConsent,
  setAnalyticsDisabled,
  subscribeToAnalyticsConsent,
} from "@/lib/analytics-consent";

// Google Analytics solo se monta con permiso expreso. Sin decisión o con
// rechazo no se pide nada a Google y se borran las cookies _ga* que quedaran.
export default function Analytics() {
  const consent = useSyncExternalStore(subscribeToAnalyticsConsent, getAnalyticsConsent, () => null);
  const granted = consent === "granted";

  useEffect(() => {
    // Se relee aquí: durante la hidratación "consent" todavía es null.
    const allowed = getAnalyticsConsent() === "granted";
    setAnalyticsDisabled(!allowed);
    if (!allowed) deleteAnalyticsCookies();
  }, [granted]);

  useEffect(forgetOldConsent, []);

  if (!granted) return null;

  return (
    <>
      {/* Va antes que Analytics: permite medir, pero no usar los datos para anuncios. */}
      <Script id="ga-consent-defaults">
        {`window.dataLayer = window.dataLayer || [];
          (function(){window.dataLayer.push(arguments);})('consent', 'default', {
            ad_storage: 'denied',
            ad_user_data: 'denied',
            ad_personalization: 'denied',
            analytics_storage: 'granted'
          });`}
      </Script>
      <GoogleAnalytics gaId={GA_ID} />
    </>
  );
}
