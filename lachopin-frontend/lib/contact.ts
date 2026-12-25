/**
 * Datos de contacto públicos de LaChopin.
 * Mantener aquí el número y los correos para evitar enlaces inconsistentes.
 */
export const LACHOPIN_WHATSAPP_NUMBER = "34666953174";
export const LACHOPIN_WHATSAPP_DISPLAY = "+34 666 95 31 74";
export const LACHOPIN_CONTACT_EMAIL = "contacto@lachopin.com";
// Remitente de los correos automáticos. El dominio está verificado en Resend.
export const LACHOPIN_EMAIL_SENDER = "LaChopin Web <web@lachopin.com>";

/** Normalizes a seller phone to wa.me format only when it has a valid international shape. */
export function getWhatsAppNumberCandidate(phoneNumber: unknown): string | null {
  if (typeof phoneNumber !== "string" || !phoneNumber.trim()) return null;

  const value = phoneNumber.trim();
  const hasPlusPrefix = value.startsWith("+");
  const hasInternationalAccessPrefix = value.startsWith("00");
  let digits = value.replace(/\D/g, "");

  if (hasInternationalAccessPrefix) digits = digits.slice(2);
  if (!hasPlusPrefix && !hasInternationalAccessPrefix && digits.length === 8) {
    digits = `53${digits}`;
  }

  const hasCountryPrefix = hasPlusPrefix || hasInternationalAccessPrefix || digits.startsWith("53");
  if (!hasCountryPrefix || digits.length < 10 || digits.length > 15 || digits.startsWith("0")) {
    return null;
  }

  if (digits === LACHOPIN_WHATSAPP_NUMBER) return null;
  if (/^(\d)\1+$/.test(digits)) return null;
  return digits;
}

/** Creates a seller WhatsApp URL, or null so callers can present an unavailable state. */
export function getSellerWhatsAppUrl(phoneNumber: unknown, message: string): string | null {
  const number = getWhatsAppNumberCandidate(phoneNumber);
  return number ? `https://wa.me/${number}?text=${encodeURIComponent(message)}` : null;
}

export function getLaChopinWhatsAppUrl(message?: string) {
  const baseUrl = `https://wa.me/${LACHOPIN_WHATSAPP_NUMBER}`;
  return message ? `${baseUrl}?text=${encodeURIComponent(message)}` : baseUrl;
}
