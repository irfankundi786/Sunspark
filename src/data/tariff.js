// Electricity rates and planning figures behind the quick estimate. Update this file when a new notification comes out;
// no rate is written anywhere else. All rates are in rupees, for HOMES. Checked 30 December 2026.
export const TARIFF = {
  checked: '30 December 2026',
  source: 'https://iesco.com.pk/tariff-guide',

  // SRO 279(I)/2026, residential A-1, the same for every DISCO. The slab a month ends in prices ALL of its units.
  // `upTo` units, `rate` per unit, `fixed` per kW of sanctioned load per month.
  slabs: [
    { upTo: 100, rate: 22.44, fixed: 275 },
    { upTo: 200, rate: 28.91, fixed: 300 },
    { upTo: 300, rate: 33.1, fixed: 350 },
    { upTo: 400, rate: 36.46, fixed: 400 },
    { upTo: 500, rate: 38.95, fixed: 500 },
    { upTo: 600, rate: 40.22, fixed: 675 },
    { upTo: 700, rate: 41.85, fixed: 675 },
    { upTo: Infinity, rate: 47.2, fixed: 675 },
  ],
  // Protected homes (200 units or less in each of the last six months) keep the benefit of the previous slab
  protectedSlabs: [{ upTo: 100, rate: 10.54, fixed: 200 }, { upTo: 200, rate: 13.01, fixed: 300 }],
  // Sanctioned load of 5 kW and above: time of use. Fixed charges are on half of the load (or the MDI, which we cannot know)
  timeOfUse: { fromKw: 5, peak: 46.85, offPeak: 34.53, fixed: 675, loadShare: 0.5, peakHours: [18, 22] },
  minimumBill: 75, // single phase

  // Added to every unit taken from the grid
  fuelAdjustment: 2.86, // SRO 2353(I)/2026, bills of December 2026 to February 2027
  quarterlyAdjustment: 1.1948, // SRO 2356(I)/2026, bills of December 2026 to February 2027
  debtSurcharge: 3.23, // "F.C. surcharge" on the bill. Protected homes do not pay it
  electricityDuty: 0, // provincial, about 1.5% where it is still charged on homes
  salesTax: 0.18, // on every line above
};

// Size = daily units / SIZING_HOURS. Lower than the 3.75 units a day that 1 kW makes on average (112.5 a month,
// see solarEstimate.js), so the system has a little to spare. Global Solar Atlas gives more for Dera Ismail Khan and Islamabad.
export const SIZING_HOURS = 3.5;

// What must keep running in a power cut
export const AC_KW = 1.5; // same as the air conditioner in the appliance list
export const BACKUP_LOADS = [
  { id: '0.5', kw: 0.5, name: 'Fans, lights and TV' },
  { id: '1', kw: 1, name: 'Fans, lights, TV and fridge' },
  { id: '2.5', kw: 1 + AC_KW, hasAc: true, name: 'One AC, fans, lights, TV and fridge' },
];
export const BACKUP_HOURS = [2, 4, 6, 8, 12];

export const DEFAULT_LOAD_KW = (units) => (units > 700 ? 5 : 3); // sanctioned load, for the fixed charges on the bill
