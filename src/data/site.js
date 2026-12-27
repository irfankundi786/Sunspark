// Page content. Add prices, warranties, statistics or stock claims only once the owner confirms them.

export const PHONES = [
  { label: '0344-2441880', href: 'tel:+923442441880' },
  { label: '0316 0099365', href: 'tel:+923160099365' },
];
export const EMAIL = 'dik.sunspark@gmail.com';
export const OFFICES = [
  { label: 'Head office', address: 'Al-Rasheed Market Shop#10 DIK' },
  { label: 'Regional office', address: 'Jinnah Avenue, Blue Area, Islamabad' },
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
export const PROJECTS = [
  {
    capacity: '7 kW',
    title: 'Residential solar installation',
    photos: [
      photo('1b', 'Rows of dark solar panels on a flat roof'),
      photo('1a', 'Bilal Khan Kundi standing beside an installed inverter and breaker box'),
      photo('1c', 'Tilted solar panels on a rooftop under a cloudy sky'),
    ],
  },
  {
    capacity: '5 kW',
    title: 'Residential solar installation',
    photos: [
      photo('2c', 'Installers working on a raised steel frame carrying solar panels'),
      photo('2b', 'Technician wiring three solar panels on a rooftop'),
      photo('2a', 'Wall-mounted inverter above a lithium battery'),
    ],
  },
  {
    capacity: '5.5 kW',
    title: 'Residential solar installation',
    photos: [
      photo('3c', 'Large group of blue solar panels on a rooftop'),
      photo('3b', 'View from below of panels being fixed to a raised steel frame'),
      photo('3a', 'Bilal Khan Kundi beside a wall-mounted inverter'),
    ],
  },
  {
    capacity: '7 kW',
    title: 'Residential solar installation',
    photos: [
      photo('4a', 'Technician in a yellow jacket wiring an inverter'),
      photo('4b', 'Solar panels secured upright on a cart for delivery'),
      photo('4c', 'Stack of solar panels arriving through a market street'),
    ],
  },
  {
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
    a: 'This depends on the current rules and on your electricity distribution company. The rules have changed over time, so ask us to check what applies to your connection before you choose a system size.',
  },
];
