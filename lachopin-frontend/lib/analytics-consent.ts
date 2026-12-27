/**
 * Permiso para las cookies analíticas de Google.
 *
 * Sin un "granted" guardado aquí, Google Analytics no se carga. La clave
 * antigua ("cookie-consent") no cuenta: aquel aviso decía que no había
 * rastreo, así que se vuelve a preguntar a todo el mundo.
 */
export const GA_ID = "G-BZ481X6JRL";

const STORAGE_KEY = "lachopin-analytics-consent";
const OLD_STORAGE_KEY = "cookie-consent";

export type AnalyticsConsent = "granted" | "denied";

const listeners = new Set<() => void>();
// Respaldo si el navegador no deja usar localStorage: la decisión vale hasta
// que se recargue la página.
let memoryConsent: AnalyticsConsent | null = null;

export function getAnalyticsConsent(): AnalyticsConsent | null {
  if (memoryConsent) return memoryConsent;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === "granted" || saved === "denied" ? saved : null;
  } catch {
    return null;
  }
}

export function setAnalyticsConsent(consent: AnalyticsConsent) {
  memoryConsent = consent;
  try {
    // Se borra antes de escribir: si la escritura falla, no queda guardado un
    // permiso que se acaba de retirar.
    localStorage.removeItem(STORAGE_KEY);
    localStorage.setItem(STORAGE_KEY, consent);
    memoryConsent = null;
  } catch {
    // Se queda en memoria.
  }
  listeners.forEach((listener) => listener());
}

export function subscribeToAnalyticsConsent(listener: () => void) {
  // "storage" avisa de cambios hechos en otra pestaña (key null = clear()).
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) listener();
  };
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Interruptor oficial de Google: con true, gtag deja de enviar y de escribir cookies. */
export function setAnalyticsDisabled(disabled: boolean) {
  (window as unknown as Record<string, boolean>)[`ga-disable-${GA_ID}`] = disabled;
}

/** Borra las cookies _ga* del dominio actual y de sus dominios superiores. */
export function deleteAnalyticsCookies() {
  try {
    const names = document.cookie
      .split(";")
      .map((cookie) => cookie.split("=")[0].trim())
      .filter((name) => name === "_ga" || name.startsWith("_ga_"));
    if (names.length === 0) return;

    const parts = window.location.hostname.split(".");
    const domains = parts.map((_, index) => parts.slice(index).join("."));
    for (const name of names) {
      const expired = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
      document.cookie = expired;
      for (const domain of domains) document.cookie = `${expired}; domain=${domain}`;
    }
  } catch {
    // Cookies bloqueadas por el navegador: no hay nada que borrar.
  }
}

export function forgetOldConsent() {
  try {
    localStorage.removeItem(OLD_STORAGE_KEY);
  } catch {
    // Sin localStorage no hay decisión antigua.
  }
}
