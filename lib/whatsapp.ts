import { whatsappLink as phoneLink } from "./format";

/** Fallback WhatsApp number, in international format (08071472771). */
export const WHATSAPP_NUMBER = "2348071472771";

export function whatsappLink(message: string, phone?: string) {
  const number = phone && phone.replace(/\D/g, "") ? phone : WHATSAPP_NUMBER;
  return `${phoneLink(number)}?text=${encodeURIComponent(message)}`;
}

export function openWhatsApp(message: string, phone?: string) {
  window.open(whatsappLink(message, phone), "_blank", "noopener,noreferrer");
}
