import React from 'react';
import { ArrowRight, BatteryCharging, MessageCircle, PiggyBank, ReceiptText, SunMedium, Wallet } from 'lucide-react';
import {
  applianceUse, backupHours, INVERTER_HEADROOM, monthlyUnitsFrom, projectBudget, runningCost, sizeSystem,
  SUN_HOURS_PER_DAY, SYSTEM_EFFICIENCY, USABLE_BATTERY,
} from '../../lib/solarEstimate';
import { BATTERY_ROUND_TRIP, homeBill, solarPlan, wholeUnits } from '../../lib/solarBill';
import { PRICE_PER_WATT } from '../../data/site';
import { AC_KW, BACKUP_HOURS, BACKUP_LOADS, DEFAULT_LOAD_KW, SIZING_HOURS, TARIFF } from '../../data/tariff';
import { whatsappLink } from '../../lib/contact';
import { quoteMessage } from '../../lib/quote';
import { t } from '../../lib/i18n';
import { ApplianceList, Bars, CheckField, Choices, kw, NumberField, SelectField, Result, Rows, rs, number, Slider, Waiting } from './parts';
import { Working } from './Working';

const MIN_KW = 1;
export const MAX_KW = 50;
const rs1 = (n) => t('Rs. {n}', { n: number(n) });
const units = (n, digits) => t('{n} kWh', { n: number(n, digits) });
const SUN = { hours: SUN_HOURS_PER_DAY, percent: SYSTEM_EFFICIENCY * 100 };
const wantsAc = (s) => Boolean(BACKUP_LOADS.find(({ id }) => id === s.backup).hasAc);
const planOf = (s, systemKw) => solarPlan({
  units: Number(s.units), offGrid: s.type === 'offgrid', backupKw: Number(s.backup), backupHours: Number(s.hours), isProtected: s.isProtected, systemKw, minKw: MIN_KW, maxKw: MAX_KW,
});
const near = (n) => Math.round(n / 100) * 100; // an estimate, so no false precision
/** Rounded first and then subtracted, so before - after = saving on screen too. */
const billsOf = (r) => ({ before: near(r.billNow), after: near(r.billAfter), saving: Math.max(0, near(r.billNow) - near(r.billAfter)) });
const planNotes = () => [
  t('We assume the things you chose run on the battery from 6 pm, and your other units are spread evenly over the day.'),
  t("Money saved is your WAPDA bill before solar minus the bill after it, at today's home rates with taxes and fixed charges."),
  <>{t('Rates checked on {date}.', { date: t(TARIFF.checked) })} <a href={TARIFF.source} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline underline-offset-4">{t('See the official rates')}</a></>,
];
const likelySaving = (s) => (Number(s.units) > 0 ? Math.round(planOf(s, s.systemKw).saving) : 0);
/** Cost of a unit at today's home rates, for the units in the quick estimate. */
const officialRate = (s) => { const n = Number(s.units); return n > 0 ? homeBill({ units: n, loadKw: DEFAULT_LOAD_KW(n), isProtected: s.isProtected, peakUnits: n / 6 }) / n : 0; };
const unitCost = (s) => Number(s.costPerUnit) || officialRate(s);

const SystemSlider = ({ s, set }) => (
  <Slider id="calc-size" label={t('Solar system size')} value={s.systemKw} display={kw(s.systemKw)} min={MIN_KW} max={MAX_KW} step={1} onChange={(systemKw) => set({ systemKw })} />
);

/** Answers from the shared state that this tool's own WhatsApp message does not already contain. */
export const detailsFor = (toolId, s) => {
  const lines = [];
  if (toolId !== 'savings' && Number(s.units) > 0) lines.push(t('I use {units} units a month', { units: s.units }));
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
    label: 'Quick estimate',
    icon: PiggyBank,
    intro: 'Find the right solar system in one click',
    how: () => [
      t('Solar size = your units ÷ 30 days ÷ {hours}, rounded up.', { hours: SIZING_HOURS }),
      t('Off-grid solar is larger, because {percent}% of what goes into a battery is lost.', { percent: Math.round((1 - BATTERY_ROUND_TRIP) * 100) }),
      t('Panels = solar size ÷ power of one panel, rounded up.'),
      t('Electricity made = solar size × {units} units a month.', { units: monthlyUnitsFrom(1) }),
      t('Battery = what you run × hours ÷ {percent}%. An off-grid battery must also last a whole night.', { percent: USABLE_BATTERY * 100 }),
      ...planNotes(),
    ],
    // Replaces `how` once there is an answer
    Working: ({ s }) => { const r = planOf(s); return <Working s={s} r={r} bills={billsOf(r)} notes={planNotes()} />; },
    Form: ({ s, set, showAnswer, open }) => {
      // A new choice hides the old answer, so the two can never disagree
      const change = (key) => (value) => set({ [key]: value, estimated: false });
      return (
        <form
          className="space-y-7"
          onSubmit={(e) => {
            e.preventDefault();
            set({ systemKw: planOf(s).systemKw, batteryKwh: Math.min(30, planOf(s).batteryKwh), estimated: true });
            showAnswer();
          }}
        >
          <div>
            <NumberField id="calc-units" label={t('1. How many units do you use in a month?')} unit={t('units')} required min="1" value={s.units} onChange={change('units')} hint={t('Printed on your electricity bill.')} />
            <button type="button" onClick={() => open('size')} className="min-h-11 text-start font-semibold text-primary underline underline-offset-4">{t('No bill? Count your appliances instead')}</button>
          </div>
          {Number(s.units) > 0 && Number(s.units) <= 200 && (
            <CheckField id="calc-protected" label={t('My bill says "Protected"')} hint={t('For homes that used 200 units or less in each of the last six months.')} checked={s.isProtected} onChange={change('isProtected')} />
          )}
          <Choices
            legend={t('2. Which system do you want?')} name="calc-type" value={s.type} onChange={change('type')}
            options={[
              { id: 'hybrid', title: t('Hybrid'), text: t('Solar, battery and WAPDA together') },
              { id: 'offgrid', title: t('Off-grid'), text: t('Solar and battery only, without WAPDA') },
            ]}
          />
          <SelectField id="calc-backup" label={t('3. What must run when WAPDA or the sun is off?')} value={s.backup} onChange={change('backup')} options={BACKUP_LOADS.map(({ id, name }) => [id, t(name)])} />
          <SelectField id="calc-hours" label={t('4. For how many hours a day?')} value={s.hours} onChange={change('hours')} options={BACKUP_HOURS.map((n) => [String(n), t('{n} hours', { n })])} />
          {wantsAc(s) && <p className="-mt-3 text-sm text-on-surface-variant leading-relaxed">{t('AC not in this bill, or a winter bill? Add about {n} units in box 1.', { n: number(AC_KW * Number(s.hours) * 30, 0) })}</p>}
          <button type="submit" className="btn-solar w-full min-h-15 text-lg rounded-xl!"><SunMedium className="w-5 h-5" aria-hidden="true" /> {t('Show my solar system')}</button>
        </form>
      );
    },
    Answer: ({ s }) => {
      if (!s.estimated) return <Waiting icon={SunMedium} title={t('Your answer appears here')}>{t('Type your units, then press the yellow button.')}
          <a href={whatsappLink(t('Hi! I would like advice on a solar system for my property.'))} target="_blank" rel="noopener noreferrer" className="btn-glass mt-6 px-6 py-3"><MessageCircle className="w-5 h-5" aria-hidden="true" /> {t('No bill with you? Ask on WhatsApp')}</a>
        </Waiting>;
      const offGrid = s.type === 'offgrid';
      const r = planOf(s);
      const used = Number(s.units);
      const watts = r.systemKw * 1000;
      const { before, after, saving } = billsOf(r);
      const type = offGrid ? t('Off-grid') : t('Hybrid');
      const load = t(BACKUP_LOADS.find(({ id }) => id === s.backup).name);
      const price = PRICE_PER_WATT && t('{low} to {high}', { low: rs(watts * PRICE_PER_WATT.min), high: rs(watts * PRICE_PER_WATT.max) });
      const cards = [
        [t('Solar panels'), number(Math.ceil(watts / s.panelWatts), 0), t('{n} W each', { n: s.panelWatts })],
        [t('Electricity made'), number(r.generation, 0), t('units a month')],
        [t('Units you save'), number(wholeUnits(r, used).saved, 0), t('of your {n} units a month', { n: number(used, 0) })],
        [t('Battery'), t('{n} kWh', { n: number(r.batteryKwh, 0) }), t('Runs for about {n} hours', { n: r.backupHours })],
      ];
      const money = offGrid
        ? [[t('The same units from WAPDA would cost about'), t('{amount} a month', { amount: rs(before) })]]
        : [
          [t('You could save about'), t('{amount} a month', { amount: rs(saving) })],
          [t('In one year, about'), rs(saving * 12)],
          [t('WAPDA bill before solar, about'), rs(before)],
          [t('WAPDA bill after solar, about'), rs(after)],
        ];
      return (
        <Result
          quote={(contact) => quoteMessage({ ...contact, offGrid, plan: r, u: wholeUnits(r, used), bills: { before, after, saving }, panelWatts: s.panelWatts, hours: s.hours, appliances: BACKUP_LOADS.find(({ id }) => id === s.backup).name, price })}
          label={t('{type} solar system you need', { type })} value={r.systemKw} format={kw} send={t('Get my free quotation')}
          note={offGrid
            ? t('A rough estimate for homes, not a guarantee. In winter and on cloudy days an off-grid home must use less or have another source.')
            : t('A rough estimate for homes, not a guarantee. It changes with the weather, your rates and when you use electricity.')}
        >
          <ul className="grid grid-cols-2 gap-3">
            {cards.map(([name, value, text]) => (
              <li key={name} className="rounded-2xl bg-white/10 p-4">
                <span className="block text-white/80">{name}</span>
                <span className="block mt-1 font-display text-3xl font-bold text-solar">{value}</span>
                <span className="block mt-1 text-sm text-white/85">{text}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-white/85">{t('Battery time is for: {load}.', { load })}</p>
          {r.backupDaily > r.daily + 1e-9 && <p role="alert" className="mt-4 rounded-xl border-2 border-solar p-4 font-semibold">{t('Please check: these things need {need} units a day for {hours} hours, but your bill is only {daily} units a day. Add their units in box 1 for a correct answer.', { need: number(r.backupDaily), hours: s.hours, daily: number(r.daily) })}</p>}
          {r.generation < used && <p className="mt-4 font-semibold">{t('This covers about {percent}% of your units. For a larger system, ask us for a design.', { percent: Math.round((r.generation / used) * 100) })}</p>}
          <h4 className="mt-7 mb-3 text-lg font-bold">{offGrid ? t('What it is worth') : t('Your saving')}</h4>
          <Rows rows={money} />
          <h4 className="mt-7 text-lg font-bold">{t('Estimated installation cost')}</h4>
          {price
            ? <p className="mt-1"><strong className="block text-xl text-solar">{price}</strong> {t('The price is approximate. Your written quotation gives the exact one.')}</p>
            : <p className="mt-1 text-white/85">{t("Prices change often. Send us this result and we will reply with today's price.")}</p>}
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
      const usable = Math.min(MAX_KW, Math.max(MIN_KW, Math.ceil(r.systemKw)));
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
          action={<>
            <button type="button" onClick={() => { set({ units: String(Math.max(1, Math.round(r.monthlyKwh))), estimated: false }); open('savings'); }} className="btn-glass px-6 py-3">{t('Use these units in the quick estimate')} <ArrowRight className="w-4 h-4" aria-hidden="true" /></button>
            <button type="button" onClick={() => { set({ systemKw: usable }); open('budget'); }} className="btn-glass px-6 py-3">{t('Budget for {size}', { size: kw(usable) })} <ArrowRight className="w-4 h-4" aria-hidden="true" /></button>
          </>}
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
        <NumberField id="calc-rate" label={t('Your cost per unit')} unit={t('Rs.')} value={s.costPerUnit} onChange={(costPerUnit) => set({ costPerUnit })} placeholder={officialRate(s) ? number(officialRate(s)) : ''} hint={t("Divide your bill by the units on it. If you used the quick estimate, we use today's official home rate.")} />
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
          placeholder={likelySaving(s) ? number(likelySaving(s), 0) : ''} hint={t('Used for payback. Filled from the quick estimate if you used it.')}
        />
      </>
    ),
    Answer: ({ s, open }) => {
      if (!(Number(s.pricePerWatt) > 0)) return <Waiting icon={Wallet} title={t('Add a price per watt')}>{t('Prices change often, so this tool uses your quote and never guesses one.')}</Waiting>;
      const monthlySaving = Number(s.monthlySaving) || likelySaving(s);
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
