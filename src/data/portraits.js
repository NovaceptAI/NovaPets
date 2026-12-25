// Everything a customer reads about price, timing and styles lives here.

export const PRICES = { portrait: 299, video: 499 };
export const TURNAROUND = '24 hours';

// New Year wording shows until midnight on 31 December, India time.
export const NEW_YEAR = {
  endsAt: Date.parse('2026-12-31T18:30:00Z'),
  lastOrderAt: Date.parse('2026-12-30T12:30:00Z'),
  lastOrderText: 'Order by 6 PM on 30 December to have it in time for New Year.'
};

export const PRODUCTS = [
  {
    id: 'portrait',
    name: 'Portrait',
    price: PRICES.portrait,
    line: 'One pet, one style, one picture to keep.',
    includes: [
      'A large picture file, good for printing up to A4',
      'A second crop that fits a phone wallpaper',
      'One free redo if we miss something'
    ]
  },
  {
    id: 'video',
    name: 'Short video',
    price: PRICES.video,
    line: 'Your portrait, brought to life for a reel or status.',
    includes: [
      'An upright video of 5 to 10 seconds',
      'The portrait picture as well',
      'One free redo if we miss something'
    ]
  }
];

// To show a real sample, add its picture to public/images/portraits and set
// sample: '/images/portraits/your-file.jpg'. It replaces the drawing and is
// labelled as an AI-made sample. Use only your own pets, or pets whose people said yes.
export const STYLES = [
  { id: 'new-year', name: 'New Year night', text: 'Fireworks, a party hat and a bow tie.', image: '/images/portraits/new-year.svg', sample: null },
  { id: 'royal', name: 'Royal', text: 'An old oil painting, with a robe and a gold frame.', image: '/images/portraits/royal.svg', sample: null },
  { id: 'watercolour', name: 'Watercolour', text: 'Soft washes of colour on white paper.', image: '/images/portraits/watercolour.webp', sample: null },
  { id: 'himalaya', name: 'Mountain winter', text: 'Snow, pine trees and a knitted scarf.', image: '/images/portraits/himalaya.svg', sample: null },
  { id: 'marigold', name: 'Marigold', text: 'Garlands and diyas in festival colours.', image: '/images/portraits/marigold.svg', sample: null }
];

export const STEPS = [
  { title: 'Send a photo', text: 'WhatsApp us one clear photo, your pet\u2019s name and the style you like.' },
  { title: 'We check it', text: 'We tell you if the photo will work before you pay anything.' },
  { title: 'Pay by UPI', text: 'We send the payment details in the same chat.' },
  { title: 'Get your art', text: `It comes back on WhatsApp, usually within ${TURNAROUND}.` }
];

export const PHOTO_TIPS = [
  'Face the light, like a window in the daytime',
  'Get down to eye level, with both eyes showing',
  'Send the original photo, not a screenshot',
  'Add a second photo if the markings are hard to see'
];

export const QUESTIONS = [
  { q: 'Is it made with AI?', a: 'Yes. Every portrait and video is made with AI from your photo. We compare each one with the photo before we send it.' },
  { q: 'Will it look like my pet?', a: 'We match the coat, markings, ears and eye colour. AI can still get a small detail wrong, so one redo is free.' },
  { q: 'What happens to my photo?', a: 'We use it only for your order, which means putting it into an AI picture tool. We never post your pet\u2019s portrait unless you say yes.' },
  { q: 'Can you do two pets together?', a: 'Often, yes. Send a photo of each and we will tell you the price before you pay.' },
  { q: 'Can I get it printed?', a: 'Yes. We print portraits on clothes, mugs, canvas and more for addresses in Delhi, and any photo shop can print your picture file.' }
];

export const orderMessage = (product, style) => {
  const what = product === 'video' ? 'a short video' : 'a portrait';
  return `Hi NovaPets! I'd like ${what} of my pet.\nStyle: ${style || 'please suggest one'}\nPet's name: \nI'll send the photo next.`;
};
