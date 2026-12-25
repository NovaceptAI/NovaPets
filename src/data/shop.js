// Clothing, cards and gifts printed with the customer's own pet.
// Prices are in rupees and include the portrait, printing and delivery.
// Printed items go to Delhi addresses only for now: selling goods to another state can need GST registration.

export const DELIVERY = '7 to 12 days';

export const GROUPS = [
  { id: 'all', name: 'Everything' },
  { id: 'men', name: 'Men' },
  { id: 'women', name: 'Women' },
  { id: 'kids', name: 'Kids' },
  { id: 'pets', name: 'Pets' },
  { id: 'cards', name: 'Cards' },
  { id: 'gifts', name: 'Accessories and home' }
];

// art: the drawing in public/images/goods
// style: the portrait style shown on the drawing
// print: where the portrait sits on the drawing, as percentages of its width and height
// ask: what the customer should tell us with the order
// To show a real product photo, set photo: '/images/goods/your-file.jpg'.
export const ITEMS = [
  { id: 'tshirt', name: 'T-shirt', groups: ['men'], price: 699, text: 'Classic round neck in cotton. S to 2XL.', ask: 'Size and colour', art: 'tshirt', style: 'royal', print: { left: 36, top: 31, width: 28 } },
  { id: 'tshirt-women', name: 'Women\u2019s T-shirt', groups: ['women'], price: 699, text: 'A more fitted round neck. XS to 2XL.', ask: 'Size and colour', art: 'tshirt-women', style: 'watercolour', print: { left: 36, top: 34, width: 27 } },
  { id: 'crop-top', name: 'Crop top', groups: ['women'], price: 649, text: 'Short and easy to layer. XS to 2XL.', ask: 'Size and colour', art: 'crop-top', style: 'marigold', print: { left: 38, top: 39, width: 24 } },
  { id: 'oversized', name: 'Oversized T-shirt', groups: ['men', 'women'], price: 899, text: 'A loose fit with room for a big print. S to 2XL.', ask: 'Size and colour', art: 'oversized', style: 'new-year', print: { left: 34, top: 30, width: 31 } },
  { id: 'full-sleeve', name: 'Full-sleeve T-shirt', groups: ['men'], price: 799, text: 'For cooler days. S to 2XL.', ask: 'Size and colour', art: 'full-sleeve', style: 'himalaya', print: { left: 36, top: 31, width: 28 } },
  { id: 'sweatshirt', name: 'Sweatshirt', groups: ['men', 'women'], price: 1199, text: 'Warm, with a round neck. XS to 2XL.', ask: 'Size and colour', art: 'sweatshirt', style: 'royal', print: { left: 36, top: 34, width: 27 } },
  { id: 'hoodie', name: 'Hoodie', groups: ['men', 'women'], price: 1399, text: 'With a hood and a front pocket. XS to 2XL.', ask: 'Size and colour', art: 'hoodie', style: 'himalaya', print: { left: 39, top: 38, width: 22 } },
  { id: 'kids-tshirt', name: 'Kids\u2019 T-shirt', groups: ['kids'], price: 599, text: 'From newborn to 13 years.', ask: 'Age and colour', art: 'kids-tshirt', style: 'new-year', print: { left: 37, top: 37, width: 26 } },
  { id: 'kids-hoodie', name: 'Kids\u2019 hoodie', groups: ['kids'], price: 899, text: 'From newborn to 13 years.', ask: 'Age and colour', art: 'kids-hoodie', style: 'marigold', print: { left: 39, top: 38, width: 22 } },
  { id: 'dog-tshirt', name: 'Dog T-shirt', groups: ['pets'], price: 599, text: 'Their own face on their own back. XS to 5XL.', ask: 'Chest and back length in inches', art: 'dog-tshirt', style: 'royal', print: { left: 42, top: 42, width: 17 } },
  { id: 'bandana', name: 'Bandana', groups: ['pets'], price: 449, text: 'Ties loosely around the neck.', ask: 'Colour', art: 'bandana', style: 'marigold', print: { left: 38, top: 34, width: 24, round: true } },
  { id: 'pet-tag', name: 'Pet tag', groups: ['pets'], price: 449, text: 'Their portrait on a tag for the collar.', ask: 'Name to print, if any', art: 'pet-tag', style: 'himalaya', print: { left: 26, top: 34, width: 48, round: true } },
  { id: 'card-digital', digital: true, name: 'Digital card', groups: ['cards'], price: 349, text: 'Your pet, your message, sent to you on WhatsApp. Ready in about a day.', ask: 'Message for the card', art: 'card-digital', style: 'new-year', print: { left: 35.5, top: 21, width: 29 } },
  { id: 'card-printed', name: 'Printed cards, set of 10', groups: ['cards'], price: 999, text: 'Folded cards with envelopes, for birthdays, thank-yous and festivals.', ask: 'Message inside', art: 'card-printed', style: 'royal', print: { left: 21, top: 22, width: 39 } },
  { id: 'mug', name: 'Mug', groups: ['gifts'], price: 499, text: 'White, 325 ml.', ask: 'Name to print, if any', art: 'mug', style: 'watercolour', print: { left: 26, top: 33, width: 34 } },
  { id: 'tote', name: 'Tote bag', groups: ['gifts'], price: 599, text: 'For the market, books or vet visits.', ask: 'With or without a zip', art: 'tote', style: 'marigold', print: { left: 33, top: 40, width: 34 } },
  { id: 'phone-case', name: 'Phone case', groups: ['gifts'], price: 599, text: 'For many Apple, Samsung and OnePlus phones.', ask: 'Phone model', art: 'phone-case', style: 'marigold', print: { left: 34, top: 33, width: 32 } },
  { id: 'cushion', name: 'Cushion cover', groups: ['gifts'], price: 649, text: '16 by 16 inches. The filling isn\u2019t included.', ask: 'Colour', art: 'cushion', style: 'royal', print: { left: 31, top: 25, width: 38 } },
  { id: 'keychain', name: 'Keychain', groups: ['gifts'], price: 399, text: 'Take them everywhere.', ask: 'Name to print, if any', art: 'keychain', style: 'new-year', print: { left: 32, top: 44, width: 36 } },
  { id: 'canvas', name: 'Canvas print', groups: ['gifts'], price: 699, text: '8 by 12 inches, for the wall.', ask: 'Name to print, if any', art: 'canvas', style: 'watercolour', print: { left: 22, top: 18.5, width: 53 } }
];

export const SHOP_STEPS = [
  { title: 'Send a photo', text: 'WhatsApp us your pet\u2019s photo, the item and the style you like.' },
  { title: 'Pay by UPI', text: 'We check the photo and the size with you before you pay.' },
  { title: 'Approve the picture', text: 'You see the portrait before anything is printed. One redo is free.' },
  { title: 'We print and ship', text: `It usually reaches you ${DELIVERY} after you approve it.` }
];

export const SHOP_QUESTIONS = [
  { q: 'What does the price include?', a: 'The AI-made portrait, printing and delivery in Delhi. You also get the portrait as a picture file.' },
  { q: 'Where do you deliver?', a: 'Printed items go to addresses in Delhi only for now. We send digital cards, portraits and videos on WhatsApp, so you can order those from anywhere in India.' },
  { q: 'How do I choose a size?', a: 'Tell us the size you usually wear and we will send you the size chart before you pay.' },
  { q: 'Can I return it?', a: 'Each item is made only for you, so we can\u2019t take back a wrong size or a change of mind. If it arrives damaged or misprinted, send us a video within 5 days and we will put it right.' },
  { q: 'Can I use a portrait I already bought?', a: 'Yes. Message us with the item you want and we will take the portrait\u2019s price off.' }
];

export const itemMessage = (item) =>
  `Hi NovaPets! I'd like my pet on this: ${item.name} (\u20b9${item.price}).\n${item.ask}: \n${item.digital ? '' : 'Delivery pincode (Delhi only for now): \n'}Style: please suggest one\nPet's name: \nI'll send the photo next.`;
