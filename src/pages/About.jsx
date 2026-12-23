import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import './About.css';
import './Founder.css';
import './RescueStories.css';

function About() {
  const { hash } = useLocation();

  // Open at the linked section, such as /about#rescue-stories
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);

  const rescueStories = [
    {
      id: 1,
      name: "Shifu",
      subtitle: "From Fear to Trust",
      before: "Found hiding under a car, injured and terrified",
      journey: "Shifu was brought to us with a badly infected paw and deep fear of humans. She wouldn't let anyone near her for the first three days. We gave her space, spoke softly, and never rushed. Slowly, she began to trust. First, she'd eat when we were in the room. Then, she'd tolerate gentle touches. After two months, she purred for the first time.",
      after: "Shifu was adopted by a patient family who understands her need for quiet and gentle handling. She now has a safe home and humans who respect her boundaries.",
      lesson: "Healing takes time. Trust can't be forced."
    },
    {
      id: 2,
      name: "Mau",
      subtitle: "Second Chances",
      before: "Abandoned as a kitten, malnourished and weak",
      journey: "Mau was found in a cardboard box outside a market. He was barely three weeks old, dehydrated, and struggling to survive. We bottle-fed him every two hours, kept him warm, and watched over him through long nights. There were moments we weren't sure he'd make it. But he fought. And we fought with him.",
      after: "Today, Mau is a healthy, playful cat living with a family that adores him. He's proof that fragile beginnings don't define the future.",
      lesson: "Every life is worth fighting for."
    },
    {
      id: 3,
      name: "Timori",
      subtitle: "A Mother's Strength",
      before: "Pregnant stray, seeking shelter during monsoon",
      journey: "Timori showed up at our door during heavy rain, pregnant and exhausted. We brought her in, gave her a warm, quiet space, and let her settle. She gave birth to four kittens a week later. We watched her care for them with the kind of patience and gentleness that reminded us why this work matters.",
      after: "All four kittens were adopted into loving homes. Timori, after months of care and trust-building, was adopted by a retired couple who gives her the peaceful life she deserves.",
      lesson: "Compassion multiplies. One rescue became five lives saved."
    },
    {
      id: 4,
      name: "Shadow",
      subtitle: "From Injury to Independence",
      before: "Hit by a vehicle, unable to walk",
      journey: "Shadow was found on the roadside, dragging his hind legs. The vet said surgery was risky but necessary. We took the chance. The recovery was long—months of rest, medication, and gentle physical therapy. Shadow never gave up. Neither did we.",
      after: "Shadow walks today. Not perfectly, but he moves with dignity and independence. He lives with a family that sees his strength, not his scars.",
      lesson: "Resilience is powerful. Sometimes, all it needs is support."
    }
  ];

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
              <h3>Natural Over Processed</h3>
              <p>
                Fresh, real food cooked daily. No preservatives, no chemicals, no compromises.
                If it's not natural, it doesn't belong in their diet.
              </p>
            </div>

            <div className="philosophy-card card-soft">
              <h3>Quality Over Convenience</h3>
              <p>
                Fresh food is harder. Daily cooking is harder. But we choose what's right
                over what's easy. Every meal matters, every ingredient counts.
              </p>
            </div>

            <div className="philosophy-card card-soft">
              <h3>Transparency & Trust</h3>
              <p>
                You deserve to know exactly what goes into your pet's bowl. Real ingredients,
                measured portions, honest pricing. No hidden additives, no marketing fluff.
              </p>
            </div>

            <div className="philosophy-card card-soft">
              <h3>Home-Cooked with Care</h3>
              <p>
                We're not a factory or warehouse. We cook in a real kitchen with the same
                attention you'd give your own meals—because your pet deserves that respect.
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

      {/* Founder Story Section */}
      <section className="founder-story">
        <div className="container container-narrow">
          <div className="founder-content card">
            <h2 className="text-center mb-3">Our Story</h2>
            <p className="text-center subtitle mb-4">The person behind NovaPets</p>
            
            <div className="founder-intro">
              <div className="founder-image-placeholder">
                <img src="/images/pets/founder.png" alt="Founder with rescue cat" className="founder-image" loading="lazy" />
              </div>
              <div className="founder-text">
                <h3>Why I Started This</h3>
                <p>
                  NovaPets didn't start as a business plan. It started with serving dogs and cats on the streets
                </p>
                <p>
                  I have 5 kids of my own. 2 street dogs, Shuri and Phoebe. And 3 cats - Shifu, Mau and Timori.
                  Both my dogs are 5 years old and the eldest kitty is 4 years old. I welcomed my eldest dog Shuri 
                  into my life when I was staying alone in Faridabad for work. She was a street puppy then,
                  and I took her in. Shuri saved my life in more ways than one—she was my companion through lonely nights
                  and stressful days.
                </p>
                <p>
                  A few years later, Phoebe came into my life when I found her abandoned
                  near my next home in South Delhi. She was just a tiny pup, shivering and scared. I couldn't leave her there.
                  She took care of me as much as I took care of her. 
                </p>
                <p>
                  My cats came into my life in similar ways—each with their own story of rescue and recovery.
                  They taught me patience, empathy, and the profound joy that comes from helping a vulnerable creature heal.  
                  Thats when I realized I wanted to do more than just care for my own pets. 
                  I wanted to create a space where other animals could find the same love and care.
                  And NovaPets was born.
                </p>
              </div>
            </div>

            <div className="founder-journey">
              <h3>The Journey So Far</h3>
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
                <h3>Every Animal Deserves Natural Food</h3>
                <p>
                  Not processed. Not preserved. Not pumped with chemicals. Real ingredients,
                  cooked fresh, the way nature intended. If it can sit on a shelf for months,
                  it doesn't belong in their bowl.
                </p>
              </div>

              <div className="belief-item">
                <h3>Stop the Preservatives</h3>
                <p>
                  Shelf-stable pet food means preservatives. Preservatives mean compromised nutrition.
                  Fresh food might be harder to make, harder to store, harder to deliver—but it's
                  what's right.
                </p>
              </div>

              <div className="belief-item">
                <h3>Stop the Chemicals</h3>
                <p>
                  No artificial colors. No flavor enhancers. No synthetic additives. Just chicken,
                  rice, vegetables, and care. If you wouldn't eat it, why feed it to them?
                </p>
              </div>

              <div className="belief-item">
                <h3>Care Can't Be Rushed</h3>
                <p>
                  I could take in more animals, run things faster, maximize profit. But that's not
                  what this is about. Quality care—whether food or homecare—takes time, and I refuse
                  to compromise on that.
                </p>
              </div>

              <div className="belief-item">
                <h3>Trust Is Earned</h3>
                <p>
                  When you trust me with your pet's food or their homecare, you're trusting me with family.
                  I take that seriously. I send updates. I answer questions. I keep my promises.
                </p>
              </div>

              <div className="belief-item">
                <h3>Compassion Is Non-Negotiable</h3>
                <p>
                  Whether it's a meal I cook or a rescue I care for, every animal gets the same level
                  of attention and respect. Compassion doesn't have a price tag.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Rescue Stories Section */}
      <section className="rescue-stories-section" id="rescue-stories">
        <div className="container container-narrow">
          <h2 className="text-center mb-3">Rescue Stories</h2>
          <p className="subtitle text-center mb-4">
            Journeys of healing, patience, and second chances
          </p>
          
          <div className="intro-card card-soft">
            <p className="text-center">
              Every animal we've rescued has taught us something. About resilience.
              About trust. About the quiet dignity that exists in every living being.
            </p>
            <p className="text-center">
              These stories aren't just about saving lives. They're about honoring them.
            </p>
          </div>
        </div>
      </section>

      <section className="stories-list">
        <div className="container container-narrow">
          {rescueStories.map((story) => (
            <div key={story.id} className="story-card card">
              <div className="story-header">
                <h2>{story.name}</h2>
                <p className="story-subtitle">{story.subtitle}</p>
              </div>

              <div className="story-content">
                <div className="story-phase">
                  <h3>Before</h3>
                  <p>{story.before}</p>
                </div>

                <div className="story-phase">
                  <h3>The Journey</h3>
                  <p>{story.journey}</p>
                </div>

                <div className="story-phase">
                  <h3>Today</h3>
                  <p>{story.after}</p>
                </div>

                <div className="story-lesson">
                  <p><em>{story.lesson}</em></p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default About;
