import { Link } from 'react-router-dom';
import './Help.css';

function Help() {
  return (
    <div className="help-page">
      <section className="help-hero">
        <div className="container container-narrow">
          <h1 className="text-center">Get Involved</h1>
          <p className="subtitle text-center">
            Join us in creating a more compassionate world for animals
          </p>
        </div>
      </section>

      <section className="help-intro">
        <div className="container container-narrow">
          <div className="intro-content card-soft">
            <p className="text-center">
              You don't need to be an expert to make a difference. Whether you have time,
              resources, or simply a willingness to help, there's a place for you in this work.
            </p>
            <p className="text-center">
              We respect boundaries and readiness. Help in the way that feels right for you.
            </p>
          </div>
        </div>
      </section>

      <section className="help-ways">
        <div className="container">
          <h2 className="text-center mb-4">Ways to Help</h2>

          <div className="ways-grid">
            <div className="way-card card">
              <div className="way-icon">🏡</div>
              <h3>Foster an Animal</h3>
              <p>
                Provide temporary care for a rescued animal while they heal or wait for
                adoption. Fostering saves lives and opens space for more rescues.
              </p>
              <div className="way-details">
                <h4>What it involves:</h4>
                <ul>
                  <li>Providing a safe, calm space</li>
                  <li>Basic daily care (food, water, litter)</li>
                  <li>Updates and communication with us</li>
                  <li>Duration: flexible, based on your availability</li>
                </ul>
              </div>
              <Link to="/contact" className="btn btn-ghost mt-2">Express Interest</Link>
            </div>

            <div className="way-card card">
              <div className="way-icon">❤️</div>
              <h3>Adopt</h3>
              <p>
                Give a rescued animal a permanent, loving home. Adoption isn't just about
                saving a life—it's about gaining a companion.
              </p>
              <div className="way-details">
                <h4>What we look for:</h4>
                <ul>
                  <li>Patience and understanding</li>
                  <li>Safe, suitable living space</li>
                  <li>Readiness for long-term commitment</li>
                  <li>Willingness to work through adjustment periods</li>
                </ul>
              </div>
              <Link to="/contact" className="btn btn-ghost mt-2">Inquire About Adoption</Link>
            </div>

            <div className="way-card card">
              <div className="way-icon">🤝</div>
              <h3>Volunteer Your Time</h3>
              <p>
                Help with day-to-day tasks like feeding, cleaning, socialization, or
                administrative support. Every hour makes a difference.
              </p>
              <div className="way-details">
                <h4>Opportunities:</h4>
                <ul>
                  <li>Animal care and socialization</li>
                  <li>Feeding and cleaning support</li>
                  <li>Transport for vet visits or rescues</li>
                  <li>Social media and awareness efforts</li>
                </ul>
              </div>
              <Link to="/contact" className="btn btn-ghost mt-2">Volunteer</Link>
            </div>

            <div className="way-card card">
              <div className="way-icon">🎁</div>
              <h3>Donate Resources</h3>
              <p>
                Food, medicine, blankets, litter, or financial support—every contribution
                helps us care for more animals.
              </p>
              <div className="way-details">
                <h4>What helps most:</h4>
                <ul>
                  <li>Cat/dog food (dry and wet)</li>
                  <li>Medicine and first-aid supplies</li>
                  <li>Litter and cleaning supplies</li>
                  <li>Blankets, carriers, and bowls</li>
                </ul>
              </div>
              <Link to="/contact" className="btn btn-ghost mt-2">Donate</Link>
            </div>

            <div className="way-card card">
              <div className="way-icon">📢</div>
              <h3>Spread the Word</h3>
              <p>
                Share rescue stories, adoption posts, or information about our services.
                Awareness leads to action.
              </p>
              <div className="way-details">
                <h4>How you can help:</h4>
                <ul>
                  <li>Share posts on social media</li>
                  <li>Refer people looking for a pet portrait or fresh pet food</li>
                  <li>Talk about responsible pet care in your community</li>
                  <li>Help us find forever homes for rescues</li>
                </ul>
              </div>
              <Link to="/about#rescue-stories" className="btn btn-ghost mt-2">Read Stories to Share</Link>
            </div>

            <div className="way-card card">
              <div className="way-icon">🐾</div>
              <h3>Refer Rescue Cases</h3>
              <p>
                If you know of an injured, abandoned, or struggling animal, let us know.
                We'll assess and help however we can.
              </p>
              <div className="way-details">
                <h4>What to do:</h4>
                <ul>
                  <li>Contact us with details and location</li>
                  <li>Send photos/videos if possible</li>
                  <li>Stay in touch for updates</li>
                  <li>Help with transport if you're able</li>
                </ul>
              </div>
              <Link to="/contact" className="btn btn-ghost mt-2">Report a Case</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="help-philosophy">
        <div className="container container-narrow">
          <div className="philosophy-card card-soft">
            <h2 className="text-center">Our Approach to Involvement</h2>
            <p>
              We don't pressure. We don't expect everyone to do everything. We believe
              that helping should come from genuine care, not obligation.
            </p>
            <p>
              Whether you can give time, resources, space, or simply awareness—every
              contribution is valued and respected.
            </p>
            <p className="text-center">
              <em>Help in the way that feels right for you.</em>
            </p>
          </div>
        </div>
      </section>

      <section className="help-cta">
        <div className="container container-narrow">
          <div className="cta-content text-center">
            <h2>Ready to Make a Difference?</h2>
            <p>
              Reach out to us. Let's talk about how you can help—without pressure,
              without judgment, just honest conversation.
            </p>
            <Link to="/contact" className="btn btn-primary">Get In Touch</Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Help;
