// Page content. Add prices, warranties, statistics or stock claims only once the owner confirms them.

export const PHONES = [
  { label: '0344-2441880', href: 'tel:+923442441880' },
  { label: '0316 0099365', href: 'tel:+923160099365' },
];
export const EMAIL = 'dik.sunspark@gmail.com';
export const OFFICES = [
  { label: 'Head office', address: 'Al-Rasheed Market, Shop #10, Dera Ismail Khan', map: 'Al-Rasheed Market, Dera Ismail Khan, Pakistan' },
  { label: 'Regional office', address: 'Jinnah Avenue, Blue Area, Islamabad', map: 'Jinnah Avenue, Blue Area, Islamabad, Pakistan' },
];
export const SOCIAL = [
  { label: 'Facebook', href: 'https://facebook.com/sunsparkpower' },
  { label: 'LinkedIn', href: 'https://linkedin.com/company/sunsparkpower' },
];

export const SOLUTIONS = [
  {
    name: 'Residential Solar Installation',
    image: '/solutions/residential.webp',
    alt: 'Illustration of a house with solar panels raised on a steel frame above the roof',
    text: 'Rooftop systems for homes, sized from your electricity bill and the space you have. Add a battery if you need power during load shedding.',
    send: ['Your latest electricity bill', 'A photo of the roof', 'What must stay on in a power cut'],
  },
  {
    name: 'Commercial Solar Solutions',
    image: '/solutions/commercial.webp',
    alt: 'Illustration of a commercial building with rows of solar panels across its roof',
    text: 'For shops, offices and factories. Most of your power is used in working hours, which is when solar produces the most.',
    send: ['Your latest electricity bill', 'Working hours and main machines', 'A photo of the roof or yard'],
  },
  {
    name: 'Agricultural TubeWell Solar Systems',
    image: '/solutions/tubewell.webp',
    alt: 'Illustration of a solar-powered tube-well filling a water tank beside rows of crops',
    text: 'Pump during the day straight from the sun. Water stored in a tank or pond does the job a battery would otherwise do.',
    send: ['Pump motor size, in HP or kW', 'Water depth and pipe size', 'Hours of pumping you need a day'],
  },
  {
    name: 'Solar Chaki Solutions',
    image: '/solutions/chaki.webp',
    alt: 'Illustration of a flour mill with grinding stones, an electric motor and solar panels on its roof',
    text: 'Solar power for flour mills. A chaki motor draws far more power to start than to run, so the system has to be sized for both.',
    send: ['A photo of the motor nameplate', 'How the motor is started today', 'Milling hours on a normal day'],
  },
];

// Lowest and highest price per watt in rupees, for the whole installed system. The quick estimate shows a price
// range only while this is set. Leave it null until the owner confirms today's prices, for example { min: 0, max: 0 }.
export const PRICE_PER_WATT = null;

export const PANEL_BRANDS = ['Jinko', 'LONGi Hi-MO 6', 'JA Solar', 'Canadian Solar'];
export const INVERTER_BRANDS = ['iTel', 'RayBit'];
export const INVERTER_SIZES = ['4 kW', '6 kW'];

export const OTHER_PRODUCTS = [
  { name: 'Lithium batteries', image: '/products/product3.webp', text: 'Store solar energy for the evening and for power cuts.' },
  { name: 'Solar stands', image: '/products/product4.webp', text: 'Mounting structures that hold panels at the right angle.' },
  { name: 'DC cables', image: '/products/product5.webp', text: 'Carry power from the panels to the inverter.' },
  { name: 'DC circuit breakers', image: '/products/product6.webp', text: 'Protect the panel side of the system from faults.' },
  { name: 'SECO G.M infrared cooker', image: '/products/product7.webp', text: 'Electric cooking that can run on your solar power.' },
];

export const PROCESS = [
  { title: 'Consultation', text: 'Tell us what you want to run and share a recent electricity bill.' },
  { title: 'Site survey', text: 'We look at your roof or land, the shade on it, and your existing wiring.' },
  { title: 'System design', text: 'You get a system size, a parts list and a price to approve before work starts.' },
  { title: 'Installation', text: 'The structure, panels, inverter, wiring and protection are fitted on site.' },
  { title: 'Testing and handover', text: 'We test the system, switch it on, and show you how to read and use it.' },
];

const photo = (file, alt) => ({ src: `/projects/photos/${file}.webp`, alt });
// Genuine SunSpark installation photos. The first photo is the cover.
// Each project has its own page at /projects/<slug>/. Never change a slug once it is live: shared links would break.
// Fill these in from real facts, with the customer's permission, and add the Urdu to ur.js:
//   city: 'Dera Ismail Khan', date: 'March 2026',
//   need: 'What the customer asked for.', work: 'Panels, inverter and battery used.', result: 'What changed for them.',
// Google is asked to list a page only once it has a `city` and a `work` text. `solarKw` is the size of the panels.
export const PROJECTS = [
  {
    slug: '7-kw-home-solar',
    solarKw: 7,
    capacity: '7 kW',
    title: 'Residential solar installation',
    photos: [
      photo('1b', 'Rows of dark solar panels on a flat roof'),
      photo('1a', 'Bilal Khan Kundi standing beside an installed inverter and breaker box'),
      photo('1c', 'Tilted solar panels on a rooftop under a cloudy sky'),
    ],
  },
  {
    slug: '5-kw-home-solar',
    solarKw: 5,
    capacity: '5 kW',
    title: 'Residential solar installation',
    photos: [
      photo('2c', 'Installers working on a raised steel frame carrying solar panels'),
      photo('2b', 'Technician wiring three solar panels on a rooftop'),
      photo('2a', 'Wall-mounted inverter above a lithium battery'),
    ],
  },
  {
    slug: '5-5-kw-home-solar',
    solarKw: 5.5,
    capacity: '5.5 kW',
    title: 'Residential solar installation',
    photos: [
      photo('3c', 'Large group of blue solar panels on a rooftop'),
      photo('3b', 'View from below of panels being fixed to a raised steel frame'),
      photo('3a', 'Bilal Khan Kundi beside a wall-mounted inverter'),
    ],
  },
  {
    slug: '7-kw-home-solar-2',
    solarKw: 7,
    capacity: '7 kW',
    title: 'Residential solar installation',
    photos: [
      photo('4a', 'Technician in a yellow jacket wiring an inverter'),
      photo('4b', 'Solar panels secured upright on a cart for delivery'),
      photo('4c', 'Stack of solar panels arriving through a market street'),
    ],
  },
  {
    slug: '6-kw-itel-inverter',
    capacity: '6 kW',
    title: 'iTel inverter installation',
    photos: [
      photo('5b', 'iTel inverter with its wiring compartment open beside a breaker box'),
      photo('5a', 'Finished iTel inverter installation with trunking and a control box'),
      photo('5c', 'Installers assembling a steel frame beside solar panels on a rooftop'),
    ],
  },
];

export const TEAM = [
  { name: 'Bilal Khan Kundi', role: 'CEO and owner', image: '/team/team1.webp' },
  { name: 'Engineer Ali', role: 'Lead system engineer', image: '/team/team2.webp' },
  { name: 'Junaid Khan and Akbar Ali', role: 'Installation and maintenance specialists', image: '/team/team3.webp' },
  { name: 'Sara Ambar Khan', role: 'Helpdesk and customer support', image: '/team/team4.webp' },
];

export const FAQS = [
  {
    q: 'What size of solar system do I need?',
    a: 'It depends on the units you use each month, when you use them, and what you want to run in a power cut. The calculator above gives a first idea. A site survey confirms it, because shade and roof space matter too.',
  },
  {
    q: 'What is the difference between grid-tied, hybrid and off-grid?',
    a: 'A grid-tied system works alongside the grid and has no battery. A hybrid system adds a battery and can keep chosen loads running in a power cut. An off-grid system has no grid connection, so panels and batteries must cover everything.',
  },
  {
    q: 'Will solar keep working during load shedding?',
    a: 'Only if the system is designed for it. A standard grid-tied inverter switches off when the grid goes down, to protect people working on the lines. If you want backup, ask for a hybrid or off-grid system with a battery.',
  },
  {
    q: 'Do solar panels work on cloudy days and in winter?',
    a: 'Yes, but they produce less. Thick cloud, dust, shade and short winter days all reduce output, so a system should be sized for the whole year and not only for summer.',
  },
  {
    q: 'Does a solar tube-well need batteries?',
    a: 'Usually not. Most run during daylight and store water in a tank or pond. If you must pump at night, you will need another power source.',
  },
  {
    q: 'How much does a system cost, and what warranty do I get?',
    a: 'Both depend on the brand, model and size, and prices change often. Ask us for a current quotation, with the warranty terms for each item written on it.',
  },
  {
    q: 'Can I sell extra electricity back to the grid?',
    a: 'Yes, under net billing. You need a three-phase connection, and the units you send are credited at a lower price than the units you buy. The net billing guide on this page explains who can apply and how.',
  },
];

// Recommendations from the SunSpark Facebook page, word for word. Update the count and date together.
export const REVIEWS_URL = 'https://www.facebook.com/sunsparkpower/reviews';
export const REVIEW_COUNT = 10;
export const REVIEWS_CHECKED = '28 December 2026';
export const REVIEWS = [
  {
    name: 'Kashif Shakeel',
    date: '30 July 2025',
    text: 'I am extremely satisfied with the services provided by Sunspark Solar Solutions. Their team delivered excellent support throughout every phase – from installation and commissioning to integration and post-installation care. The quality of their work is impressive, and their after-sales service stands out as truly commendable.',
  },
  { name: 'Khalid Jadoon', date: '1 August 2025', text: 'my personal experience with sunsparks has been wonderful. they r cheaper n more reliable than other companies. the equipment they use is no. 1 quality. love u sunsparks.' },
  { name: 'Muhammad Shaban', date: '21 June 2026', text: 'Highly recommended for reliable and cost effective solar energy solutions.' },
  { name: 'Engr Hiz Bullah Anwar', date: '30 July 2025', text: 'Highly Satisfied & appreciated the work of SuN SpArK Solar Solution.' },
  { name: 'Muhammad Amin', date: '31 January 2026', text: 'Great work sunspark Solar Solution' },
];

// Copied from the manufacturers' own datasheets on 28 December 2026: one current full-size series per brand
export const PANEL_SPECS = [
  { brand: 'Jinko', series: 'Tiger Neo 72HL4-BDV', watts: '575–600', efficiency: '23.23%', twoSided: true, size: '2278 × 1134', weight: '31.0', url: 'https://jinkosolar.eu/wp-content/uploads/2024/10/JKM575-600N-72HL4-BDV-F9-EU.pdf' },
  { brand: 'LONGi', series: 'Hi-MO 6 Explorer LR5-72HTH', watts: '565–585', efficiency: '22.6%', twoSided: false, size: '2278 × 1134', weight: '27.2', url: 'https://static.longi.com/L_Gi_LE_PM_T_PMD_059_F138_LR_5_72_HTH_565_585_M_V2_30_30_and_15_Frame_Explorer_V19_fb7474efd7.pdf' },
  { brand: 'JA Solar', series: 'DeepBlue 4.0 Pro JAM72D40/LB', watts: '595–605', efficiency: '22.9%', twoSided: true, size: '2333 × 1134', weight: '32.5', url: 'https://www.jasolar.com/uploadfile/fujian/2024/0725/70451cc6e284557.pdf' },
  { brand: 'Canadian Solar', series: 'TOPBiHiKu6 CS6W-TB-AG', watts: '575–600', efficiency: '23.2%', twoSided: true, size: '2278 × 1134', weight: '32.3', url: 'https://static.csisolar.com/wp-content/uploads/2025/05/14135803/CS-Datasheet-TOPBiHiKu6_CS6W-TB-AG_v2.1_EN.pdf' },
];

// Net billing guide. Every line comes from the NEPRA notifications in `sources`; check them again before editing.
const NEPRA = 'https://nepra.org.pk/Legislation/3-Reg/3.35%20NEPRA%20%20Prosumer%20Regulations%202026';
export const NET_BILLING = {
  checked: '28 December 2026',
  eligibility: [
    'You have a three-phase (400 V) or 11 kV connection: home, shop, factory or farm.',
    'The solar system is not larger than your sanctioned load, and not above 1 MW.',
    'Your area transformer has room. Applications stop once solar on it reaches 80% of its rating.',
  ],
  steps: [
    { title: 'Apply to your DISCO', time: '5 working days', text: 'Submit the standard form and documents to your electricity company. It must tell you within this time if anything is missing.' },
    { title: 'Technical review', time: '15 working days', text: 'The DISCO checks that your system and the local network can work together safely.' },
    { title: 'Sign the agreement', time: '7 working days', text: 'You and the DISCO sign a five-year agreement, which can be renewed.' },
    { title: 'Pay the connection charge', time: '7 + 7 working days', text: 'The DISCO sends an estimate for the meter and connection, then you have seven working days to pay it.' },
    { title: 'Meter and connection', time: '15 working days', text: 'The two-way meter is installed after payment. Net billing starts once your approval is granted.' },
  ],
  documents: [
    'NEPRA standard application form',
    'Copy of your CNIC, or the CUIN for a company',
    'Single-line diagram of the system',
    'Make, model and rating of the inverter',
    'Above 25 kW: affidavit and NEPRA fee receipt',
    'From 250 kW: load flow study',
  ],
  sources: [
    { label: 'Prosumer Regulations 2026 (SRO 251)', url: `${NEPRA}/NEPRA%20Prosumer%20Regulations%20(SRO%20251(I)2026)%2009-02-26.PDF` },
    { label: 'Fee notification (SRO 709)', url: `${NEPRA}/SRO%20709%20-%20Fee%20for%20Prosumers%2028-04-2026.PDF` },
    { label: 'August 2026 amendment (SRO 1330)', url: `${NEPRA}/SRO%201330(I)-2026%20Dated%2006-08-2026.pdf` },
  ],
};
