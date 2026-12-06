/**
 * Single source of truth for company information.
 *
 * Every component and page reads from this file, so filling in the real
 * details later means editing ONLY this file (plus photos in public/images/).
 *
 * Anything in [square brackets] is a placeholder. Search the project for
 * "TODO: CONTENT" to find every spot that still needs real information.
 */

export interface Service {
  /** URL segment: /services/<slug>. Lowercase, hyphens only. */
  slug: string;
  title: string;
  /** One or two sentences, shown on cards. */
  shortDescription: string;
  /** Longer copy for the detail page. Each string is one paragraph. */
  details: string[];
  /** Bullet points shown on the detail page. */
  highlights: string[];
}

export interface Testimonial {
  quote: string;
  name: string;
  location: string;
  /** 1–5 */
  rating: number;
}

export const site = {
  // TODO: CONTENT — confirm legal/display name and tagline.
  name: 'Days Mechanical Services',
  shortName: 'Days Mechanical',
  tagline: '[Company tagline goes here]',
  description:
    '[Short company description for search engines — one or two sentences about HVAC services in Dallas–Fort Worth.]',

  // TODO: CONTENT — real phone number. `phoneHref` must be digits only with country code.
  phone: '(555) 555-0100',
  phoneHref: '+15555550100',

  // TODO: CONTENT — real public email address.
  email: 'info@example.com',

  // TODO: CONTENT — real address (or remove street if the business is service-area only).
  address: {
    street: '[Street address]',
    city: '[City]',
    state: 'TX',
    zip: '[ZIP]',
  },

  // TODO: CONTENT — real business hours.
  hours: [
    { days: 'Monday – Friday', time: '[7:00 AM – 6:00 PM]' },
    { days: 'Saturday', time: '[8:00 AM – 2:00 PM]' },
    { days: 'Sunday', time: '[Closed]' },
  ],

  // TODO: CONTENT — confirm whether emergency service is offered, and its hours.
  emergency: {
    available: true,
    headline: '[Emergency HVAC service available]',
    details: '[Describe emergency availability, e.g. hours and response time — confirm with the company.]',
  },

  // TODO: CONTENT — Texas TACLA license number.
  licenseNumber: '[TACLA License #]',

  // TODO: CONTENT — trust signals. Only display facts the company can back up.
  trust: {
    yearsInBusiness: '[XX]',
    reviewRating: '[X.X]',
    reviewCount: '[XXX]',
    licensedAndInsured: '[Licensed & insured — confirm]',
  },

  // TODO: CONTENT — real social profile URLs. Remove any the company doesn't use.
  social: [
    { label: 'Facebook', href: '#' },
    { label: 'Google Business Profile', href: '#' },
    { label: 'Yelp', href: '#' },
  ],

  // TODO: CONTENT — confirm the list of cities served.
  serviceAreas: [
    '[City 1]',
    '[City 2]',
    '[City 3]',
    '[City 4]',
    '[City 5]',
    '[City 6]',
    '[City 7]',
    '[City 8]',
  ],

  // TODO: CONTENT — confirm services offered and write real descriptions.
  services: [
    {
      slug: 'ac-repair',
      title: 'AC Repair',
      shortDescription: '[Short description of AC repair services.]',
      details: [
        '[Paragraph describing AC repair: common problems fixed, diagnostic process, brands serviced.]',
        '[Paragraph about response times, pricing approach or guarantees — confirm with the company.]',
      ],
      highlights: ['[Highlight 1]', '[Highlight 2]', '[Highlight 3]'],
    },
    {
      slug: 'heating',
      title: 'Heating Repair',
      shortDescription: '[Short description of furnace and heat pump services.]',
      details: [
        '[Paragraph describing heating repair: furnaces, heat pumps, systems serviced.]',
        '[Paragraph about safety checks, response times or guarantees — confirm with the company.]',
      ],
      highlights: ['[Highlight 1]', '[Highlight 2]', '[Highlight 3]'],
    },
    {
      slug: 'installation',
      title: 'Installation & Replacement',
      shortDescription: '[Short description of new system installation and replacement.]',
      details: [
        '[Paragraph describing installation: system sizing, brands installed, efficiency options.]',
        '[Paragraph about financing, warranties or rebates — confirm with the company.]',
      ],
      highlights: ['[Highlight 1]', '[Highlight 2]', '[Highlight 3]'],
    },
    {
      slug: 'maintenance',
      title: 'Maintenance Plans',
      shortDescription: '[Short description of seasonal tune-ups and maintenance plans.]',
      details: [
        '[Paragraph describing what a tune-up includes.]',
        '[Paragraph about maintenance plan benefits and pricing — confirm with the company.]',
      ],
      highlights: ['[Highlight 1]', '[Highlight 2]', '[Highlight 3]'],
    },
    {
      slug: 'commercial',
      title: 'Commercial HVAC',
      shortDescription: '[Short description of commercial HVAC services.]',
      details: [
        '[Paragraph describing commercial services: building types, rooftop units, service contracts.]',
        '[Paragraph about scheduling around business hours or preventive maintenance — confirm with the company.]',
      ],
      highlights: ['[Highlight 1]', '[Highlight 2]', '[Highlight 3]'],
    },
  ] satisfies Service[],

  // TODO: CONTENT — reasons to choose the company. Replace with real differentiators.
  whyChooseUs: [
    { title: '[Reason 1]', text: '[Explain this reason in one or two sentences.]' },
    { title: '[Reason 2]', text: '[Explain this reason in one or two sentences.]' },
    { title: '[Reason 3]', text: '[Explain this reason in one or two sentences.]' },
    { title: '[Reason 4]', text: '[Explain this reason in one or two sentences.]' },
  ],

  // TODO: CONTENT — replace with REAL customer reviews (with permission). Do not invent quotes.
  testimonials: [
    { quote: '[Customer review text goes here.]', name: '[Customer name]', location: '[City]', rating: 5 },
    { quote: '[Customer review text goes here.]', name: '[Customer name]', location: '[City]', rating: 5 },
    { quote: '[Customer review text goes here.]', name: '[Customer name]', location: '[City]', rating: 5 },
  ] satisfies Testimonial[],

  /** Options for the contact form's "preferred contact method" field. */
  contactMethods: ['Phone', 'Email', 'Text'],
} as const;

/** Main navigation links, used by Header, MobileMenu and Footer. */
export const navLinks = [
  { label: 'Services', href: '/services' },
  { label: 'Service Areas', href: '/service-areas' },
  { label: 'Reviews', href: '/reviews' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
] as const;

/** Address on one line, e.g. for the footer. */
export const fullAddress = `${site.address.street}, ${site.address.city}, ${site.address.state} ${site.address.zip}`;
