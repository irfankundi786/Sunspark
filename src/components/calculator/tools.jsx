import React from 'react';
import { ArrowRight, BatteryCharging, MessageCircle, PiggyBank, ReceiptText, SunMedium, Wallet } from 'lucide-react';
import {
  applianceUse, backupHours, estimateSolar, INVERTER_HEADROOM, projectBudget, runningCost, sizeSystem,
  SUN_HOURS_PER_DAY, SYSTEM_EFFICIENCY, USABLE_BATTERY,
} from '../../lib/solarEstimate';
import { whatsappLink } from '../../lib/contact';
import { t } from '../../lib/i18n';
import { ApplianceList, Bars, NumberField, Result, Rows, rs, number, Slider, Waiting } from './parts';

export const MAX_KW = 50;
const kw = (n) => t('{n} kW', { n });
const rs1 = (n) => t('Rs. {n}', { n: number(n) });
const units = (n, digits) => t('{n} kWh', { n: number(n, digits) });
const SUN = { hours: SUN_HOURS_PER_DAY, percent: SYSTEM_EFFICIENCY * 100 };
const savingsOf = ({ bill, units, systemKw }) =>
  Number(units) > 0 ? estimateSolar({ monthlyBill: bill, monthlyUnits: Number(units), systemKw }) : null;

const unitCost = (s) => Number(s.costPerUnit) || savingsOf(s)?.costPerUnit || 0;

const SystemSlider = ({ s, set }) => (
  <Slider id="calc-size" label={t('Solar system size')} value={s.systemKw} display={kw(s.systemKw)} min={2} max={MAX_KW} step={1} onChange={(systemKw) => set({ systemKw })} />
);

/** Answers from the shared state that this tool's own WhatsApp message does not already contain. */
export const detailsFor = (toolId, s) => {
  const lines = [];
  if (toolId !== 'savings' && Number(s.units) > 0) lines.push(t('My monthly bill: {bill} for {units} units', { bill: rs(s.bill), units: s.units }));
  if (toolId === 'size' || toolId === 'expense') {
    const used = s.appliances.filter(({ qty, watts, hours }) => qty > 0 && watts > 0 && hours > 0);
    lines.push(t('My appliances:'), ...used.map(({ name, qty, watts, hours }) => `- ${qty} × ${t(name)} (${watts} ${t('W')}, ${hours} ${t('h/day')})`));
  }
  return lines;
};

// Each tool has a `Form` and an `Answer`. All five read and write the same state,
// so a size or saving found in one carries into the others. Tools with a long form also
// have a `summary`, which stays in view on phones while the answer is further down.
export const TOOLS = [
  {
    id: 'savings',
    label: 'Savings',
    icon: PiggyBank,
    intro: 'What could solar take off your bill?',
    how: () => [
      t('Your cost per unit is your bill divided by the units on it.'),
      t('Units generated are the system size in kW × {hours} sun hours × {percent}% × 30 days.', SUN),
      t('The saving is the units solar covers, up to your own use, at your cost per unit.'),
    ],
    Form: ({ s, set }) => (
      <>
        <Slider id="calc-bill" label={t('Monthly bill')} value={s.bill} display={rs(s.bill)} min={5000} max={200000} step={1000} onChange={(bill) => set({ bill })} />
        <NumberField id="calc-units" label={t('Units used that month')} unit={t('units')} value={s.units} onChange={(units) => set({ units })} hint={t('Printed on your electricity bill.')} />
        <SystemSlider s={s} set={set} />
      </>
    ),
    Answer: ({ s, open }) => {
      const r = savingsOf(s);
      if (!r) return <Waiting icon={PiggyBank} title={t('Add your units to see the saving')}>{t('The estimate uses your own cost per unit, so have your latest bill ready.')}
          <a href={whatsappLink(t('Hi! My monthly bill is about {bill}. I would like advice on a solar system.', { bill: rs(s.bill) }))} target="_blank" rel="noopener noreferrer" className="btn-glass mt-6 px-6 py-3"><MessageCircle className="w-5 h-5" aria-hidden="true" /> {t('No bill with you? Ask on WhatsApp')}</a>
        </Waiting>;
      const rows = [
        [t('Savings per month'), rs(r.monthlySavings)],
        [t('Units generated per month'), units(r.monthlyGeneration, 0)],
        [t('Share of your units covered'), `${r.coverage}%`],
        [t('Your cost per unit'), rs1(r.costPerUnit)],
      ];
      return (
        <Result
          share={rows} label={t('Estimated savings per year')} value={r.annualSavings} format={rs}
          note={t('Rough estimate, not a guarantee. It assumes {hours} sun hours a day, {percent}% system efficiency, and that you use the solar units yourself. Units sent to the grid earn less under net billing. Fixed charges, taxes, shade and season will also change the result.', SUN)}
          ask={t('Hi! My monthly bill is {bill} for {units} units. I would like advice on a {size} solar system.', { bill: rs(s.bill), units: s.units, size: kw(s.systemKw) })}
          action={<button type="button" onClick={() => open('budget')} className="btn-glass px-6 py-3">{t('Plan the budget')} <ArrowRight className="w-4 h-4" aria-hidden="true" /></button>}
        >
          <Rows rows={rows} />
        </Result>
      );
    },
  },
  {
    id: 'size',
    label: 'System size',
    icon: SunMedium,
    intro: 'How big a system do your appliances need?',
    how: () => [
      t('Daily use is quantity × watts × hours, added up for every appliance.'),
      t('Solar size is daily use ÷ {hours} sun hours ÷ {percent}%, rounded up to the next 0.5 kW.', SUN),
      t('Panels are the solar size divided by the watts of one panel, rounded up.'),
    ],
    summary: (s) => {
      const use = applianceUse(s.appliances);
      return use.dailyKwh ? t('{size} system', { size: kw(number(sizeSystem({ ...use, panelWatts: s.panelWatts }).systemKw)) }) : null;
    },
    Form: ({ s, set }) => (
      <>
        <ApplianceList appliances={s.appliances} setAppliances={(appliances) => set({ appliances })} />
        <Slider id="calc-panel" label={t('Power of one panel')} value={s.panelWatts} display={t('{n} W', { n: s.panelWatts })} min={400} max={720} step={5} onChange={(panelWatts) => set({ panelWatts })} />
      </>
    ),
    Answer: ({ s, set, open }) => {
      const use = applianceUse(s.appliances);
      if (!use.dailyKwh) return <Waiting icon={SunMedium} title={t('Add an appliance to begin')}>{t('Use the plus buttons to list what you run on a normal day.')}</Waiting>;
      const r = sizeSystem({ ...use, panelWatts: s.panelWatts });
      const usable = Math.min(MAX_KW, Math.max(2, Math.ceil(r.systemKw)));
      const rows = [
        [t('Panels of {n} W', { n: s.panelWatts }), r.panels],
        [t('Inverter, at least'), kw(number(r.inverterKw))],
        [t('Your use per day'), units(use.dailyKwh)],
        [t('Your use per month'), units(r.monthlyKwh, 0)],
      ];
      return (
        <Result
          share={rows} label={t('Suggested solar size')} value={r.systemKw * 10} format={(n) => kw(number(n / 10))}
          note={t('A starting point for a site survey. It assumes {hours} sun hours a day and {percent}% system efficiency. The inverter figure covers everything running at once plus {spare}%. Motors draw more when they start and may need a larger one.', { ...SUN, spare: Math.round((INVERTER_HEADROOM - 1) * 100) })}
          ask={t('Hi! I worked out the solar system size for my appliances on your website. Please advise me.')}
          action={<button type="button" onClick={() => { set({ systemKw: usable }); open('budget'); }} className="btn-glass px-6 py-3">{t('Budget for {size}', { size: kw(usable) })} <ArrowRight className="w-4 h-4" aria-hidden="true" /></button>}
        >
          <Rows rows={rows} />
        </Result>
      );
    },
  },
  {
    id: 'expense',
    label: 'Running cost',
    icon: ReceiptText,
    intro: 'Which appliances make up your electricity expense?',
    how: () => [
      t('Monthly cost is quantity × watts × hours × 30 days ÷ 1,000 × your cost per unit.'),
      t('The bars show the six most expensive appliances.'),
    ],
    summary: (s) => {
      const costPerUnit = unitCost(s);
      const { items } = applianceUse(s.appliances);
      return costPerUnit > 0 && items.length ? t('{amount} a month', { amount: rs(runningCost({ items, costPerUnit }).monthly) }) : null;
    },
    Form: ({ s, set }) => (
      <>
        <NumberField id="calc-rate" label={t('Your cost per unit')} unit={t('Rs.')} value={s.costPerUnit} onChange={(costPerUnit) => set({ costPerUnit })} placeholder={savingsOf(s) ? number(savingsOf(s).costPerUnit) : ''} hint={t('Divide your bill by the units on it. If you filled in the savings calculator, we use that figure.')} />
        <ApplianceList appliances={s.appliances} setAppliances={(appliances) => set({ appliances })} />
      </>
    ),
    Answer: ({ s, open }) => {
      const costPerUnit = unitCost(s);
      const { items } = applianceUse(s.appliances);
      if (!(costPerUnit > 0) || !items.length) return <Waiting icon={ReceiptText} title={t('Add your cost per unit')}>{t('Then you can see what each appliance adds to the bill every month.')}</Waiting>;
      const r = runningCost({ items, costPerUnit });
      const bars = r.costs.slice(0, 6).map(({ name, cost }) => ({ name, value: cost }));
      return (
        <Result
          share={bars.map(({ name, value: cost }) => [t(name), rs(cost)])} label={t('Electricity expense per month')} value={Math.round(r.monthly)} format={rs}
          note={t('Based on the watts and hours you entered. Taxes, fixed charges and peak-hour rates are only included if they are in your cost per unit.')}
          ask={t('Hi! This is what my appliances cost me to run. Can solar reduce it?')}
          action={<button type="button" onClick={() => open('size')} className="btn-glass px-6 py-3">{t('Find my system size')} <ArrowRight className="w-4 h-4" aria-hidden="true" /></button>}
        >
          <Bars items={bars} format={rs} />
        </Result>
      );
    },
  },
  {
    id: 'budget',
    label: 'Budget',
    icon: Wallet,
    intro: 'What will the whole project cost, and when does it pay back?',
    how: () => [
      t('System cost is the size in watts × your quoted price per watt.'),
      t('The battery and other costs are added to it.'),
      t('Simple payback is the total divided by a year of savings.'),
    ],
    Form: ({ s, set }) => (
      <>
        <SystemSlider s={s} set={set} />
        <NumberField
          id="calc-price" label={t('Quoted price per watt')} unit={t('Rs.')} value={s.pricePerWatt} onChange={(pricePerWatt) => set({ pricePerWatt })}
          hint={<>{t('No quote yet?')} <a href={whatsappLink(t("Hi! What is today's price per watt for a {size} solar system, and what does it include?", { size: kw(s.systemKw) }))} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline underline-offset-4">{t("Ask for today's price")}</a>.</>}
        />
        <div className="grid sm:grid-cols-2 gap-5">
          <NumberField id="calc-battery" label={t('Battery')} optional unit={t('Rs.')} value={s.batteryCost} onChange={(batteryCost) => set({ batteryCost })} />
          <NumberField id="calc-other" label={t('Other costs')} optional unit={t('Rs.')} value={s.otherCost} onChange={(otherCost) => set({ otherCost })} />
        </div>
        <NumberField
          id="calc-saving" label={t('Monthly saving')} optional unit={t('Rs.')} value={s.monthlySaving} onChange={(monthlySaving) => set({ monthlySaving })}
          placeholder={savingsOf(s) ? number(savingsOf(s).monthlySavings, 0) : ''} hint={t('Used for payback. Filled from the savings calculator if you used it.')}
        />
      </>
    ),
    Answer: ({ s, open }) => {
      if (!(Number(s.pricePerWatt) > 0)) return <Waiting icon={Wallet} title={t('Add a price per watt')}>{t('Prices change often, so this tool uses your quote and never guesses one.')}</Waiting>;
      const monthlySaving = Number(s.monthlySaving) || savingsOf(s)?.monthlySavings || 0;
      const r = projectBudget({ systemKw: s.systemKw, pricePerWatt: Number(s.pricePerWatt), battery: Number(s.batteryCost) || 0, other: Number(s.otherCost) || 0, monthlySaving });
      const parts = [{ name: t('{size} system', { size: kw(s.systemKw) }), value: r.system }, { name: 'Battery', value: r.battery }, { name: 'Other costs', value: r.other }].filter(({ value }) => value > 0);
      const payback = r.paybackYears ? [[t('Saving per month'), rs(monthlySaving)], [t('Simple payback'), t('{n} years', { n: number(r.paybackYears) })]] : [];
      return (
        <Result
          share={[...parts.map(({ name, value }) => [t(name), rs(value)]), ...payback]} label={t('Estimated project budget')} value={Math.round(r.total)} format={rs}
          note={t('Made only from the figures you entered. Check what your quoted price includes, such as the structure, wiring, inverter and net-metering. Payback assumes the saving stays the same every year.')}
          ask={t('Hi! I am planning a solar system with this budget. Can you send me a quote?')}
          action={!monthlySaving && <button type="button" onClick={() => open('savings')} className="btn-glass px-6 py-3">{t('Work out my saving')} <ArrowRight className="w-4 h-4" aria-hidden="true" /></button>}
        >
          <Bars items={parts} format={rs} />
          {payback.length > 0 && <div className="mt-6"><Rows rows={payback} /></div>}
        </Result>
      );
    },
  },
  {
    id: 'backup',
    label: 'Battery backup',
    icon: BatteryCharging,
    intro: 'How long will a battery last in load shedding?',
    how: () => [
      t('Usable energy is the battery size × {percent}%.', { percent: USABLE_BATTERY * 100 }),
      t('Backup time is the usable energy divided by the load.'),
    ],
    Form: ({ s, set }) => (
      <>
        <Slider id="calc-kwh" label={t('Battery size')} value={s.batteryKwh} display={t('{n} kWh', { n: number(s.batteryKwh) })} min={1} max={30} step={0.5} onChange={(batteryKwh) => set({ batteryKwh })} />
        <Slider id="calc-load" label={t('Load during the power cut')} value={s.loadWatts} display={t('{n} W', { n: number(s.loadWatts, 0) })} min={100} max={5000} step={50} onChange={(loadWatts) => set({ loadWatts })} />
        <p className="text-on-surface-variant leading-relaxed">{t("To find a battery's size in kWh, multiply its volts by its amp-hours and divide by 1,000. A 25.6 V 100 Ah battery is about 2.6 kWh.")}</p>
      </>
    ),
    Answer: ({ s }) => {
      const hours = backupHours(s);
      const rows = [
        [t('Battery size'), units(s.batteryKwh)],
        [t('Usable energy'), units(s.batteryKwh * USABLE_BATTERY)],
        [t('Load'), t('{n} W', { n: number(s.loadWatts, 0) })],
      ];
      return (
        <Result
          share={rows} label={t('Estimated backup time')} value={Math.round(hours * 60)} format={(m) => t('{h} h {m} min', { h: Math.floor(m / 60), m: m % 60 })}
          note={t('Assumes {percent}% of the rated energy is usable, a full battery and no sun. Age, temperature and motors starting up will shorten it.', { percent: USABLE_BATTERY * 100 })}
          ask={t('Hi! I need battery backup. What do you suggest?')}
        >
          <Rows rows={rows} />
        </Result>
      );
    },
  },
];
