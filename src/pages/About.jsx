import './About.css';

function About() {
  return (
    <div className="about-page">
      <section className="about-hero">
        <div className="container container-narrow">
          <h1 className="text-center">About NovaPets</h1>
          <p className="subtitle text-center">
            A home-grown initiative built on compassion, patience, and respect for every life
          </p>
        </div>
      </section>

      <section className="about-story">
        <div className="container container-narrow">
          <div className="story-content">
            <h2>Why We Exist</h2>
            <p>
              NovaPets was born from a simple truth: animals deserve more than transactions.
              They deserve patience, understanding, and a gentle hand when they're vulnerable.
            </p>
            <p>
              We started small, in South Delhi, with a vision to create a space where pets aren't
              just cared for—they're seen, understood, and treated with the dignity every living being deserves.
            </p>
            <p>
              This isn't a corporate venture. It's personal. It's about the cats we've rescued,
              the strays we've fed, and the pet parents we've reassured. Every decision we make
              starts with one question: <em>"What's best for the animal?"</em>
            </p>
          </div>
        </div>
      </section>

      <section className="philosophy">
        <div className="container">
          <h2 className="text-center mb-4">Our Philosophy of Care</h2>

          <div className="philosophy-grid">
            <div className="philosophy-card card-soft">
              <h3>Animals First, Always</h3>
              <p>
                Every policy, every service, every interaction is designed around what's best
                for the animal—not what's most convenient for us.
              </p>
            </div>

            <div className="philosophy-card card-soft">
              <h3>Dignity Over Convenience</h3>
              <p>
                We don't rush. We don't cut corners. We believe that care takes time,
                and every animal deserves that time.
              </p>
            </div>

            <div className="philosophy-card card-soft">
              <h3>Patience & Empathy</h3>
              <p>
                Some animals need more time to trust. Some need special handling.
                We meet them where they are, with patience and understanding.
              </p>
            </div>

            <div className="philosophy-card card-soft">
              <h3>Home, Not a Facility</h3>
              <p>
                We're not a clinical operation. We're a home. The environment we create
                is warm, calm, and safe—the way a home should be.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="about-team">
        <div className="container container-narrow">
          <div className="team-content card">
            <h2 className="text-center">A Small Team with a Big Heart</h2>
            <p>
              NovaPets is not a large organization. We're a small, dedicated team who
              genuinely love what we do. We know the animals in our care by name, by personality,
              by quirk.
            </p>
            <p>
              We've kept our capacity intentionally limited because we believe quality matters
              more than quantity. Every animal that comes through our door gets our full attention.
            </p>
            <p className="text-center">
              <em>We're not trying to be the biggest. We're trying to be the most caring.</em>
            </p>
          </div>
        </div>
      </section>

      <section className="values">
        <div className="container">
          <h2 className="text-center mb-4">What Guides Us</h2>

          <div className="values-list">
            <div className="value-item">
              <div className="value-icon">🤲</div>
              <div className="value-text">
                <h3>Compassion</h3>
                <p>We approach every animal with kindness and understanding.</p>
              </div>
            </div>

            <div className="value-item">
              <div className="value-icon">🏡</div>
              <div className="value-text">
                <h3>Safety</h3>
                <p>Every space is designed to be secure, clean, and comfortable.</p>
              </div>
            </div>

            <div className="value-item">
              <div className="value-icon">💚</div>
              <div className="value-text">
                <h3>Integrity</h3>
                <p>We do what we say. We're transparent, honest, and accountable.</p>
              </div>
            </div>

            <div className="value-item">
              <div className="value-icon">🌱</div>
              <div className="value-text">
                <h3>Growth Through Care</h3>
                <p>Every rescue, every recovery is a reminder of why we do this work.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default About;
