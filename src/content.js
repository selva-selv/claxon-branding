import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const data = JSON.parse(fs.readFileSync(fileURLToPath(new URL('./data/brands.json', import.meta.url)), 'utf8'));
export const BRANDS = data.brands;
export const WALL = data.wall;
export const findBrand = (slug) => BRANDS.find((b) => b.slug === slug);
export const SITE = {
  name: 'Claxon Branding',
  tagline: 'Where creativity meets market impact.',
  designer: 'Dilli',
};
// Contact details and copy below come from Dilli's resume / brief as pasted by the owner: confirm before publishing.
export const CONTACT = { whatsapp: '916383623367', phone: '+91 63836 23367', tel: '+916383623367', email: 'justindilliofficial@gmail.com', place: 'Vellore, Tamil Nadu, India' };
export const WA_BASE = 'Hi Dilli Babu, I visited your portfolio website. I am interested in your branding and design services. Can we discuss my project?';
export const SERVICES = [
  { name: 'Brand strategy', text: 'A market and competitor review, so the identity is built on who your customers are.', b: 1, c: 6 },
  { name: 'Logo and identity design', text: 'Logo, colours and type, set up as one system you can reuse.', b: 2, c: 1 },
  { name: 'Packaging design', text: 'Pouches, boxes, jars, paper bags, menus and stationery.', b: 3, c: 4 },
  { name: 'Signage and environmental branding', text: 'Shop signs, interiors and billboards, shown in place before anything is built.', b: 4, c: 5 },
  { name: 'Digital creatives', text: 'Website and app-icon mockups and campaign visuals.', b: 5, c: 3 },
  { name: 'Social media design', text: 'Social posts and templates that match your brand.', b: 6, c: 2 },
  { name: 'Marketing design', text: 'Posters, menus, flyers and other print and promotional pieces.', b: 7, c: 7 },
];
export const CTA = {
  business: { primary: 'Build Your Brand', secondary: 'Book a Brand Consultation' },
  individual: { primary: 'Start Your Brand', secondary: 'Chat on WhatsApp' },
};
export const BUDGETS = ['Not sure yet', 'Under ₹10,000', '₹10,000 – ₹30,000', '₹30,000 – ₹75,000', '₹75,000 and above'];
export const CONTACT_METHODS = ['WhatsApp', 'Phone call', 'Email'];
export const PROJECT_TYPES = SERVICES.map((s) => s.name);
export const PROCESS = [
  ['Research', 'I look at your customers, your competitors and the places your brand will appear.'],
  ['Directions', 'You get a few clearly different looks to react to, each with its own palette and mood.'],
  ['Identity', 'The direction you choose becomes the logo, the colour palette and the type.'],
  ['Applications', 'I show it on signs, packs, menus and screens, then hand over the files.'],
];
// FAQ: only answers that are facts from the brief or visible on the site. Pricing is deliberately absent until supplied.
export const FAQ = [
  ['Where are you based?', 'Vellore, Tamil Nadu, India. I work in English and Tamil.'],
  ['How do I start a project?', 'Send a short note about your business and what you need. WhatsApp is the quickest way; phone and email work too.'],
  ['What have you designed?', 'Twenty-five brands, mostly food and hospitality, from logos to packaging and signage. Fourteen have full case studies on this site.'],
  ['How much does it cost?', 'Every project is different. Message me for a quote.'],
];
export const ABOUT = {
  paras: ['I’m a graphic designer with three years of experience in branding and marketing. I studied commerce, so I start with the business: who the customers are, what the competitors look like and where the brand has to appear.', 'Then I design the logo, colours and type, and test them on the places people will actually see them: the signboard, the pack, the menu and the social feed.'],
  facts: [['Based in', 'Vellore, Tamil Nadu, India'], ['Languages', 'English, Tamil'], ['Studied', 'Bachelor of Commerce, Sri Chandrasekarendra Saraswathi Viswa Maha Vidyalaya'], ['Worked with', 'CRC Food Ventures, Claxon Branding'], ['Tools', 'Adobe Photoshop, MS Office']],
};
