import React from 'react';
import { BACKUP_LOADS, SIZING_HOURS } from '../../data/tariff';
import { t } from '../../lib/i18n';
import { BATTERY_ROUND_TRIP, wholeUnits } from '../../lib/solarBill';
import { monthlyUnitsFrom, USABLE_BATTERY } from '../../lib/solarEstimate';
import { kw, number, rs } from './parts';

/** A sum set out like a shopping bill: the last row is the total. */
const Sum = ({ title, rows, children }) => (
  <section className="rounded-2xl bg-surface-container-low p-5">
    <h4 className="text-lg font-bold text-on-surface mb-2">{title}</h4>
    <dl>
      {rows.map(([name, value], i) => (
        <div key={name} className={`flex items-baseline justify-between gap-4 py-2.5 ${i === rows.length - 1 ? 'border-t-2 border-solar font-bold text-on-surface' : 'text-on-surface-variant'}`}>
          <dt>{name}</dt>
          <dd className={`text-end whitespace-nowrap ${i === rows.length - 1 ? 'text-xl' : 'font-semibold'}`}>{value}</dd>
        </div>
      ))}
    </dl>
    {children && <p className="mt-2 text-sm text-on-surface-variant leading-relaxed">{children}</p>}
  </section>
);

const Step = ({ n, title, text, formula, sum, answer, highlight, className = '', children }) => (
  <li className={`flex flex-col rounded-2xl p-5 ${highlight ? 'bg-solar text-navy-900' : 'bg-white/10'} ${className}`}>
    <h5 className="flex items-center gap-3 font-bold leading-snug">
      <span aria-hidden="true" className={`grid place-items-center w-9 h-9 shrink-0 rounded-full ${highlight ? 'bg-navy-900 text-solar' : 'bg-solar text-navy-900'}`}>{n}</span>
      {title}
    </h5>
    <p className={`mt-3 text-sm leading-relaxed ${highlight ? '' : 'text-white/85'}`}>{text}</p>
    {children}
    <div className="mt-auto pt-4">
      {formula && <p className={`text-sm font-semibold leading-relaxed ${highlight ? '' : 'text-white/85'}`}>{formula}</p>}
      {sum && <p className="mt-1"><bdi dir="ltr">{sum}</bdi></p>}
      <strong className={`block mt-1 ${highlight ? 'text-3xl' : 'text-2xl text-solar'}`}>{answer}</strong>
    </div>
  </li>
);

/** The same month told as a story. `u` holds the whole units, so each step continues from the numbers before it. */
const Steps = ({ s, r, u, bills }) => {
  const offGrid = s.type === 'offgrid';
  const n = (value) => number(value, 0);
  const units = (value) => t('{n} units', { n: n(value) });
  const showMoney = !offGrid || u.remaining === 0;
  return (
    <section aria-labelledby="solar-steps" className="on-navy mt-4 rounded-2xl bg-navy-900 ring-1 ring-white/15 text-white p-4 sm:p-7">
      <h4 id="solar-steps" className="text-2xl font-bold text-balance">{t('How Your Solar System Saves Electricity')}</h4>
      <p className="mt-2 mb-5 text-white/85">{t('Follow your own units, one step at a time.')}</p>
      <ol className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
        <Step n={1} title={t('Monthly electricity consumption')} text={t('The units you typed in. This is what your home uses in a month.')} answer={units(u.used)} />
        <Step
          n={2} title={t('Solar generation')} text={t('What a {size} system makes in an average month.', { size: kw(r.systemKw) })}
          formula={t('Solar size × units from 1 kW')} sum={`${r.systemKw} × ${monthlyUnitsFrom(1)} = ${number(r.generation)}`} answer={units(u.made)}
        />
        <Step n={3} title={t('Solar used during daytime')} text={t('While the sun shines, solar runs your home directly. You do not need to buy these units from WAPDA.')} answer={units(u.direct)} />
        <Step n={4} title={t('Battery electricity')} text={t('Extra daytime solar charges the battery for the evening. A little is lost on the way, so we count only what the battery really supplies.')} formula={t('Electricity supplied by battery')} answer={units(u.supplied)}>
          <dl className="mt-3 text-sm">
            {[[t('Sent into the battery'), units(u.charged)], [t('Lost in the battery and inverter'), <><span aria-hidden="true">− </span>{units(u.lost)}</>]].map(([name, value]) => (
              <div key={name} className="flex justify-between gap-3 py-1.5 border-b border-white/15"><dt className="text-white/85">{name}</dt><dd className="font-bold whitespace-nowrap">{value}</dd></div>
            ))}
          </dl>
        </Step>
        <Step
          n={5} highlight title={t('Total units saved')} text={t('These units came from the sun, so you did not buy them.')}
          formula={t('Solar used during daytime + electricity supplied by battery')} sum={`${n(u.direct)} + ${n(u.supplied)} = ${n(u.saved)}`} answer={units(u.saved)}
        />
        <Step
          n={6} title={offGrid ? t('Units not covered') : t('Electricity still needed from WAPDA')}
          text={offGrid ? t('Off-grid has no WAPDA connection, so solar and the battery must cover everything.') : t('What solar and the battery could not cover, you still buy from WAPDA.')}
          formula={t('Monthly consumption − total units saved')} sum={`${n(u.used)} − ${n(u.saved)} = ${n(u.remaining)}`} answer={units(u.remaining)}
        />
        {showMoney && (
          <Step
            n={7} className="md:col-span-2 lg:col-span-3" title={offGrid ? t('WAPDA cost you avoid') : t('Monthly financial savings')}
            text={offGrid ? t('Without a connection there is no WAPDA bill. You pay for the system and its batteries instead.') : t('Fewer units from WAPDA means a smaller bill. Taxes and fixed charges are included.')}
            formula={offGrid ? t('Cost of the same units from WAPDA − no WAPDA bill') : t('WAPDA bill before solar − WAPDA bill after solar')}
            sum={offGrid ? `${n(bills.before)} − 0 = ${n(bills.before)}` : `${n(bills.before)} − ${n(bills.after)} = ${n(bills.saving)}`}
            answer={t('{amount} a month', { amount: rs(offGrid ? bills.before : bills.saving) })}
          />
        )}
      </ol>
      {!offGrid && <p className="mt-4 text-sm text-white/85 leading-relaxed">{t('The things you chose do not change your units or solar size. A bigger battery only moves surplus daytime solar to the evening.')}</p>}
    </section>
  );
};

/** The visitor's own numbers put through every formula. `r` is the solarPlan, `bills` the rounded amounts shown above. */
export const Working = ({ s, r, bills, notes }) => {
  const n = (value) => number(value, 1);
  const units = (value) => t('{n} units', { n: number(value, 0) });
  const less = (value) => <><span aria-hidden="true">− </span>{value}</>;
  const offGrid = s.type === 'offgrid';
  const used = Number(s.units);
  const watts = r.systemKw * 1000;
  const load = BACKUP_LOADS.find(({ id }) => id === s.backup).kw;
  // Whole numbers first, so every sum on screen adds up
  const u = wholeUnits(r, used);
  const formulas = [
    offGrid
      ? [t('Solar size = your units ÷ 30 days ÷ {hours} ÷ {percent}% for battery losses, rounded up.', { hours: SIZING_HOURS, percent: Math.round(BATTERY_ROUND_TRIP * 100) }), `${n(used)} ÷ 30 ÷ ${SIZING_HOURS} ÷ ${number(BATTERY_ROUND_TRIP, 2)} = ${n(r.sizing)}`, kw(r.systemKw)]
      : [t('Solar size = your units ÷ 30 days ÷ {hours}, rounded up.', { hours: SIZING_HOURS }), `${n(used)} ÷ 30 ÷ ${SIZING_HOURS} = ${n(r.sizing)}`, kw(r.systemKw)],
    [t('Panels = solar size ÷ power of one panel, rounded up.'), `${n(watts)} ÷ ${s.panelWatts} = ${n(watts / s.panelWatts)}`, t('{n} panels', { n: number(Math.ceil(watts / s.panelWatts), 0) })],
    [t('Electricity made = solar size × {units} units a month.', { units: monthlyUnitsFrom(1) }), `${r.systemKw} × ${monthlyUnitsFrom(1)} = ${n(r.generation)}`, units(r.generation)],
    r.nightUnits
      ? [t('Battery = units needed in one night ÷ {percent}%, rounded up.', { percent: USABLE_BATTERY * 100 }), `${n(r.nightUnits)} ÷ ${USABLE_BATTERY} = ${n(r.nightUnits / USABLE_BATTERY)}`, t('{n} kWh', { n: number(r.batteryKwh, 0) })]
      : [t('Battery = what you run (kW) × hours ÷ {percent}%, rounded up.', { percent: USABLE_BATTERY * 100 }), `${load} × ${s.hours} ÷ ${USABLE_BATTERY} = ${n((load * s.hours) / USABLE_BATTERY)}`, t('{n} kWh', { n: number(r.batteryKwh, 0) })],
  ];
  return (
    <div id="calculator-working" className="panel rounded-[2rem] mt-4 sm:mt-5 p-5 sm:p-9">
      <h3 className="text-2xl font-bold text-on-surface mb-5">{t('Your calculation, step by step')}</h3>
      <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {formulas.map(([text, sum, answer]) => (
          <li key={text} className="flex flex-col rounded-2xl border border-surface-container-high p-4">
            <span className="text-sm text-on-surface-variant leading-relaxed">{text}</span>
            <span className="mt-auto pt-3 text-on-surface"><bdi dir="ltr">{sum}</bdi></span>
            <strong className="mt-1 text-xl text-on-surface">{answer}</strong>
          </li>
        ))}
      </ol>
      <div className="mt-4 grid lg:grid-cols-2 gap-4 items-start">
        <Sum
          title={t('Net units in a month')}
          rows={[[t('Units you use'), units(used)], [t('Solar used during daytime'), less(units(u.direct))], [t('Electricity supplied by battery'), less(units(u.supplied))], [offGrid ? t('Units not covered') : t('Electricity still needed from WAPDA'), units(u.remaining)]]}
        >
          <strong className="text-on-surface">{t('Estimated surplus solar energy: {n} units', { n: number(u.surplus, 0) })}</strong>
        </Sum>
        {(!offGrid || u.remaining === 0) && (
          <Sum
            title={t('Net saving in a month')}
            rows={offGrid
              ? [[t('The same units from WAPDA would cost about'), rs(bills.before)], [t('WAPDA bill without a connection'), less(rs(0))], [t('WAPDA cost you avoid'), rs(bills.before)]]
              : [[t('WAPDA bill before solar, about'), rs(bills.before)], [t('WAPDA bill after solar, about'), less(rs(bills.after))], [t('Net saving, about'), rs(bills.saving)]]}
          >
            {offGrid
              ? t('The price of the system and new batteries is not taken off here.')
              : <>{t('In one year, about')} <bdi dir="ltr">{number(bills.saving, 0)} × 12</bdi> = <strong>{rs(bills.saving * 12)}</strong><br />{t('The price of the system is not taken off here.')}</>}
          </Sum>
        )}
      </div>
      <Steps s={s} r={r} u={u} bills={bills} />
      <ul className="mt-5 ps-5 list-disc space-y-1.5 text-sm text-on-surface-variant leading-relaxed">
        {notes.map((line, i) => <li key={i}>{line}</li>)}
      </ul>
    </div>
  );
};
