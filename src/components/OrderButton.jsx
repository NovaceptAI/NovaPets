import { whatsappLink } from '../data/contact';

// Opens WhatsApp with the message ready. Stays inactive until a number is set in data/contact.js.
function OrderButton({ message, className = 'btn btn-primary', children, label }) {
  const link = whatsappLink(message);

  if (!link) {
    return (
      <button type="button" className={className} data-message={message} aria-disabled="true" aria-label={label}>
        {children}
      </button>
    );
  }

  return (
    <a href={link} className={className} target="_blank" rel="noopener noreferrer" aria-label={label}>
      {children}
    </a>
  );
}

export default OrderButton;
