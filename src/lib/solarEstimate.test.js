import assert from 'node:assert/strict';
import test from 'node:test';
import { applianceUse, backupHours, estimateSolar, projectBudget, runningCost, sizeSystem } from './solarEstimate.js';

const appliances = [
  { name: 'Fan', qty: 4, watts: 75, hours: 10 }, // 3 kWh
  { name: 'AC', qty: 1, watts: 1500, hours: 6 }, // 9 kWh
  { name: 'Iron', qty: 0, watts: 1000, hours: 1 },
];

test('savings never exceed the bill', () => {
  const r = estimateSolar({ monthlyBill: 15000, monthlyUnits: 400, systemKw: 5 });
  assert.equal(r.annualSavings, 180000);
  assert.equal(r.coverage, 100);
});

test('appliances add up and unused ones are ignored', () => {
  const r = applianceUse(appliances);
  assert.equal(r.items.length, 2);
  assert.equal(r.dailyKwh, 12);
  assert.equal(r.peakWatts, 1800);
});

test('system size rounds up to the next half kilowatt', () => {
  const r = sizeSystem({ dailyKwh: 12, peakWatts: 1800, panelWatts: 550 }); // 12 / 3.75 = 3.2 kW
  assert.deepEqual(r, { systemKw: 3.5, panels: 7, inverterKw: 2.5, monthlyKwh: 360 });
  assert.equal(sizeSystem({ dailyKwh: 11.25, peakWatts: 800, panelWatts: 500 }).systemKw, 3);
});

test('running cost is sorted and totalled', () => {
  const r = runningCost({ items: applianceUse(appliances).items, costPerUnit: 50 });
  assert.deepEqual(r.costs.map((c) => c.name), ['AC', 'Fan']);
  assert.equal(r.monthly, 18000);
});

test('budget totals the quotes and gives payback only with a saving', () => {
  const quote = { systemKw: 5, pricePerWatt: 10, battery: 20000, other: 5000 };
  assert.equal(projectBudget(quote).total, 75000);
  assert.equal(projectBudget(quote).paybackYears, null);
  assert.equal(projectBudget({ ...quote, monthlySaving: 6250 }).paybackYears, 1);
});

test('battery backup uses only the usable share', () => {
  assert.equal(backupHours({ batteryKwh: 5, loadWatts: 500 }), 8);
});
