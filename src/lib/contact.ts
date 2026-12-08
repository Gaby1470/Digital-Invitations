// Tap 2 Invite support channels, shared by the pricing and contact pages.
export const SUPPORT_EMAIL = 'tap2invite@gmail.com';
export const WHATSAPP_NUMBER = '528441207267';
export const WHATSAPP_DISPLAY = '+52 844 120 7267';

export function whatsappLink(message?: string): string {
  const base = `https://wa.me/${WHATSAPP_NUMBER}`;
  return message?.trim() ? `${base}?text=${encodeURIComponent(message.trim())}` : base;
}
