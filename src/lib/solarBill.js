import { DEFAULT_LOAD_KW, SIZING_HOURS, TARIFF } from '../data/tariff.js';
import { CHARGE_EFFICIENCY, DISCHARGE_EFFICIENCY, monthlyUnitsFrom, USABLE_BATTERY } from './solarEstimate.js';

const DAYS = 30;
const HOURS = Array.from({ length: 24 }, (_, hour) => hour);
const isPeak = (hour) => hour >= TARIFF.timeOfUse.peakHours[0] && hour < TARIFF.timeOfUse.peakHours[1];
const share = (weights) => { const total = weights.reduce((a, b) => a + b, 0); return weights.map((w) => w / total); };
// Solar rises from 6 am, is strongest at noon and ends at 6 pm
const SUN = share(HOURS.map((hour) => Math.max(0, Math.sin((Math.PI * (hour + 0.5 - 6)) / 12))));

/** Home electricity bill for a month. `peakUnits` matters only on a time-of-use meter. */
export function homeBill({ units, peakUnits = 0, loadKw, isProtected = false }) {
  const { timeOfUse } = TARIFF;
  let energy;
  let fixed;
  if (loadKw >= timeOfUse.fromKw) {
    energy = peakUnits * timeOfUse.peak + (units - peakUnits) * timeOfUse.offPeak;
    fixed = loadKw * timeOfUse.loadShare * timeOfUse.fixed;
  } else {
    const slabs = isProtected && units <= 200 ? TARIFF.protectedSlabs : TARIFF.slabs;
    const index = slabs.findIndex(({ upTo }) => units <= upTo);
    const slab = slabs[index];
    const before = slabs === TARIFF.protectedSlabs && index > 0 ? slabs[index - 1] : null;
    energy = before ? before.upTo * before.rate + (units - before.upTo) * slab.rate : units * slab.rate;
    fixed = loadKw * slab.fixed;
  }
  const perUnit = TARIFF.fuelAdjustment + TARIFF.quarterlyAdjustment + (isProtected && units <= 200 ? 0 : TARIFF.debtSurcharge);
  const variable = energy + units * perUnit;
  return Math.max(TARIFF.minimumBill, (variable * (1 + TARIFF.electricityDuty) + fixed) * (1 + TARIFF.salesTax));
}

/** Share of the solar put into the battery that comes back out to the appliances. */
export const BATTERY_ROUND_TRIP = CHARGE_EFFICIENCY * DISCHARGE_EFFICIENCY;
const BACKUP_FROM = 18; // the backup hours start at 6 pm, when solar has stopped

/**
 * One average day, hour by hour, in kWh. `use` is the whole day's consumption and never changes with the backup choice:
 * the backup appliances take their part of it in the backup hours, the rest is spread evenly over the other hours.
 * Solar feeds the home first and only what is left over charges the battery.
 * Hybrid: the battery feeds the backup appliances. Off-grid: it feeds everything solar cannot.
 */
export function averageDay({ solar, use, backupDaily, backupHours, batteryKwh = 0, offGrid = false }) {
  const backupUse = Math.min(use, backupDaily);
  const capacity = (batteryKwh * USABLE_BATTERY) / DISCHARGE_EFFICIENCY;
  let stored = 0;
  let day;
  // The battery starts each day with what the night left in it, so days are run until that no longer changes
  for (let round = 0; round < 200; round++) {
    const before = stored;
    day = { direct: 0, charged: 0, discharged: 0, unused: 0, grid: 0, peakGrid: 0 };
    for (let step = 0; step < 24; step++) {
      const hour = (step + 6) % 24;
      const onBackup = (hour - BACKUP_FROM + 24) % 24 < backupHours;
      const needed = onBackup ? backupUse / backupHours : (use - backupUse) / (24 - backupHours);
      const made = solar * SUN[hour];
      const direct = Math.min(made, needed);
      const charged = Math.min(made - direct, (capacity - stored) / CHARGE_EFFICIENCY);
      stored += charged * CHARGE_EFFICIENCY;
      const discharged = onBackup || offGrid ? Math.min(needed - direct, stored * DISCHARGE_EFFICIENCY) : 0;
      stored -= discharged / DISCHARGE_EFFICIENCY;
      const grid = needed - direct - discharged;
      day.direct += direct;
      day.charged += charged;
      day.discharged += discharged;
      day.unused += made - direct - charged;
      day.grid += grid;
      if (isPeak(hour)) day.peakGrid += grid;
    }
    if (Math.abs(stored - before) < 1e-7) break;
  }
  return day;
}

/** Battery size = energy the appliances need from it / usable share, in whole kWh. */
export const batteryFor = (kwh) => Math.ceil(kwh / USABLE_BATTERY - 1e-9);

/**
 * Everything the quick estimate shows.
 * - Solar size: from the monthly units only. Off-grid adds the battery losses, as there is no grid to make them up.
 * - Battery: appliances x hours. Off-grid it must also cover all the hours without enough sun.
 * - Units and bill: from the energy flow of an average day, never from the battery size alone.
 */
export function solarPlan({ units, offGrid = false, backupKw = 1, backupHours = 4, isProtected = false, systemKw, minKw = 1, maxKw = 50 }) {
  const daily = units / DAYS;
  const sizing = daily / SIZING_HOURS / (offGrid ? BATTERY_ROUND_TRIP : 1);
  const size = systemKw || Math.min(maxKw, Math.max(minKw, Math.ceil(sizing - 1e-9)));
  const generation = monthlyUnitsFrom(size);
  const backupDaily = backupKw * backupHours;
  const input = { solar: generation / DAYS, use: daily, backupDaily, backupHours, offGrid };
  const nightUnits = offGrid ? averageDay(input).grid : 0;
  const batteryKwh = batteryFor(Math.max(nightUnits, backupDaily));
  const day = averageDay({ ...input, batteryKwh });
  const month = Object.fromEntries(Object.entries(day).map(([key, value]) => [key, value * DAYS]));

  // Money: the grid bill for all of the units, minus the bill for the units still taken from the grid
  const home = { loadKw: DEFAULT_LOAD_KW(units), isProtected: isProtected && units <= 200 };
  const peakUnits = (units * (TARIFF.timeOfUse.peakHours[1] - TARIFF.timeOfUse.peakHours[0])) / 24;
  const billNow = homeBill({ ...home, units, peakUnits });
  const billAfter = homeBill({ ...home, units: month.grid, peakUnits: Math.min(peakUnits, month.peakGrid) });
  return {
    sizing, systemKw: size, generation, batteryKwh, month,
    nightUnits: nightUnits > backupDaily ? nightUnits : null, // set when the night decided the battery size
    backupDaily, daily, // backupDaily above daily means the bill cannot include these appliances
    backupHours: Math.floor((batteryKwh * USABLE_BATTERY) / backupKw + 1e-9),
    unitsSaved: month.direct + month.discharged, billNow, billAfter, saving: Math.max(0, billNow - billAfter),
  };
}

/**
 * The month of a plan in whole units, for showing on screen. The parts are rounded first and the totals worked out
 * from them, so every sum adds up: made = direct + charged + surplus, charged = supplied + lost, used = saved + remaining.
 */
export function wholeUnits({ month, generation }, units) {
  const used = Math.round(units);
  const made = Math.round(generation);
  const direct = Math.min(used, Math.round(month.direct));
  const supplied = Math.min(used - direct, Math.round(month.discharged));
  const charged = Math.max(supplied, Math.min(made - direct, Math.round(month.charged)));
  const saved = direct + supplied;
  return { used, made, direct, charged, supplied, lost: charged - supplied, surplus: made - direct - charged, saved, remaining: used - saved };
}
