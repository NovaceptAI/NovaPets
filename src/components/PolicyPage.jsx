import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BUSINESS, POLICIES_UPDATED } from '../data/business';
import { WHATSAPP_NUMBER, whatsappLink } from '../data/contact';
import './PolicyPage.css';

const PAGES = [
  { to: '/terms', name: 'Terms' },
  { to: '/privacy-policy', name: 'Privacy' },
  { to: '/refund-policy', name: 'Cancellations and refunds' }
];

// sections: [{ id, title, body }]
function PolicyPage({ title, intro, sections }) {
  const { hash, pathname } = useLocation();

  // Open at the linked section, such as /terms#delivery
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);

  return (
    <div className="policy-page">
      <header className="policy-hero">
        <div className="container policy-container">
          <h1>{title}</h1>
          <p>{intro}</p>
          <p className="policy-updated">Last updated {POLICIES_UPDATED}</p>
        </div>
      </header>

      <div className="container policy-container policy-body">
        {sections.map((section) => (
          <div className="policy-section" id={section.id} key={section.id}>
            <h2>{section.title}</h2>
            {section.body}
          </div>
        ))}

        <div className="policy-section" id="contact">
          <h2>Contact and complaints</h2>
          <p>
            Message us first and we&rsquo;ll try to fix it right away. If you make a complaint, we&rsquo;ll
            give you a reference number, reply within 48 hours and settle it within one month.
          </p>
          <dl className="policy-details">
            <div><dt>Business</dt><dd>{BUSINESS.legalName ? `${BUSINESS.legalName} (NovaPets)` : 'NovaPets'}</dd></div>
            <div><dt>Address</dt><dd>{BUSINESS.address}</dd></div>
            {BUSINESS.complaintsName && (
              <div><dt>{BUSINESS.complaintsRole}</dt><dd>{BUSINESS.complaintsName}</dd></div>
            )}
            {whatsappLink() && (
              <div>
                <dt>Phone and WhatsApp</dt>
                <dd><a href={whatsappLink()} target="_blank" rel="noopener noreferrer">+{WHATSAPP_NUMBER}</a></dd>
              </div>
            )}
            <div><dt>Email</dt><dd><a href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a></dd></div>
          </dl>
        </div>

        <nav className="policy-more" aria-label="Policies">
          {PAGES.filter((page) => page.to !== pathname).map((page) => (
            <Link to={page.to} key={page.to}>{page.name}</Link>
          ))}
        </nav>
      </div>
    </div>
  );
}

export default PolicyPage;
