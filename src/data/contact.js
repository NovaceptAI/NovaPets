// The one place for the public WhatsApp number. Country code first, digits only, no plus sign.
// If it is blank, order buttons stay inactive and the WhatsApp links are hidden.
export const WHATSAPP_NUMBER = '919650760614';

export const whatsappLink = (message = '') => {
  if (!WHATSAPP_NUMBER) return null;
  const text = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${WHATSAPP_NUMBER}${text}`;
};
