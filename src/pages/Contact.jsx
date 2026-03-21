import './Contact.css';

function Contact() {
  return (
    <div className="contact-page">
      <section className="contact-hero">
        <div className="container container-narrow">
          <h1 className="text-center">Reach Out to Us</h1>
          <p className="subtitle text-center">
            We're here to listen, answer questions, and help however we can
          </p>
        </div>
      </section>

      <section className="contact-main">
        <div className="container container-narrow">
          <div className="contact-content">
            <div className="contact-intro card-soft">
              <p className="text-center">
                Whether you're looking for cat boarding, food services, rescue support,
                or just have questions—we'd love to hear from you.
              </p>
              <p className="text-center">
                We respond as quickly as we can, usually within a few hours.
              </p>
            </div>

            <div className="contact-methods">
              <div className="contact-method card">
                <div className="method-icon">💬</div>
                <h3>WhatsApp (Preferred)</h3>
                <p>
                  The fastest way to reach us. Send a message, and we'll get back to you
                  with answers, availability, and next steps.
                </p>
                <a href="https://wa.me/919871188346" className="btn btn-primary" target="_blank" rel="noopener noreferrer">
                  Message on WhatsApp
                </a>
                <p className="contact-note">+91 98711 88346</p>
              </div>
              <div className="contact-method card">
                <div className="method-icon">📧</div>
                <h3>Email</h3>
                <p>
                  For detailed inquiries, adoption applications, or if you prefer email
                  over chat, drop us a message.
                </p>
                <a href="mailto:admin@novapets.in" className="btn btn-secondary">
                  Send an Email
                </a>
                <p className="contact-note">admin@novapets.in</p>
              </div>

              <div className="contact-method card">
                <div className="method-icon">📍</div>
                <h3>Location</h3>
                <p>
                  We operate in South Delhi. For safety and privacy, exact addresses
                  are shared after initial contact and booking confirmation.
                </p>
                <p className="location-text">
                  <strong>Location:</strong> Lajpat Nagar 3, South Delhi<br/>
                  <strong>Service Area:</strong> Delhi NCR
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="contact-faq">
        <div className="container container-narrow">
          <h2 className="text-center mb-4">Common Questions</h2>

          <div className="faq-list">
            <div className="faq-item card-soft">
              <h3>What should I include in my first message?</h3>
              <p>
                Tell us what you need (boarding, food, adoption, rescue support), your
                timeline, and any specific questions or concerns. The more context, the
                better we can help.
              </p>
            </div>

            <div className="faq-item card-soft">
              <h3>How quickly do you respond?</h3>
              <p>
                Usually within a few hours during daytime. If it's urgent (like a rescue
                case), mention that upfront, and we'll prioritize.
              </p>
            </div>

            <div className="faq-item card-soft">
              <h3>Do you handle emergencies?</h3>
              <p>
                We do our best to help in urgent situations, but we're not a 24/7 emergency
                service. For critical medical emergencies, contact a vet immediately. We can
                assist with follow-up care and support.
              </p>
            </div>

            <div className="faq-item card-soft">
              <h3>Can I visit before booking?</h3>
              <p>
                For boarding services, we understand you'd want to see the space. We're happy
                to arrange a visit after an initial conversation. This helps us understand
                your needs and lets you feel confident about where your pet will stay.
              </p>
            </div>

            <div className="faq-item card-soft">
              <h3>What if I'm not ready to commit yet?</h3>
              <p>
                That's completely fine. You can reach out with questions, learn more, or
                just explore options. There's no pressure to commit immediately.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="contact-social">
        <div className="container container-narrow">
          <h2 className="text-center mb-4">Follow Us</h2>
          <div className="social-links-grid">
            <a href="https://instagram.com/novapets.in" target="_blank" rel="noopener noreferrer" className="social-link-card card">
              <span className="social-link-icon">📸</span>
              <h3>Instagram</h3>
              <p>Daily kitchen updates, pet stories & behind-the-scenes</p>
            </a>
            <a href="https://facebook.com/novapets.in" target="_blank" rel="noopener noreferrer" className="social-link-card card">
              <span className="social-link-icon">👍</span>
              <h3>Facebook</h3>
              <p>Community updates, rescue stories & events</p>
            </a>
            <a href="https://youtube.com/@novapets" target="_blank" rel="noopener noreferrer" className="social-link-card card">
              <span className="social-link-icon">▶️</span>
              <h3>YouTube</h3>
              <p>Cooking sessions, pet care tips & rescue journeys</p>
            </a>
          </div>
        </div>
      </section>

      <section className="contact-outro">
        <div className="container container-narrow">
          <div className="outro-card card text-center">
            <h2>We're Here for You</h2>
            <p>
              Every question matters. Every inquiry is taken seriously. Whether you're
              a pet parent, a concerned community member, or someone who just wants to
              help—we're here to listen.
            </p>
            <p>
              <em>Reach out. We'd love to hear from you.</em>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Contact;
