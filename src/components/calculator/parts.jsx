import React, { createContext, useContext } from 'react';
import { CallBack } from './CallBack';
import { motion } from 'motion/react';
import { MessageCircle, Minus, Plus } from 'lucide-react';
import { EASE } from '../../lib/motion';
import { whatsappLink } from '../../lib/contact';
import { t } from '../../lib/i18n';
import { AnimatedNumber } from '../ui/Reveal';

export const rs = (n) => t('Rs. {n}', { n: Math.round(n).toLocaleString('en-US') });
export const number = (n, digits = 1) => n.toLocaleString('en-US', { maximumFractionDigits: digits });
export const kw = (n) => t('{n} kW', { n });

const inputClass = 'bg-surface-container text-on-surface rounded-xl border-2 border-transparent hover:border-outline-variant focus:border-primary font-semibold transition-colors';

export const Slider = ({ id, label, value, display, min, max, step, onChange }) => (
  <div>
    <div className="flex justify-between items-baseline gap-4 mb-3">
      <label htmlFor={id} className="font-semibold text-on-surface">{label}</label>
      <output htmlFor={id} className="font-display text-2xl font-bold text-primary whitespace-nowrap">{display}</output>
    </div>
    <input
      dir="ltr" id={id} type="range" min={min} max={max} step={step} value={value} aria-valuetext={display}
      onChange={(e) => onChange(Number(e.target.value))}
      className="slider" style={{ '--fill': `${((value - min) / (max - min)) * 100}%` }}
    />
  </div>
);

export const NumberField = ({ id, label, optional, hint, value, onChange, unit, placeholder, required, min = '0' }) => (
  <div>
    <label htmlFor={id} className="block font-semibold text-on-surface mb-2">
      {label}{optional && <span className="font-normal text-on-surface-variant"> ({t('optional')})</span>}
    </label>
    <div className="relative">
      <input
        id={id} type="number" inputMode="decimal" min={min} required={required} step="any" value={value} placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)} aria-describedby={hint ? `${id}-hint` : undefined}
        className={`${inputClass} w-full p-4 ${unit ? 'pe-20' : ''} placeholder:text-on-surface-variant placeholder:font-normal`}
      />
      {unit && <span className="absolute end-4 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none">{unit}</span>}
    </div>
    {hint && <p id={`${id}-hint`} className="mt-2 text-sm text-on-surface-variant">{hint}</p>}
  </div>
);

/** Large radio cards for a choice between a few options. */
export const Choices = ({ legend, name, options, value, onChange }) => (
  <fieldset>
    <legend className="font-semibold text-on-surface mb-3">{legend}</legend>
    <div className="grid gap-3">
      {options.map(({ id, title, text }) => (
        <label
          key={id}
          className={`flex items-center gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-colors has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary ${value === id ? 'border-solar bg-solar/15' : 'border-surface-container-high hover:border-outline-variant'}`}
        >
          <input type="radio" name={name} value={id} checked={value === id} onChange={() => onChange(id)} className="w-5 h-5 shrink-0 accent-solar" />
          <span className="min-w-0">
            <span className="block font-bold text-on-surface">{title}</span>
            {text && <span className="block text-sm text-on-surface-variant">{text}</span>}
          </span>
        </label>
      ))}
    </div>
  </fieldset>
);

export const SelectField = ({ id, label, hint, value, onChange, options }) => (
  <div>
    <label htmlFor={id} className="block font-semibold text-on-surface mb-2">{label}</label>
    <select id={id} value={value} onChange={(e) => onChange(e.target.value)} aria-describedby={hint ? `${id}-hint` : undefined} className={`${inputClass} w-full p-4`}>
      {options.map(([key, name]) => <option key={key} value={key}>{name}</option>)}
    </select>
    {hint && <p id={`${id}-hint`} className="mt-2 text-sm text-on-surface-variant">{hint}</p>}
  </div>
);

export const CheckField = ({ id, label, hint, checked, onChange }) => (
  <label htmlFor={id} className="flex items-start gap-3 cursor-pointer">
    <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 w-6 h-6 shrink-0 accent-solar" />
    <span className="text-on-surface font-semibold">{label}<span className="block mt-1 text-sm font-normal text-on-surface-variant">{hint}</span></span>
  </label>
);

const stepper = 'w-11 h-11 rounded-full flex items-center justify-center bg-surface-container text-on-surface hover:bg-solar hover:text-navy-900 transition-colors disabled:opacity-40 disabled:pointer-events-none';

/** Quantity, watts and hours for each appliance. The list is shared by two calculators. */
export const ApplianceList = ({ appliances, setAppliances }) => {
  const update = (index, patch) => setAppliances(appliances.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  const clamp = (value, max) => Math.min(max, Math.max(0, Number(value) || 0));
  return (
    <fieldset>
      <legend className="font-semibold text-on-surface">{t('What do you run?')}</legend>
      <p className="mt-1 mb-3 text-sm text-on-surface-variant">{t('Watts and hours are starting points. Change them to match your own appliances.')}</p>
      <ul className="divide-y divide-surface-container-high">
        {appliances.map(({ name, qty, watts, hours }, i) => (
          <li key={name} className="py-3 grid grid-cols-[1fr_auto] sm:grid-cols-[1fr_auto_auto] items-center gap-x-4 gap-y-2">
            <span className={`font-medium transition-colors ${qty ? 'text-on-surface' : 'text-on-surface-variant'}`}>{t(name)}</span>
            <span className="flex items-center gap-1.5">
              <button type="button" className={stepper} disabled={!qty} onClick={() => update(i, { qty: qty - 1 })} aria-label={t('Fewer: {name}', { name: t(name) })}><Minus className="w-4 h-4" /></button>
              <output className="w-8 text-center font-bold text-on-surface" aria-label={t('{name}: quantity', { name: t(name) })}>{qty}</output>
              <button type="button" className={stepper} disabled={qty >= 50} onClick={() => update(i, { qty: qty + 1 })} aria-label={t('More: {name}', { name: t(name) })}><Plus className="w-4 h-4" /></button>
            </span>
            {/* On phones, unused appliances stay on one line */}
            <span className={`max-sm:col-span-2 flex gap-3 text-sm text-on-surface-variant ${qty ? '' : 'max-sm:hidden'}`}>
              {[['watts', watts, 5000, t('W'), 'w-20'], ['hours', hours, 24, t('h/day'), 'w-16']].map(([key, value, max, unit, width]) => (
                <label key={key} className="flex items-center gap-1.5">
                  <input
                    type="number" inputMode="decimal" min="0" max={max} value={value} aria-label={t(key === 'watts' ? '{name}: watts each' : '{name}: hours a day', { name: t(name) })}
                    onChange={(e) => update(i, { [key]: clamp(e.target.value, max) })}
                    className={`${inputClass} ${width} h-11 px-2.5 text-base`}
                  />
                  {unit}
                </label>
              ))}
            </span>
          </li>
        ))}
      </ul>
    </fieldset>
  );
};

/** Horizontal bars that grow to their share of the largest value. */
export const Bars = ({ items, format }) => {
  const max = Math.max(...items.map(({ value }) => value));
  return (
    <ul className="space-y-4">
      {items.map(({ name, value }) => (
        <li key={name}>
          <div className="flex justify-between gap-4 mb-1.5"><span className="text-white/80">{t(name)}</span><span className="font-bold">{format(value)}</span></div>
          <div className="h-2 rounded-full bg-white/12 overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-solar origin-left" initial={{ scaleX: 0 }}
              animate={{ scaleX: max ? value / max : 0 }} transition={{ duration: 0.8, ease: EASE }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
};

export const Rows = ({ rows }) => (
  <dl className="divide-y divide-white/12 border-y border-white/12">
    {rows.map(([term, value]) => (
      <div key={term} className="flex justify-between gap-4 py-3">
        <dt className="text-white/75">{term}</dt>
        <dd className={`font-bold text-end ${String(value).length < 16 ? 'whitespace-nowrap' : ''}`}>{value}</dd>
      </div>
    ))}
  </dl>
);

/** What the visitor told the other calculators, so the team can quote without asking again. */
export const LeadDetails = createContext({ city: '', name: '', phone: '', set: () => {}, lines: [] });

const ContactField = ({ id, label, ...rest }) => {
  const { [id]: value, set } = useContext(LeadDetails);
  return (
    <div>
      <label htmlFor={`calc-${id}`} className="block mb-2 font-semibold">{label} <span className="font-normal text-white/75">({t('optional')})</span></label>
      <input
        id={`calc-${id}`} type="text" value={value} onChange={(e) => set({ [id]: e.target.value })} {...rest}
        className="w-full h-12 px-4 rounded-xl bg-white/10 border-2 border-white/45 hover:border-white/70 focus:border-solar text-white font-semibold transition-colors"
      />
    </div>
  );
};

/**
 * `share` lists the [name, value] lines that go into the WhatsApp message under the main figure.
 * `quote` replaces that message with a full quotation request, made from { city, name, phone }.
 */
export const Result = ({ label, value, format, note, ask, action, send, quote, share = [], children }) => {
  const { city, name, phone, lines } = useContext(LeadDetails);
  const more = [...lines, city.trim() && t('My city: {city}', { city: city.trim() })].filter(Boolean);
  const message = quote ? quote({ city, name, phone }) : [ask, '', `*${label}: ${format(value)}*`, ...share.map(([name, line]) => `- ${name}: ${line}`), ...(more.length ? ['', ...more] : [])].join('\n');
  return (
  <>
    <p className="text-white/80 text-lg">{label}</p>
    <p className="font-display text-5xl md:text-6xl font-extrabold tracking-tight text-solar mt-1 mb-7"><AnimatedNumber value={value} format={format} /></p>
    {children}
    <p className="text-sm text-white/75 mt-6 leading-relaxed">{note}</p>
    <div className="mt-6 grid sm:grid-cols-2 gap-4">
      {quote && <ContactField id="name" label={t('Your name')} autoComplete="name" maxLength={80} />}
      {quote && <ContactField id="phone" label={t('Phone number')} type="tel" autoComplete="tel" maxLength={25} />}
      <ContactField id="city" label={t('Your city')} autoComplete="address-level2" maxLength={60} />
    </div>
    <div className="mt-4 flex flex-wrap gap-3">
      <a
        href={whatsappLink(message)}
        target="_blank" rel="noopener noreferrer" className="btn-solar px-6 py-3"
      >
        <MessageCircle className="w-5 h-5" aria-hidden="true" /> {send || t('Send this result on WhatsApp')}
      </a>
      {action}
    </div>
    <CallBack result={message.replaceAll('*', '')} name={name} phone={phone} />
  </>
  );
};

export const Waiting = ({ icon: Icon, title, children }) => (
  <div className="text-center max-w-sm mx-auto">
    <Icon className="w-12 h-12 text-solar mx-auto mb-5" aria-hidden="true" />
    <p className="text-xl font-bold mb-2">{title}</p>
    <div className="text-white/75">{children}</div>
  </div>
);
