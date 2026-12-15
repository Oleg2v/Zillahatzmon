// Every string on the page comes from zillahatzmon.com or from her Instagram @studiozillahatzmon.
// Source is noted next to each block. Nothing here is invented.

export const SITE = {
  title: 'Studio Zillah Atzmon — Creative Studio',
  description: 'Studio Zillah Atzmon builds design-led brands with strategy and taste.',
  brand: 'STUDIO Zillah Atzmon', // header, all pages
  brandShort: 'Studio ZA', // header, phone
  email: 'zillah@zillahatzmon.com', // footer + /contact
  phone: '+972 54 901 7721', // footer + /contact
  tel: '+972549017721',
  booking:
    'https://calendar.google.com/calendar/u/0/appointments/schedules/AcZssZ3FMyahvGt4wxeEz0okSYnvEocIgXUX3SBVpO0bW1Van9mswLHXmU_pgmevhyxtavzbapN135Xh',
  instagram: 'https://www.instagram.com/studiozillahatzmon/',
  tiktok: 'https://www.tiktok.com/@zillahatz', // /contact
  year: '©2024', // footer
};

// home, tile 1 (source is lowercase, shown uppercase)
export const SLOGAN = ['every', 'brand', 'needs', 'a', 'world'];

// menu overlay (home): About / services / projects / get in touch
export const MENU = [
  { label: 'About', href: '#about' },
  { label: 'services', href: '#services' },
  { label: 'projects', href: '#work' },
  { label: 'get in touch', href: '#contact' },
];

// home: SELECTED WORK tile
export const WORK = { title: ['SELECTED', 'WORK'], sub: "A FEW OF THE WORLDS WE'VE BUILT" };

export type Theme = { bg: string; fg: string; title: string; label: string; scheme: 'light' | 'dark' };
export type Project = {
  id: string; n: string; name: string; title: string[]; theme: Theme; mode: number;
  paragraphs: string[]; scope: string; images: string[]; source: string;
};

const INK = '#372B29', OLIVE = '#604B1A', ROSE = '#B39693', WHITE = '#FFFFFF', PAPER = '#F4F6F0';
export const COLORS = { INK, OLIVE, ROSE, WHITE, PAPER };

// Projects: /projects/<slug>. Order, numbers and the next-project chain are hers.
// Descriptions are verbatim; a double space in her text marks where a paragraph is split.
// scope = the services she names for that project, in her words (description or Instagram post).
export const PROJECTS: Project[] = [
  {
    id: 'hotels', n: '(1)', name: 'Hotels', title: ['HOTELS'], mode: 0,
    theme: { bg: OLIVE, fg: PAPER, title: ROSE, label: PAPER, scheme: 'dark' },
    source: 'https://zillahatzmon.com/projects/hotels',
    paragraphs: [
      'A collection of boutique hotels brought together by a shared belief: that the best hotels are remembered not only for where they are, but for how they make people feel. Working with independent hotels across different countries, the focus has been on translating that feeling into a distinctive digital presence through creative direction, content production and brand storytelling. Rather than simply documenting a property, each project is approached by capturing its atmosphere, character and experience, creating a visual language that allows guests to connect with the brand long before they arrive.',
      'The portfolio includes collaborations with design-led hospitality brands, including six boutique hotels across Mexico, several of which have been recognized by Condé Nast Traveler and the MICHELIN Guide.',
    ],
    scope: 'Creative Direction · Content Production · Brand Storytelling',
    images: ['hotels-tray', 'hotels-moongate', 'hotels-pool', 'hotels-courtyard', 'hotels-loungers', 'hotels-cove', 'hotels-bedroom'],
  },
  {
    id: 'soos', n: '(2)', name: 'SOOS Sound', title: ['SOOS', 'SOUND'], mode: 1,
    theme: { bg: INK, fg: WHITE, title: WHITE, label: ROSE, scheme: 'dark' },
    source: 'https://zillahatzmon.com/projects/soos-sound',
    paragraphs: [
      'SOOS is a sculptural audio brand redefining the relationship between sound and design. Built around the belief that speakers should be seen as much as heard, the brand combines high-fidelity audio with collectible design objects crafted through advanced 3D printing. Working closely with the founders from the brand’s early stages, my role has been to shape how SOOS is experienced across every touchpoint. From creative direction and brand positioning to campaign development, content production and ongoing marketing strategy, the focus has been on building a visual language that reflects the craftsmanship, innovation and ambition behind every piece.',
      'Together, we have developed a cohesive brand world that extends beyond the product itself, creating campaigns, digital experiences and storytelling that position SOOS at the intersection of design, technology and culture.',
    ],
    // Instagram post DaLNfEaghhr: "Services: Marketing Strategy, Creative Direction, Social Media Management, Content Production, AI Content"
    scope: 'Marketing Strategy · Creative Direction · Social Media Management · Content Production · AI Content',
    images: ['soos-horns', 'soos-stack', 'soos-paris', 'soos-chair', 'soos-concrete'],
  },
  {
    id: 'miriam', n: '(3)', name: 'Miriam Merenfeld Jewelry', title: ['MIRIAM', 'MERENFELD', 'JEWELRY'], mode: 2,
    theme: { bg: WHITE, fg: INK, title: INK, label: OLIVE, scheme: 'light' },
    source: 'https://www.instagram.com/p/DZsAnrIgkpR/',
    // Her project page has no text; this is her own Instagram caption for the project (post DZsAnrIgkpR).
    paragraphs: [
      'Introducing a Miami-based studio rethinking what jewelry can be. Pieces built around symbolism, heritage, and meaning, made to be held onto.',
      'Jewelry chosen with intention deserves a brand that feels the same way.',
    ],
    scope: 'Brand world · Visual Identity · Creative and Brand Strategy · AI Content',
    images: ['miriam-name', 'miriam-collage', 'miriam-r', 'miriam-tags', 'miriam-chet', 'miriam-collarbone', 'miriam-love'],
  },
  {
    id: 'lovelab', n: '(4)', name: 'LoveLab Antwerp', title: ['LOVELAB', 'ANTWERP'], mode: 3,
    theme: { bg: ROSE, fg: INK, title: OLIVE, label: INK, scheme: 'light' },
    source: 'https://zillahatzmon.com/projects/lovelab-antwerp',
    paragraphs: [
      'A jewelry brand created around a simple idea: that light could be wearable.',
      'LOVE LAB was developed through creative direction, brand strategy, product storytelling, visual identity and campaign creation. Inspired by the symbolism of light, the brand was shaped into a cohesive world where each collection explores a different interpretation of light through contemporary forms and lab-grown diamonds, creating a deeper connection to every piece while bringing the collections together under one clear vision.',
      'The result is a brand that feels refined, intentional and emotionally driven, balancing minimal design with meaningful storytelling across every customer touchpoint.',
    ],
    scope: 'Creative Direction · Brand Strategy · Product Storytelling · Visual Identity · Campaign Creation',
    images: ['lovelab-blush', 'lovelab-apricot', 'lovelab-blue', 'lovelab-butter', 'lovelab-wrist', 'lovelab-tee', 'lovelab-wide'],
  },
  {
    id: 'apollo', n: '(5)', name: 'APOLLO', title: ['APOLLO'], mode: 4,
    theme: { bg: INK, fg: ROSE, title: ROSE, label: ROSE, scheme: 'dark' },
    source: 'https://zillahatzmon.com/projects/apollo',
    paragraphs: [
      'Apollo is a café by day and wine bar by night. Located in Tel Aviv with Japanese influences. I manage their social media and content creation, crafting visuals and storytelling that reflect Apollo’s character perfectly.',
    ],
    scope: 'Social Media · Content Creation',
    images: ['apollo-cafe', 'apollo-rose', 'apollo-glasses', 'apollo-table', 'apollo-mesh'],
  },
];

// /services (names, in her order) + /services-detailed (descriptions)
export const SERVICES_INTRO = { label: '(what we do)', line: 'Building worlds people want to live inside.', title: 'services' };
export const SERVICES = [
  { name: 'Brand Strategy', img: 'svc-strategy', text: 'We define what a brand stands for, who it\'s speaking to, and how it grows. Positioning, narrative, and a clear strategic direction become the foundation every creative and commercial decision is built on.' },
  { name: 'Creative Direction', img: 'svc-direction', text: 'We establish the visual and tonal world a brand lives in, then direct everything created within it. From campaigns and shoots to the day-to-day feed, the work stays consistent because it comes from a single, considered point of view.' },
  { name: 'Brand Identity', img: 'svc-identity', text: 'We design the complete visual system — logo, typography, colour, and the guidelines that govern them. The result is a brand that looks unmistakably like itself across every touchpoint, not just the first thing it produces.' },
  { name: 'AI Content & Direction', img: 'svc-ai', text: 'We produce content using AI and direct it with a trained creative eye. The technology accelerates the work; the judgment behind it keeps every output on-brand and genuinely considered, rather than generic.' },
  { name: 'Content', img: 'svc-content', text: 'Photography and video, shot and directed in-house. We handle concept, shoot, and edit.' },
  { name: 'Social Strategy & Management', img: 'svc-social', text: 'We handle social end to end: strategy, content calendar, and day-to-day management. The outcome is a presence that shows up consistently and sounds like the brand in every post.' },
];

// home (about) tile + /about
export const ABOUT = {
  label: '(about)',
  intro: 'A creative studio working at the intersection of culture, taste, and strategy. We build brands people genuinely connect to.',
  big: 'STUDIO',
  blocks: [
    { label: 'about us', text: 'Every brand needs a world. A point of view, a tone, a reason people care. We\'re a creative studio that builds that world, then directs everything inside it.', lead: true },
    { label: 'background', text: 'We build brands from the ground up. The work is always different. The standard never is.' },
    { label: 'approach', text: 'Every brand needs a world, and once it exists we direct everything inside it — so it stays consistent everywhere it shows up. Strategy and aesthetics aren\'t separate steps here. They\'re the same work, done well.' },
    { label: 'what we do', text: 'Everything a brand needs, in one place. Strategy, identity, content, creative direction, and the day-to-day of keeping a brand alive. From the first idea to the thousandth post, one studio, the whole thing.' },
  ],
  closing: 'We build brands that mean something, and we build all of it.',
  cta: { label: 'reach out', link: "Let\'s work together" }, // home CTA
};

// home (contact) tile + /contact
export const CONTACT = {
  label: '(contact)',
  title: "Let\'s Talk",
  line: "Have a brand worth building? Let\'s talk.",
  labels: { email: 'email', phone: 'phone', follow: 'follow' },
  footerLabel: 'contact',
};
