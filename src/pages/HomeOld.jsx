import { Link } from 'react-router-dom';
import { useState } from 'react';
import './Home.css';
import gallery1 from '../assets/images/gallery-1.jpg';
import gallery2 from '../assets/images/gallery-2.jpg';
import gallery3 from '../assets/images/gallery-3.jpg';
import gallery4 from '../assets/images/gallery-4.jpg';

function Home() {
  const [activeModal, setActiveModal] = useState(null);

  const comingSoonServices = {
    memorial: {
      title: "Memorial & Aftercare",
      icon: "🕊️",
      description: "Designed with dignity and care. We'll offer guidance and support when the time comes. Launching gradually.",
      urgent: true
    },
    lifestyle: {
      title: "Lifestyle & Keepsakes",
      icon: "👕",
      description: "Curated pieces for pet parents — coming later as part of the NovaPets community.",
      urgent: false
    }
  };

  const testimonials = [
    {
    "id": 1,
    "text": "I’ve seen the way he lives with his animals — not as pets, but as family. His dogs and cats are deeply understood, respected, and cared for with patience and structure. He notices the smallest changes in their mood, appetite, or energy and responds instinctively. Anyone leaving their cat with him isn’t leaving them with a service, but with a genuinely attentive and emotionally invested caretaker.",
    "author": "Chitra",
    "relation": "Parent to 3 dogs & 2 cats"
  },
  {
    "id": 2,
    "text": "I’ve watched him take in injured, sick, and traumatised cats and dogs — animals that needed time, routine, medication, and emotional safety. He doesn’t panic, rush, or give up. From administering medicines to patiently rebuilding trust, he’s helped several animals recover fully under his care. The transformation I’ve seen — from fear to comfort — speaks louder than any qualification.",
    "author": "Rahul",
    "relation": "Animal welfare volunteer & long-time acquaintance"
  },
  {
    "id": 3,
    "text": "What sets him apart is that his care doesn’t stop at his doorstep. He consistently looks after outside dogs and cats — feeding them, arranging treatment, following up on recovery, and making sure they’re safe long-term. He remembers each animal, their habits, and their needs. That consistency and responsibility is rare, and it’s why I would trust him completely with any animal.",
    "author": "Anita",
    "relation": "Neighbour & community animal caregiver"
  }
  ];

  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <div className="hero-badge">📍 Lajpat Nagar, South Delhi</div>
            <h1 className="fade-in">Home-Based, Cage-Free Cat Boarding</h1>
            <p className="hero-subtitle fade-in">
              A real home in South Delhi, not a facility. Limited capacity. No cages, just care.
            </p>
            <p className="hero-text fade-in">
              NovaPets is a thoughtful pet care home where your cat stays with people who understand animals deeply.
              We keep our capacity small because every cat deserves attention, not just space.
              Whether it's boarding or ongoing care, we're here for the long term—patient, consistent, and genuinely invested.
            </p>
            <div className="hero-buttons fade-in">
              <Link to="/cat-boarding" className="btn btn-primary">Explore Cat Boarding</Link>
              <Link to="/food-tiffin" className="btn btn-secondary">Food & Medicine Services</Link>
            </div>

            {/* Coming Soon Services */}
            <div className="coming-soon-section fade-in">
              <p className="coming-soon-label">More from NovaPets (coming soon)</p>
              <div className="coming-soon-pills">
                <button
                  className="coming-soon-pill"
                  onClick={() => setActiveModal('memorial')}
                  aria-label="Learn more about Memorial & Aftercare"
                >
                  <span className="pill-icon">🕊️</span>
                  <span className="pill-text">Memorial & Aftercare</span>
                  <span className="pill-badge">Coming soon</span>
                  <span className="pill-info" title="Click to learn more">?</span>
                </button>

                <button
                  className="coming-soon-pill"
                  onClick={() => setActiveModal('lifestyle')}
                  aria-label="Learn more about Lifestyle & Keepsakes"
                >
                  <span className="pill-icon">👕</span>
                  <span className="pill-text">Lifestyle & Keepsakes</span>
                  <span className="pill-badge">Coming soon</span>
                  <span className="pill-info" title="Click to learn more">?</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Coming Soon Modal */}
      {activeModal && (
        <div className="modal-overlay" onClick={() => setActiveModal(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setActiveModal(null)} aria-label="Close modal">×</button>
            <div className="modal-icon">{comingSoonServices[activeModal].icon}</div>
            <h3 className="modal-title">{comingSoonServices[activeModal].title}</h3>
            <div className="modal-body">
              <p className="modal-description">{comingSoonServices[activeModal].description}</p>
              <div className="modal-status">
                <p className="status-text">We're building this thoughtfully.</p>
                {comingSoonServices[activeModal].urgent && (
                  <p className="urgent-note">For urgent needs, please contact us directly.</p>
                )}
              </div>
              <div className="modal-actions">
                <Link to="/contact" className="btn btn-secondary" onClick={() => setActiveModal(null)}>
                  Contact Us
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Trust Indicators */}
      <section className="trust-indicators">
        <div className="container">
          <div className="trust-grid">
            <div className="trust-item">
              <div className="trust-icon">🏡</div>
              <h4>Home-Based Care</h4>
              <p>Not a facility</p>
            </div>
            <div className="trust-item">
              <div className="trust-icon">📸</div>
              <h4>Daily Updates</h4>
              <p>Photos & videos</p>
            </div>
            <div className="trust-item">
              <div className="trust-icon">👥</div>
              <h4>Limited Capacity</h4>
              <p>Personal attention</p>
            </div>
            <div className="trust-item">
              <div className="trust-icon">💚</div>
              <h4>Genuine Care</h4>
              <p>Treated like family</p>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Nova */}
      <section className="why-choose">
        <div className="container">
          <h2 className="text-center mb-3">Why Families Choose NovaPets</h2>
          <p className="text-center text-muted mb-4" style={{ maxWidth: '700px', margin: '0 auto 3rem' }}>
            We're not a commercial boarding facility. We're a home that welcomes your pets like family.
          </p>

          <div className="why-grid">
            <div className="why-card card-soft">
              <div className="why-icon">👨‍👩‍👧‍👦</div>
              <h3>Family-Type Care</h3>
              <p>
                Your cat stays in a real home with people who genuinely care. No impersonal facilities,
                no rushing through routines. Just patient, loving attention like they'd get at home.
              </p>
            </div>

            <div className="why-card card-soft">
              <div className="why-icon">🛋️</div>
              <h3>Comfortable Home Environment</h3>
              <p>
                Cozy spaces, soft beds, sunny windows, and room to roam. We create an environment where
                your pet feels safe, not stressed. Because comfort matters.
              </p>
            </div>

            <div className="why-card card-soft">
              <div className="why-icon">👀</div>
              <h3>Individual Attention</h3>
              <p>
                With limited capacity, we know each cat's personality, habits, and preferences. We notice
                when something's off and adjust care accordingly. Your pet isn't just a number.
              </p>
            </div>

            <div className="why-card card-soft">
              <div className="why-icon">💬</div>
              <h3>Transparent Communication</h3>
              <p>
                Daily photo and video updates so you always know how your baby is doing. Questions answered
                promptly. No surprises, just honest, open communication.
              </p>
            </div>

            <div className="why-card card-soft">
              <div className="why-icon">❤️</div>
              <h3>Patience & Understanding</h3>
              <p>
                Some cats need time to adjust. Some are shy. Some have special needs. We meet them where
                they are with patience, never rushing, always understanding.
              </p>
            </div>

            <div className="why-card card-soft">
              <div className="why-icon">🤝</div>
              <h3>Trust Built Over Time</h3>
              <p>
                We don't just want one-time clients. We want to be the family you trust for years.
                Every interaction is about building that long-term relationship.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="services">
        <div className="container">
          <h2 className="text-center mb-3">Our Two Hearts of Care</h2>
          <p className="text-center text-muted mb-4" style={{ maxWidth: '700px', margin: '0 auto 3rem' }}>
            We offer two specialized services, united by one philosophy: animals first, always.
          </p>

          <div className="services-grid">
            {/* Cat Boarding Card */}
            <div className="service-card card">
              <div className="service-icon">🏡</div>
              <h3>Cat Boarding</h3>
              <p className="service-description">
                A home-like environment with personal attention. No cages, no rush, no stress.
                Limited capacity ensures your cat receives the care and space they deserve.
              </p>
              <ul className="service-features">
                <li>Home environment, not a facility</li>
                <li>Limited capacity for personal care</li>
                <li>Daily photo and video updates</li>
                <li>Vaccination and hygiene standards</li>
                <li>Experienced, patient caretakers</li>
              </ul>
              <div className="service-pricing">
                <p className="pricing-label">Starting from</p>
                <p className="pricing-amount">₹1,000<span>/cat/night</span></p>
                <p className="pricing-note">Special discounts for weekly+ stays & holiday season</p>
              </div>
              <Link to="/cat-boarding" className="btn btn-ghost mt-2">Learn More</Link>
            </div>

            {/* Food Tiffin Card */}
            <div className="service-card card">
              <div className="service-icon">🍲</div>
              <h3>Food Tiffin & Medicine Services</h3>
              <p className="service-description">
                Fresh, home-cooked meals and reliable medicine delivery for your pets and community animals.
                Nourishment prepared with care and consistency.
              </p>
              <ul className="service-features">
                <li>Home-style, nutritious meals</li>
                <li>Custom diet options available</li>
                <li>Medicine delivery & administration support</li>
                <li>Service for pets and community animals</li>
                <li>Consistent schedule, reliable care</li>
              </ul>
              <div className="service-pricing">
                <p className="pricing-label">Pricing</p>
                <p className="pricing-amount">Fair & Transparent</p>
                <p className="pricing-note">Contact us for customized meal plans</p>
              </div>
              <Link to="/food-tiffin" className="btn btn-ghost mt-2">Learn More</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="testimonials">
        <div className="container">
          <h2 className="text-center mb-3">What Pet Parents Say</h2>
          <p className="text-center text-muted mb-4">
            Hear from families who trust us with their beloved companions
          </p>

          <div className="testimonials-grid">
            {testimonials.map((testimonial) => (
              <div key={testimonial.id} className="testimonial-card card">
                <div className="quote-icon">"</div>
                <p className="testimonial-text">{testimonial.text}</p>
                <div className="testimonial-author">
                  <p className="author-name">{testimonial.author}</p>
                  <p className="author-relation">{testimonial.relation}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Photo Gallery Preview */}
      <section className="gallery-preview">
        <div className="container">
          <h2 className="text-center mb-3">Our Home & Happy Guests</h2>
          <p className="text-center text-muted mb-4">
            A glimpse into the loving environment we provide
          </p>

          <div className="gallery-grid">
            <div className="gallery-item card">
              <img src={gallery1} alt="Cozy boarding space for cats" className="gallery-image" loading="lazy" />
            </div>
            <div className="gallery-item card">
              <img src={gallery2} alt="Happy cat playing in our care" className="gallery-image" loading="lazy" />
            </div>
            <div className="gallery-item card">
              <img src={gallery3} alt="Fresh meal preparation for pets" className="gallery-image" loading="lazy" />
            </div>
            <div className="gallery-item card">
              <img src={gallery4} alt="Comfortable rest area for cats" className="gallery-image" loading="lazy" />
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="home-faq">
        <div className="container container-narrow">
          <h2 className="text-center mb-4">Quick Questions Answered</h2>

          <div className="faq-grid">
            <div className="faq-item card-soft">
              <h4>How do I book a boarding slot?</h4>
              <p>
                Simply WhatsApp or call us to discuss your dates. We'll check availability, answer your questions,
                and if you'd like, arrange a visit so you can see where your cat will stay.
              </p>
            </div>

            <div className="faq-item card-soft">
              <h4>What if my cat has special needs?</h4>
              <p>
                We're experienced with shy cats, senior cats, and those needing medication or special diets.
                Just let us know during booking, and we'll create a customized care plan.
              </p>
            </div>

            <div className="faq-item card-soft">
              <h4>Do you accept last-minute bookings?</h4>
              <p>
                We try our best! While advance booking is preferred, reach out even if it's last minute.
                If we have capacity, we're happy to help.
              </p>
            </div>

            <div className="faq-item card-soft">
              <h4>What's included in the boarding price?</h4>
              <p>
                Food, litter, daily care, playtime, and daily photo/video updates. You can bring your cat's
                own food if preferred. Vaccinations are mandatory for safety.
              </p>
            </div>
          </div>

          <div className="text-center mt-4">
            <Link to="/contact" className="btn btn-secondary">More Questions? Contact Us</Link>
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="mission">
        <div className="container container-narrow">
          <div className="mission-content card-soft">
            <h2 className="text-center">Our Mission</h2>
            <p className="text-center">
              We exist to provide compassionate, dignified care for animals in South Delhi.
              Our work is built on patience, empathy, and the belief that every life matters.
            </p>
            <p className="text-center">
              From rescue to recovery, from boarding to nourishment, we're here not as a business,
              but as a home for those who need one.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta">
        <div className="container">
          <div className="cta-content">
            <h2>Ready to Give Your Pet the Care They Deserve?</h2>
            <p>Reach out to us on WhatsApp or explore how we can help.</p>
            <div className="cta-buttons">
              <Link to="/contact" className="btn btn-primary">Contact Us</Link>
              <Link to="/rescue-stories" className="btn btn-secondary">Read Our Stories</Link>
              <Link to="/help" className="btn btn-ghost">Get Involved</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
