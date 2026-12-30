import assert from 'node:assert/strict';
import test from 'node:test';
import { TARIFF } from '../data/tariff.js';
import { averageDay, BATTERY_ROUND_TRIP, homeBill, solarPlan, wholeUnits } from './solarBill.js';
import { USABLE_BATTERY } from './solarEstimate.js';

const near = (actual, expected, within = 1) => assert.ok(Math.abs(actual - expected) <= within, `${actual} is not near ${expected}`);
const extra = TARIFF.fuelAdjustment + TARIFF.quarterlyAdjustment;

test('the slab a month ends in prices all of its units', () => {
  near(homeBill({ units: 400, loadKw: 1 }), (400 * (36.46 + extra + 3.23) + 400) * 1.18);
  assert.ok(homeBill({ units: 301, loadKw: 1 }) - homeBill({ units: 300, loadKw: 1 }) > 1000);
});

test('protected homes keep the previous slab and skip the debt surcharge', () => {
  near(homeBill({ units: 150, loadKw: 1, isProtected: true }), (100 * 10.54 + 50 * 13.01 + 150 * extra + 300) * 1.18);
  assert.equal(homeBill({ units: 250, loadKw: 1, isProtected: true }), homeBill({ units: 250, loadKw: 1 }));
});

test('5 kW and above is billed by time of use, with fixed charges on half the load', () => {
  near(homeBill({ units: 500, peakUnits: 100, loadKw: 6 }), (100 * 46.85 + 400 * 34.53 + 500 * (extra + 3.23) + 3 * 675) * 1.18);
});

const LOADS = [0.5, 1, 2.5];
const HOURS = [2, 4, 6, 8, 12];
const every = (check) => {
  for (const units of [100, 150, 400, 900, 3000]) for (const offGrid of [false, true]) for (const backupKw of LOADS) for (const backupHours of HOURS) {
    const input = { units, offGrid, backupKw, backupHours };
    check(solarPlan(input), input, JSON.stringify(input));
  }
};

test('the worked example: 400 units, 1 kW for 4 hours', () => {
  const plan = solarPlan({ units: 400 });
  assert.equal(plan.systemKw, 4); // 400 / 30 / 3.5 = 3.81
  assert.equal(plan.generation, 450);
  assert.equal(plan.batteryKwh, 5);
  assert.equal(plan.backupHours, 4);
});

test('solar, battery and grid energy all add up', () => every((plan, { units }, about) => {
  const { direct, charged, discharged, unused, grid } = plan.month;
  assert.ok(Math.abs(direct + charged + unused - plan.generation) < 1e-6, about);
  assert.ok(Math.abs(direct + discharged + grid - units) < 1e-6, about);
  assert.ok(Math.abs(discharged - charged * BATTERY_ROUND_TRIP) < 1e-3, about); // battery and inverter losses
  assert.ok(discharged / 30 <= plan.batteryKwh * USABLE_BATTERY + 1e-6, about);
}));

test('the backup choice changes the battery, not the consumption, solar size or bill before solar', () => every((plan, input, about) => {
  const other = solarPlan({ ...input, backupKw: 1, backupHours: 4 });
  for (const key of ['systemKw', 'generation', 'billNow']) assert.equal(plan[key], other[key], about);
  assert.ok(plan.batteryKwh * USABLE_BATTERY >= input.backupKw * input.backupHours - 1e-9, about);
}));

test('a hybrid battery only gives what the backup appliances use', () => every((plan, { offGrid, backupKw, backupHours }, about) => {
  if (!offGrid) assert.ok(plan.month.discharged / 30 <= backupKw * backupHours + 1e-6, about);
}));

test('a larger battery saves nothing more once the appliances or the spare solar are covered', () => {
  const day = { use: 13, backupDaily: 4, backupHours: 4 };
  const enough = averageDay({ ...day, solar: 15, batteryKwh: 5 });
  const large = averageDay({ ...day, solar: 15, batteryKwh: 40 });
  near(large.grid, enough.grid, 1e-6);
  const noSpare = averageDay({ ...day, solar: 1, batteryKwh: 40 });
  near(noSpare.discharged, 0, 1e-6);
});

test('off-grid covers every unit from solar', () => every((plan, { offGrid }, about) => {
  if (offGrid && plan.systemKw < 50) assert.ok(plan.month.grid < 0.01, `${about} ${plan.month.grid}`);
}));

test('solar never removes the whole bill', () => every((plan, input, about) => assert.ok(plan.saving < plan.billNow, about)));

test('a protected tick is ignored above 200 units', () => {
  assert.deepEqual(solarPlan({ units: 400, isProtected: true }), solarPlan({ units: 400 }));
  assert.ok(solarPlan({ units: 150, isProtected: true }).saving < solarPlan({ units: 150 }).saving);
});

test('the whole units on screen add up and count nothing twice', () => {
  for (const offGrid of [false, true]) for (const backupKw of LOADS) for (const backupHours of HOURS) for (let units = 20; units < 1500; units += 37) {
    const plan = solarPlan({ units, offGrid, backupKw, backupHours });
    const u = wholeUnits(plan, units);
    const about = JSON.stringify({ units, offGrid, backupKw, backupHours, u });
    assert.ok(Object.values(u).every((n) => Number.isInteger(n) && n >= 0), about);
    assert.equal(u.direct + u.charged + u.surplus, u.made, about);
    assert.equal(u.supplied + u.lost, u.charged, about);
    assert.equal(u.direct + u.supplied + u.remaining, u.used, about);
    near(u.saved, plan.unitsSaved, 1.01);
  }
});
