import React from 'react';
import { ArrowRight, BatteryCharging, PiggyBank, ReceiptText, SunMedium, Wallet } from 'lucide-react';
import {
  applianceUse, backupHours, estimateSolar, INVERTER_HEADROOM, projectBudget, runningCost, sizeSystem,
  SUN_HOURS_PER_DAY, SYSTEM_EFFICIENCY, USABLE_BATTERY,
} from '../../lib/solarEstimate';
import { whatsappLink } from '../../lib/contact';
import { ApplianceList, Bars, NumberField, Result, Rows, rs, number, Slider, Waiting } from './parts';

export const MAX_KW = 50;
const savingsOf = ({ bill, units, systemKw }) =>
  Number(units) > 0 ? estimateSolar({ monthlyBill: bill, monthlyUnits: Number(units), systemKw }) : null;

const unitCost = (s) => Number(s.costPerUnit) || savingsOf(s)?.costPerUnit || 0;

const SystemSlider = ({ s, set }) => (
  <Slider id="calc-size" label="Solar system size" value={s.systemKw} display={`${s.systemKw} kW`} min={2} max={MAX_KW} step={1} onChange={(systemKw) => set({ systemKw })} />
);

// Each tool has a `Form` and an `Answer`. All five read and write the same state,
// so a size or saving found in one carries into the others. Tools with a long form also
// have a `summary`, which stays in view on phones while the answer is further down.
export const TOOLS = [
  {
    id: 'savings',
    label: 'Savings',
    icon: PiggyBank,
    intro: 'What could solar take off your bill?',
    how: [
      'Your cost per unit is your bill divided by the units on it.',
      `Units generated are the system size in kW × ${SUN_HOURS_PER_DAY} sun hours × ${SYSTEM_EFFICIENCY * 100}% × 30 days.`,
      'The saving is the units solar covers, up to your own use, at your cost per unit.',
    ],
    Form: ({ s, set }) => (
      <>
        <Slider id="calc-bill" label="Monthly bill" value={s.bill} display={rs(s.bill)} min={5000} max={200000} step={1000} onChange={(bill) => set({ bill })} />
        <NumberField id="calc-units" label="Units used that month" unit="kWh" value={s.units} onChange={(units) => set({ units })} hint="Printed on your electricity bill." />
        <SystemSlider s={s} set={set} />
      </>
    ),
    Answer: ({ s, open }) => {
      const r = savingsOf(s);
      if (!r) return <Waiting icon={PiggyBank} title="Add your units to see the saving">The estimate uses your own cost per unit, so have your latest bill ready.</Waiting>;
      return (
        <Result
          label="Estimated savings per year" value={r.annualSavings} format={rs}
          note={`Rough estimate, not a guarantee. It assumes ${SUN_HOURS_PER_DAY} sun hours a day, ${SYSTEM_EFFICIENCY * 100}% system efficiency, and that you use or get full credit for the solar units. Fixed charges, taxes, net-metering rules, shade and season will change the result.`}
          ask={`Hi! My monthly bill is ${rs(s.bill)} for ${s.units} units. I would like advice on a ${s.systemKw} kW solar system.`}
          action={<button type="button" onClick={() => open('budget')} className="btn-solar px-6 py-3">Plan the budget <ArrowRight className="w-4 h-4" aria-hidden="true" /></button>}
        >
          <Rows rows={[
            ['Savings per month', rs(r.monthlySavings)],
            ['Units generated per month', `${number(r.monthlyGeneration, 0)} kWh`],
            ['Share of your units covered', `${r.coverage}%`],
            ['Your cost per unit', `Rs. ${number(r.costPerUnit)}`],
          ]} />
        </Result>
      );
    },
  },
  {
    id: 'size',
    label: 'System size',
    icon: SunMedium,
    intro: 'How big a system do your appliances need?',
    how: [
      'Daily use is quantity × watts × hours, added up for every appliance.',
      `Solar size is daily use ÷ ${SUN_HOURS_PER_DAY} sun hours ÷ ${SYSTEM_EFFICIENCY * 100}%, rounded up to the next 0.5 kW.`,
      'Panels are the solar size divided by the watts of one panel, rounded up.',
    ],
    summary: (s) => {
      const use = applianceUse(s.appliances);
      return use.dailyKwh ? `${number(sizeSystem({ ...use, panelWatts: s.panelWatts }).systemKw)} kW system` : null;
    },
    Form: ({ s, set }) => (
      <>
        <ApplianceList appliances={s.appliances} setAppliances={(appliances) => set({ appliances })} />
        <Slider id="calc-panel" label="Power of one panel" value={s.panelWatts} display={`${s.panelWatts} W`} min={400} max={720} step={5} onChange={(panelWatts) => set({ panelWatts })} />
      </>
    ),
    Answer: ({ s, set, open }) => {
      const use = applianceUse(s.appliances);
      if (!use.dailyKwh) return <Waiting icon={SunMedium} title="Add an appliance to begin">Use the plus buttons to list what you run on a normal day.</Waiting>;
      const r = sizeSystem({ ...use, panelWatts: s.panelWatts });
      const usable = Math.min(MAX_KW, Math.max(2, Math.ceil(r.systemKw)));
      return (
        <Result
          label="Suggested solar size" value={r.systemKw * 10} format={(n) => `${number(n / 10)} kW`}
          note={`A starting point for a site survey. It assumes ${SUN_HOURS_PER_DAY} sun hours a day and ${SYSTEM_EFFICIENCY * 100}% system efficiency. The inverter figure covers everything running at once plus ${Math.round((INVERTER_HEADROOM - 1) * 100)}%. Motors draw more when they start and may need a larger one.`}
          ask={`Hi! My appliances use about ${number(use.dailyKwh)} kWh a day. I would like advice on a ${number(r.systemKw)} kW solar system.`}
          action={<button type="button" onClick={() => { set({ systemKw: usable }); open('budget'); }} className="btn-solar px-6 py-3">Budget for {usable} kW <ArrowRight className="w-4 h-4" aria-hidden="true" /></button>}
        >
          <Rows rows={[
            [`Panels of ${s.panelWatts} W`, r.panels],
            ['Inverter, at least', `${number(r.inverterKw)} kW`],
            ['Your use per day', `${number(use.dailyKwh)} kWh`],
            ['Your use per month', `${number(r.monthlyKwh, 0)} kWh`],
          ]} />
        </Result>
      );
    },
  },
  {
    id: 'expense',
    label: 'Running cost',
    icon: ReceiptText,
    intro: 'Which appliances make up your electricity expense?',
    how: [
      'Monthly cost is quantity × watts × hours × 30 days ÷ 1,000 × your cost per unit.',
      'The bars show the six most expensive appliances.',
    ],
    summary: (s) => {
      const costPerUnit = unitCost(s);
      const { items } = applianceUse(s.appliances);
      return costPerUnit > 0 && items.length ? `${rs(runningCost({ items, costPerUnit }).monthly)} a month` : null;
    },
    Form: ({ s, set }) => (
      <>
        <NumberField id="calc-rate" label="Your cost per unit" unit="Rs." value={s.costPerUnit} onChange={(costPerUnit) => set({ costPerUnit })} placeholder={savingsOf(s) ? number(savingsOf(s).costPerUnit) : ''} hint="Divide your bill by the units on it. If you filled in the savings calculator, we use that figure." />
        <ApplianceList appliances={s.appliances} setAppliances={(appliances) => set({ appliances })} />
      </>
    ),
    Answer: ({ s, open }) => {
      const costPerUnit = unitCost(s);
      const { items } = applianceUse(s.appliances);
      if (!(costPerUnit > 0) || !items.length) return <Waiting icon={ReceiptText} title="Add your cost per unit">Then you can see what each appliance adds to the bill every month.</Waiting>;
      const r = runningCost({ items, costPerUnit });
      return (
        <Result
          label="Electricity expense per month" value={Math.round(r.monthly)} format={rs}
          note="Based on the watts and hours you entered. Taxes, fixed charges and peak-hour rates are only included if they are in your cost per unit."
          ask={`Hi! My appliances cost me about ${rs(r.monthly)} a month to run. Can solar reduce this?`}
          action={<button type="button" onClick={() => open('size')} className="btn-solar px-6 py-3">Find my system size <ArrowRight className="w-4 h-4" aria-hidden="true" /></button>}
        >
          <Bars items={r.costs.slice(0, 6).map(({ name, cost }) => ({ name, value: cost }))} format={rs} />
        </Result>
      );
    },
  },
  {
    id: 'budget',
    label: 'Budget',
    icon: Wallet,
    intro: 'What will the whole project cost, and when does it pay back?',
    how: [
      'System cost is the size in watts × your quoted price per watt.',
      'The battery and other costs are added to it.',
      'Simple payback is the total divided by a year of savings.',
    ],
    Form: ({ s, set }) => (
      <>
        <SystemSlider s={s} set={set} />
        <NumberField
          id="calc-price" label="Quoted price per watt" unit="Rs." value={s.pricePerWatt} onChange={(pricePerWatt) => set({ pricePerWatt })}
          hint={<>No quote yet? <a href={whatsappLink(`Hi! What is today's price per watt for a ${s.systemKw} kW solar system, and what does it include?`)} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline underline-offset-4">Ask for today's price</a>.</>}
        />
        <div className="grid sm:grid-cols-2 gap-5">
          <NumberField id="calc-battery" label="Battery" optional unit="Rs." value={s.batteryCost} onChange={(batteryCost) => set({ batteryCost })} />
          <NumberField id="calc-other" label="Other costs" optional unit="Rs." value={s.otherCost} onChange={(otherCost) => set({ otherCost })} />
        </div>
        <NumberField
          id="calc-saving" label="Monthly saving" optional unit="Rs." value={s.monthlySaving} onChange={(monthlySaving) => set({ monthlySaving })}
          placeholder={savingsOf(s) ? number(savingsOf(s).monthlySavings, 0) : ''} hint="Used for payback. Filled from the savings calculator if you used it."
        />
      </>
    ),
    Answer: ({ s, open }) => {
      if (!(Number(s.pricePerWatt) > 0)) return <Waiting icon={Wallet} title="Add a price per watt">Prices change often, so this tool uses your quote and never guesses one.</Waiting>;
      const monthlySaving = Number(s.monthlySaving) || savingsOf(s)?.monthlySavings || 0;
      const r = projectBudget({ systemKw: s.systemKw, pricePerWatt: Number(s.pricePerWatt), battery: Number(s.batteryCost) || 0, other: Number(s.otherCost) || 0, monthlySaving });
      const parts = [{ name: `${s.systemKw} kW system`, value: r.system }, { name: 'Battery', value: r.battery }, { name: 'Other costs', value: r.other }].filter(({ value }) => value > 0);
      return (
        <Result
          label="Estimated project budget" value={Math.round(r.total)} format={rs}
          note="Made only from the figures you entered. Check what your quoted price includes, such as the structure, wiring, inverter and net-metering. Payback assumes the saving stays the same every year."
          ask={`Hi! I am planning a ${s.systemKw} kW solar system with a budget of about ${rs(r.total)}. Can you send me a quote?`}
          action={!monthlySaving && <button type="button" onClick={() => open('savings')} className="btn-solar px-6 py-3">Work out my saving <ArrowRight className="w-4 h-4" aria-hidden="true" /></button>}
        >
          <Bars items={parts} format={rs} />
          {r.paybackYears && <div className="mt-6"><Rows rows={[['Saving per month', rs(monthlySaving)], ['Simple payback', `${number(r.paybackYears)} years`]]} /></div>}
        </Result>
      );
    },
  },
  {
    id: 'backup',
    label: 'Battery backup',
    icon: BatteryCharging,
    intro: 'How long will a battery last in load shedding?',
    how: [
      `Usable energy is the battery size × ${USABLE_BATTERY * 100}%.`,
      'Backup time is the usable energy divided by the load.',
    ],
    Form: ({ s, set }) => (
      <>
        <Slider id="calc-kwh" label="Battery size" value={s.batteryKwh} display={`${number(s.batteryKwh)} kWh`} min={1} max={30} step={0.5} onChange={(batteryKwh) => set({ batteryKwh })} />
        <Slider id="calc-load" label="Load during the power cut" value={s.loadWatts} display={`${number(s.loadWatts, 0)} W`} min={100} max={5000} step={50} onChange={(loadWatts) => set({ loadWatts })} />
        <p className="text-on-surface-variant leading-relaxed">To find a battery's size in kWh, multiply its volts by its amp-hours and divide by 1,000. A 25.6 V 100 Ah battery is about 2.6 kWh.</p>
      </>
    ),
    Answer: ({ s }) => {
      const hours = backupHours(s);
      return (
        <Result
          label="Estimated backup time" value={Math.round(hours * 60)} format={(m) => `${Math.floor(m / 60)} h ${m % 60} min`}
          note={`Assumes ${USABLE_BATTERY * 100}% of the rated energy is usable, a full battery and no sun. Age, temperature and motors starting up will shorten it.`}
          ask={`Hi! I need battery backup for a load of ${s.loadWatts} W. What do you suggest?`}
        >
          <Rows rows={[['Usable energy', `${number(s.batteryKwh * USABLE_BATTERY)} kWh`], ['Load', `${number(s.loadWatts, 0)} W`]]} />
        </Result>
      );
    },
  },
];
