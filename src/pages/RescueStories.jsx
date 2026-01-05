import './RescueStories.css';

function RescueStories() {
  const stories = [
    {
      id: 1,
      name: "Luna",
      subtitle: "From Fear to Trust",
      before: "Found hiding under a car, injured and terrified",
      journey: "Luna was brought to us with a badly infected paw and deep fear of humans. She wouldn't let anyone near her for the first three days. We gave her space, spoke softly, and never rushed. Slowly, she began to trust. First, she'd eat when we were in the room. Then, she'd tolerate gentle touches. After two months, she purred for the first time.",
      after: "Luna was adopted by a patient family who understands her need for quiet and gentle handling. She now has a safe home and humans who respect her boundaries.",
      lesson: "Healing takes time. Trust can't be forced."
    },
    {
      id: 2,
      name: "Milo",
      subtitle: "Second Chances",
      before: "Abandoned as a kitten, malnourished and weak",
      journey: "Milo was found in a cardboard box outside a market. He was barely three weeks old, dehydrated, and struggling to survive. We bottle-fed him every two hours, kept him warm, and watched over him through long nights. There were moments we weren't sure he'd make it. But he fought. And we fought with him.",
      after: "Today, Milo is a healthy, playful cat living with a family that adores him. He's proof that fragile beginnings don't define the future.",
      lesson: "Every life is worth fighting for."
    },
    {
      id: 3,
      name: "Ginger",
      subtitle: "A Mother's Strength",
      before: "Pregnant stray, seeking shelter during monsoon",
      journey: "Ginger showed up at our door during heavy rain, pregnant and exhausted. We brought her in, gave her a warm, quiet space, and let her settle. She gave birth to four kittens a week later. We watched her care for them with the kind of patience and gentleness that reminded us why this work matters.",
      after: "All four kittens were adopted into loving homes. Ginger, after months of care and trust-building, was adopted by a retired couple who gives her the peaceful life she deserves.",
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
    <div className="rescue-stories-page">
      <section className="stories-hero">
        <div className="container container-narrow">
          <h1 className="text-center">Rescue Stories</h1>
          <p className="subtitle text-center">
            Journeys of healing, patience, and second chances
          </p>
        </div>
      </section>

      <section className="stories-intro">
        <div className="container container-narrow">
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
          {stories.map((story) => (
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

      <section className="stories-outro">
        <div className="container container-narrow">
          <div className="outro-card card-soft text-center">
            <h2>Every Story Matters</h2>
            <p>
              These are just a few of the lives we've been privileged to help.
              There are many more—some still in progress, some waiting to begin.
            </p>
            <p>
              If you'd like to support rescue work, foster an animal, or simply learn more,
              we'd love to hear from you.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default RescueStories;
