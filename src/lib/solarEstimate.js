// Planning assumptions, shown to the visitor beside every result.
export const SUN_HOURS_PER_DAY = 5;
export const SYSTEM_EFFICIENCY = 0.75;
const DAYS_PER_MONTH = 30;

/**
 * Rough estimate from the visitor's own electricity bill.
 * No tariff, system price or payback period is assumed.
 */
export function estimateSolar({ monthlyBill, monthlyUnits, systemKw }) {
  const generation = systemKw * SUN_HOURS_PER_DAY * SYSTEM_EFFICIENCY * DAYS_PER_MONTH;
  const unitsCovered = Math.min(generation, monthlyUnits);
  const costPerUnit = monthlyBill / monthlyUnits;
  return {
    costPerUnit,
    monthlyGeneration: Math.round(generation),
    coverage: Math.round((unitsCovered / monthlyUnits) * 100),
    monthlySavings: Math.round(unitsCovered * costPerUnit),
    annualSavings: Math.round(unitsCovered * costPerUnit * 12),
  };
}


/** Inverter headroom above the load that could run at the same moment. */
export const INVERTER_HEADROOM = 1.25;
/** Share of a lithium battery's rated energy normally used, after conversion losses. */
export const USABLE_BATTERY = 0.8;

/** Energy use of a list of { name, qty, watts, hours }. */
export function applianceUse(appliances) {
  const items = appliances
    .map(({ name, qty, watts, hours }) => ({ name, watts: qty * watts, daily: (qty * watts * hours) / 1000 }))
    .filter(({ watts }) => watts > 0);
  return {
    items,
    dailyKwh: items.reduce((sum, item) => sum + item.daily, 0),
    peakWatts: items.reduce((sum, item) => sum + item.watts, 0),
  };
}

/** Solar size that would generate what the appliances use in a day. Sizes round up to the next 0.5 kW. */
export function sizeSystem({ dailyKwh, peakWatts, panelWatts }) {
  const up = (kw) => Math.ceil(kw * 2 - 1e-9) / 2;
  const systemKw = up(dailyKwh / (SUN_HOURS_PER_DAY * SYSTEM_EFFICIENCY));
  return {
    systemKw,
    panels: Math.ceil((systemKw * 1000) / panelWatts),
    inverterKw: up((peakWatts * INVERTER_HEADROOM) / 1000),
    monthlyKwh: dailyKwh * DAYS_PER_MONTH,
  };
}

/** Monthly cost of each appliance at the visitor's own unit price, largest first. */
export function runningCost({ items, costPerUnit }) {
  const costs = items
    .map(({ name, daily }) => ({ name, cost: daily * DAYS_PER_MONTH * costPerUnit }))
    .sort((a, b) => b.cost - a.cost);
  return { costs, monthly: costs.reduce((sum, item) => sum + item.cost, 0) };
}

/** Project budget from the visitor's own quotes. Payback is null until a saving is known. */
export function projectBudget({ systemKw, pricePerWatt, battery = 0, other = 0, monthlySaving = 0 }) {
  const system = systemKw * 1000 * pricePerWatt;
  const total = system + battery + other;
  return { system, battery, other, total, paybackYears: monthlySaving > 0 ? total / (monthlySaving * 12) : null };
}

export const backupHours = ({ batteryKwh, loadWatts }) => (batteryKwh * 1000 * USABLE_BATTERY) / loadWatts;
