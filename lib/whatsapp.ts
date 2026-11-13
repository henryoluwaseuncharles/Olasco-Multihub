export const WHATSAPP_NUMBER = "2348071472771";

export function whatsappLink(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function openWhatsApp(message: string) {
  const url = whatsappLink(message);
  window.open(url, "_blank", "noopener,noreferrer");
}
