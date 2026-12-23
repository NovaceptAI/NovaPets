// The one place for the public WhatsApp number. Country code first, digits only, no plus sign.
// Left blank on purpose: set it before deploying. While it is blank, order buttons
// stay inactive and the WhatsApp links elsewhere on the site are hidden.
export const WHATSAPP_NUMBER = '';

export const whatsappLink = (message = '') => {
  if (!WHATSAPP_NUMBER) return null;
  const text = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${WHATSAPP_NUMBER}${text}`;
};
