import './Founder.css';

function Founder() {
  return (
    <div className="founder-page">
      <section className="founder-hero">
        <div className="container container-narrow">
          <h1 className="text-center">Our Story</h1>
          <p className="subtitle text-center">
            The person behind NovaPets
          </p>
        </div>
      </section>

      <section className="founder-story">
        <div className="container container-narrow">
          <div className="founder-content card">
            <div className="founder-intro">
              <div className="founder-image-placeholder">
                <span className="placeholder-icon">👤🐱</span>
                <p className="placeholder-text">Founder with rescue cat</p>
              </div>
              <div className="founder-text">
                <h2>Why I Started This</h2>
                <p>
                  NovaPets didn't start as a business plan. It started with a cat I found
                  on a rainy night in South Delhi, injured and scared.
                </p>
                <p>
                  I took her home. I didn't know much about cats then, but I learned. I learned
                  patience. I learned that trust takes time. I learned that some beings just need
                  someone to care without expecting anything in return.
                </p>
                <p>
                  That one rescue turned into many. Friends started asking if I could board their
                  cats. Neighbors asked if I could help feed strays. Before I knew it, this became
                  more than a hobby—it became a calling.
                </p>
              </div>
            </div>

            <div className="founder-journey">
              <h2>The Journey So Far</h2>
              <p>
                What started in my living room has grown into something bigger, but the core
                hasn't changed: <strong>animals deserve better</strong>.
              </p>
              <p>
                I've learned through experience—sometimes the hard way. I've sat with sick cats
                through long nights. I've learned what fear looks like, and how to gently work
                through it. I've seen animals heal, not just physically, but emotionally.
              </p>
              <p>
                I'm not a vet. I'm not a certified behaviorist. But I am someone who genuinely
                cares, who pays attention, and who has learned to listen to what animals need—
                even when they can't say it.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="founder-philosophy">
        <div className="container container-narrow">
          <div className="philosophy-content card-soft">
            <h2 className="text-center">What I Believe</h2>
            <div className="beliefs-list">
              <div className="belief-item">
                <h3>Every Animal Has a Story</h3>
                <p>
                  Some are abandoned. Some are traumatized. Some just need a safe space for a while.
                  I treat each one with the respect their story deserves.
                </p>
              </div>

              <div className="belief-item">
                <h3>Care Can't Be Rushed</h3>
                <p>
                  I could take in more animals, run things faster, maximize profit. But that's not
                  what this is about. Quality care takes time, and I refuse to compromise on that.
                </p>
              </div>

              <div className="belief-item">
                <h3>Trust Is Earned</h3>
                <p>
                  When you leave your pet with someone, you're trusting them with family.
                  I take that seriously. I send updates. I answer questions. I keep my promises.
                </p>
              </div>

              <div className="belief-item">
                <h3>Compassion Is Non-Negotiable</h3>
                <p>
                  Whether it's a boarded cat or a street dog, every animal gets the same level
                  of care and respect. Compassion doesn't have a price tag.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="founder-commitment">
        <div className="container container-narrow">
          <div className="commitment-content">
            <h2 className="text-center">My Commitment to You</h2>
            <p className="text-center">
              If you choose NovaPets, you're not handing your pet over to a facility.
              You're entrusting them to someone who will treat them like they're my own.
            </p>
            <p className="text-center">
              I'll be honest with you. I'll keep you updated. And I'll make sure your pet
              feels safe, cared for, and loved.
            </p>
            <p className="text-center founder-signature">
              — Founder, NovaPets
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Founder;
