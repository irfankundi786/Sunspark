// Facts the chatbot may use. Server-side only: this file is never sent to the browser.
// Add prices, plan sizes, warranties or statistics here ONLY once the owner has confirmed them.
export const KNOWLEDGE_BASE = {
  company: {
    name: "SunSpark Solar Solution",
    headOffice: "Al-Rasheed Market, Shop #10, Dera Ismail Khan",
    regionalOffice: "Jinnah Avenue, Blue Area, Islamabad",
    phones: ["0344-2441880", "0316 0099365"],
    whatsapp: "0344-2441880",
    email: "dik.sunspark@gmail.com"
  },
  services: [
    "Residential solar installation",
    "Commercial solar solutions",
    "Agricultural tube-well solar systems",
    "Solar chaki (flour mill) solutions",
    "Energy storage systems",
    "Repair and maintenance"
  ],
  availability: "Brands and models change. The team confirms current stock and price for each enquiry.",
  // Source: NEPRA SRO 251(I)/2026, SRO 709(I)/2026 and SRO 1330(I)/2026. Checked 28 December 2026.
  netBilling: [
    "NEPRA replaced net metering with net billing for new connections on 9 February 2026.",
    "Units taken from the grid are billed at the normal tariff. Units sent to the grid are credited at the national average energy purchase price, which NEPRA can revise. Do not quote a rate.",
    "The applicant needs a three-phase 400 V or 11 kV connection. The system cannot be larger than the sanctioned load, or 1 MW.",
    "Up to 25 kW the electricity company (DISCO) approves it. Above 25 kW NEPRA must also agree, with a one-time fee of Rs. 1,000 per kW.",
    "The agreement lasts five years and can be renewed.",
    "People with an older net-metering agreement should ask their DISCO how they are billed now."
  ],
  products: [
    "Solar inverters: iTel and RayBit, 4 kW and 6 kW",
    "Solar panels: Jinko, LONGi Hi-MO 6, JA Solar and Canadian Solar",
    "Lithium batteries",
    "Solar stands (mounting structures)",
    "Solar DC cables",
    "Solar DC circuit breakers",
    "SECO G.M infrared cooker"
  ]
};
