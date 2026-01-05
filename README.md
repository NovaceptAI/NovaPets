# Nova Pet Care Website

A warm, minimalistic, yellowish-themed website for a cat boarding and pet food tiffin service in South Delhi.

## About

Nova Pet Care is a compassionate pet care service offering:
- **Cat Boarding**: Home-based boarding with personal attention
- **Animal Food Tiffin & Medicine Services**: Home-cooked meals and medicine delivery

## Design Theme

- **Color Palette**: Warm yellows (butter yellow, pastel mustard), creamy whites, muted browns
- **Style**: Minimalistic with generous white space, rounded cards, soft shadows
- **Typography**: Poppins for headings, Inter for body text
- **Mood**: Calm, gentle, trustworthy, home-like

## Tech Stack

- **Frontend**: React 19 + Vite
- **Routing**: React Router DOM
- **Styling**: Custom CSS with CSS Variables
- **Fonts**: Google Fonts (Poppins, Inter)

## Getting Started

### Prerequisites
- Node.js (v18+)
- npm

### Installation

```bash
cd /home/ubuntu/.gemini/antigravity/scratch/nova-pet-care
npm install
```

### Development

```bash
npm run dev
```

Visit [http://localhost:5173](http://localhost:5173)

### Build for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

### Preview Production Build

```bash
npm run preview
```

## Website Structure

### Pages

1. **Home** (`/`) - Hero section with service cards and mission statement
2. **About Us** (`/about`) - Philosophy of care and team introduction
3. **Founder Story** (`/founder`) - Personal story and motivation
4. **Cat Boarding** (`/cat-boarding`) - Premium boarding service details
5. **Food Tiffin & Medicine** (`/food-tiffin`) - Meal and medicine services
6. **Rescue Stories** (`/rescue-stories`) - Emotional rescue journeys
7. **Get Involved** (`/help`) - Adoption, fostering, volunteering opportunities
8. **Contact** (`/contact`) - WhatsApp-first contact information

## Design System

### Color Variables
- `--butter-yellow`: #FFF4D6
- `--soft-yellow`: #FFEAA7
- `--pastel-mustard`: #F7DC6F
- `--warm-beige`: #F5EFE6
- `--cream-white`: #FFFBF5
- `--muted-brown`: #6B5D52
- `--charcoal-text`: #3E3731

### Components
- `.btn` - Button classes (primary, secondary, ghost)
- `.card` - Card container with shadow
- `.card-soft` - Soft yellow card variant
- `.container` - Responsive container (1200px max)

## Customization

### Update Contact Information

Edit `/src/pages/Contact.jsx`:
- Line 41: WhatsApp number in `href="https://wa.me/919876543210"`
- Line 45: Display WhatsApp number
- Line 59: Email address

### Add Images

Place images in `/src/assets/images/` and import them in the relevant component files.

### Modify Colors

Edit CSS variables in `/src/index.css` (lines 5-23).

## Features

- ✅ Fully responsive design
- ✅ Smooth scroll animations
- ✅ WhatsApp integration
- ✅ Accessibility features (focus states, reduced motion support)
- ✅ SEO-friendly structure
- ✅ Clean, semantic HTML

## Future Enhancements

- [ ] Add real images for services and rescue stories
- [ ] Implement contact form with backend
- [ ] Add photo galleries
- [ ] Integrate booking system
- [ ] Add blog section
- [ ] Implement testimonials section

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

Private project for Nova Pet Care

## Contact

For questions about the website, reach out to the development team.
