import { Link } from 'react-router-dom';
import { useState } from 'react';
import './CatBoarding.css';
import cat1 from '../assets/images/cat-1.jpg';
import cat2 from '../assets/images/cat-2.jpg';
import dog1Img from '../assets/images/dog-1.jpg';
import dog2Img from '../assets/images/dog-2.jpg';
import twocats from '../assets/images/twocats.jpg';
import walkingcat from '../assets/images/walkingcat.jpg';
import livingcat from '../assets/images/livingcat.jpg';
import livingspacecat from '../assets/images/livingspacecat.jpg';
import colivingcats from '../assets/images/colivingcats.jpg';

function CatBoarding() {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Gallery items - mix of images and videos
  const galleryItems = [
    { type: 'image', src: cat1, caption: 'Cozy boarding space', category: 'Living Space' },
    { type: 'image', src: cat2, caption: 'Playtime with guests', category: 'Play Area' },
    { type: 'image', src: dog1Img, caption: 'Sunny window perch', category: 'Resting Spot' },
    { type: 'image', src: dog2Img, caption: 'Safe play environment', category: 'Play Area' },
    { type: 'image', src: colivingcats, caption: 'Home tour', category: 'Living Space' },
    { type: 'image', src: twocats, caption: 'Comfortable bedding', category: 'Resting Spot' },
    { type: 'image', src: walkingcat, caption: 'Happy guest relaxing', category: 'Happy Guests' },
    { type: 'image', src: livingspacecat, caption: 'Feeding station', category: 'Living Space' },
    { type: 'image', src: livingcat, caption: 'Home tour', category: 'Living Space' },
  ];

  const openLightbox = (index) => {
    setCurrentIndex(index);
    setLightboxOpen(true);
  };

  const closeLightbox = () => {
    setLightboxOpen(false);
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % galleryItems.length);
  };

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + galleryItems.length) % galleryItems.length);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowRight') goToNext();
    if (e.key === 'ArrowLeft') goToPrevious();
  };

  return (
    <div className="cat-boarding-page" onKeyDown={handleKeyDown}>
      <section className="boarding-hero">
        <div className="container container-narrow">
          <h1 className="text-center">Cat Boarding</h1>
          <p className="subtitle text-center">
            A home away from home. No cages. No stress. Just care.
          </p>
        </div>
      </section>

      <section className="boarding-intro">
        <div className="container container-narrow">
          <div className="intro-content card">
            <p className="lead-text">
              We offer premium, home-based cat boarding for pet parents who want more than
              just a place to leave their cat. This is a calm, safe space where your cat
              can feel comfortable while you're away.
            </p>
            <p>
              We keep our capacity intentionally small because we believe every cat deserves
              personal attention, not just a spot in a facility.
            </p>
          </div>
        </div>
      </section>

      <section className="boarding-experience">
        <div className="container">
          <h2 className="text-center mb-4">What Makes Us Different</h2>

          <div className="experience-grid">
            <div className="experience-card card-soft">
              <div className="card-icon">🏡</div>
              <h3>Home Environment</h3>
              <p>
                Your cat stays in a real home, not a sterile facility. They have space to
                explore, places to hide if they need privacy, and a calm atmosphere.
              </p>
            </div>

            <div className="experience-card card-soft">
              <div className="card-icon">🚫</div>
              <h3>No Cages</h3>
              <p>
                We don't believe in cages. Cats need room to move, stretch, and feel free.
                Every boarding cat gets proper space and comfort.
              </p>
            </div>

            <div className="experience-card card-soft">
              <div className="card-icon">👁️</div>
              <h3>Personal Attention</h3>
              <p>
                Limited capacity means we can give each cat the time and care they deserve.
                We notice their moods, preferences, and needs.
              </p>
            </div>

            <div className="experience-card card-soft">
              <div className="card-icon">📸</div>
              <h3>Daily Updates</h3>
              <p>
                We send photos and videos every day so you can see how your cat is doing.
                Peace of mind for you, transparency from us.
              </p>
            </div>

            <div className="experience-card card-soft">
              <div className="card-icon">🧼</div>
              <h3>Hygiene & Safety</h3>
              <p>
                Clean spaces, vaccination requirements, and safety protocols ensure a
                healthy environment for every cat.
              </p>
            </div>

            <div className="experience-card card-soft">
              <div className="card-icon">❤️</div>
              <h3>Patient Caregivers</h3>
              <p>
                We understand that some cats are shy, some are anxious. We give them the
                time and patience they need to feel safe.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Gallery Section */}
      <section className="boarding-gallery">
        <div className="container">
          <h2 className="text-center mb-3">See Where Your Cat Will Stay</h2>
          <p className="text-center text-muted mb-4" style={{ maxWidth: '700px', margin: '0 auto 3rem' }}>
            A glimpse into our home boarding environment. Click any image or video to view in full screen.
          </p>

          <div className="gallery-grid">
            {galleryItems.map((item, index) => (
              <div
                key={index}
                className="gallery-item"
                onClick={() => openLightbox(index)}
                role="button"
                tabIndex={0}
                aria-label={`View ${item.caption}`}
              >
                {item.type === 'image' ? (
                  <img src={item.src} alt={item.caption} className="gallery-thumbnail" loading="lazy" />
                ) : (
                  <div className="gallery-video-thumbnail">
                    <img src={item.poster} alt={item.caption} className="gallery-thumbnail" loading="lazy" />
                    <div className="video-play-overlay">
                      <div className="play-icon">▶</div>
                    </div>
                  </div>
                )}
                <div className="gallery-overlay">
                  <span className="gallery-category">{item.category}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div className="lightbox-overlay" onClick={closeLightbox}>
          <button className="lightbox-close" onClick={closeLightbox} aria-label="Close gallery">×</button>
          <button className="lightbox-nav lightbox-prev" onClick={(e) => { e.stopPropagation(); goToPrevious(); }} aria-label="Previous">‹</button>
          <button className="lightbox-nav lightbox-next" onClick={(e) => { e.stopPropagation(); goToNext(); }} aria-label="Next">›</button>

          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            {galleryItems[currentIndex].type === 'image' ? (
              <img src={galleryItems[currentIndex].src} alt={galleryItems[currentIndex].caption} className="lightbox-image" />
            ) : (
              <video
                src={galleryItems[currentIndex].src}
                controls
                autoPlay
                className="lightbox-video"
                poster={galleryItems[currentIndex].poster}
              />
            )}
            <div className="lightbox-caption">
              <p className="caption-text">{galleryItems[currentIndex].caption}</p>
              <p className="caption-counter">{currentIndex + 1} / {galleryItems.length}</p>
            </div>
          </div>
        </div>
      )}

      <section className="daily-routine">
        <div className="container container-narrow">
          <h2 className="text-center mb-3">A Day in the Life</h2>
          <p className="text-center text-muted mb-4">
            Here's what a typical day looks like for a boarding cat at NovaPets
          </p>

          <div className="routine-timeline">
            <div className="timeline-item">
              <div className="timeline-time">Morning</div>
              <div className="timeline-content">
                <h4>Feeding & Fresh Water</h4>
                <p>Breakfast served at regular times. Fresh water always available.</p>
              </div>
            </div>

            <div className="timeline-item">
              <div className="timeline-time">Mid-Day</div>
              <div className="timeline-content">
                <h4>Playtime & Interaction</h4>
                <p>Gentle play, brushing (if your cat enjoys it), and quiet companionship.</p>
              </div>
            </div>

            <div className="timeline-item">
              <div className="timeline-time">Afternoon</div>
              <div className="timeline-content">
                <h4>Rest & Relaxation</h4>
                <p>Cats love naps. We make sure they have cozy, quiet spots to rest.</p>
              </div>
            </div>

            <div className="timeline-item">
              <div className="timeline-time">Evening</div>
              <div className="timeline-content">
                <h4>Dinner & Check-in</h4>
                <p>Evening meal, litter check, and a gentle check-in to ensure comfort.</p>
              </div>
            </div>

            <div className="timeline-item">
              <div className="timeline-time">Night</div>
              <div className="timeline-content">
                <h4>Calm Environment</h4>
                <p>Low lights, quiet space, and a peaceful atmosphere for sleep.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="boarding-requirements">
        <div className="container container-narrow">
          <div className="requirements-content card">
            <h2 className="text-center mb-3">What We Need From You</h2>

            <div className="requirements-list">
              <div className="requirement-item">
                <span className="req-icon">💉</span>
                <div>
                  <h4>Vaccination Records</h4>
                  <p>Up-to-date vaccinations are required for the safety of all cats.</p>
                </div>
              </div>

              <div className="requirement-item">
                <span className="req-icon">🍽️</span>
                <div>
                  <h4>Dietary Information</h4>
                  <p>Let us know what your cat eats, any allergies, and feeding schedule.</p>
                </div>
              </div>

              <div className="requirement-item">
                <span className="req-icon">📋</span>
                <div>
                  <h4>Behavior & Preferences</h4>
                  <p>Tell us about your cat's personality, likes, dislikes, and quirks.</p>
                </div>
              </div>

              <div className="requirement-item">
                <span className="req-icon">📞</span>
                <div>
                  <h4>Emergency Contact</h4>
                  <p>Your contact info and your vet's number, just in case.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="boarding-cta">
        <div className="container container-narrow">
          <div className="cta-box card-soft text-center">
            <h2>Ready to Book a Stay?</h2>
            <p>
              Reach out to us on WhatsApp or through our contact page. We'll answer your
              questions and help you feel confident about your cat's stay.
            </p>
            <div className="cta-buttons">
              <Link to="/contact" className="btn btn-primary">Contact Us</Link>
              <Link to="/about" className="btn btn-secondary">Learn More About Us</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default CatBoarding;
