import React, { useState } from 'react';
import { Loader2, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { EMAIL, OFFICES, PHONES, SOLUTIONS } from '../data/site';
import { whatsappLink } from '../lib/contact';
import { isValidPhone, submitLead } from '../lib/lead';
import { Reveal, Section, SectionHeading } from './ui/Reveal';

const EMPTY = { name: '', phone: '', email: '', message: '', website: '' };
const OPTIONS = [...SOLUTIONS.map((s) => s.name), 'Repair, maintenance or storage', 'Something else'];

// Until RESEND_API_KEY and LEAD_TO_EMAIL are set on the server, the form keeps using the
// site's existing Web3Forms inbox. This access key is a public form ID, not a secret.
async function submitToWeb3Forms({ website, source, ...lead }) {
  if (website) return;
  const response = await fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ access_key: '2fb5f87e-516c-4f72-aca5-79ce9c0f432d', subject: `New solar enquiry: ${lead.name}`, ...lead }),
  });
  const data = await response.json();
  if (!data.success) throw new Error('failed');
}

const fieldClass =
  'w-full p-4 bg-surface-container text-on-surface rounded-xl border-2 border-transparent focus:border-primary aria-invalid:border-danger';

const Field = ({ id, label, hint, children }) => (
  <div>
    <label htmlFor={id} className="block mb-2 font-semibold text-on-surface">
      {label} {hint && <span className="font-normal text-on-surface-variant">({hint})</span>}
    </label>
    {children}
  </div>
);

export const Contact = ({ service, setService }) => {
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState('idle');
  const [phoneError, setPhoneError] = useState(false);
  const bind = (name) => ({
    id: `contact-${name}`,
    name,
    value: form[name],
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValidPhone(form.phone)) {
      setPhoneError(true);
      document.getElementById('contact-phone')?.focus();
      return;
    }
    setStatus('sending');
    const lead = { ...form, service, source: 'contact' };
    try {
      try {
        await submitLead(lead);
      } catch (error) {
        if (error.message !== 'not_configured') throw error;
        await submitToWeb3Forms(lead);
      }
      setStatus('success');
      setForm(EMPTY);
      setService('');
    } catch {
      setStatus('error');
    }
  };

  const whatsappHref = whatsappLink(
    `Hi! I am interested in ${service || 'SunSpark Solar Solution'}.${form.name ? ` My name is ${form.name}.` : ''}${form.message ? ` ${form.message}` : ''}`
  );
  const iconClass = 'w-6 h-6 text-solar shrink-0 mt-0.5';

  return (
    <Section id="contact" aria-labelledby="contact-heading" tone="navy">
      <div className="relative max-w-7xl mx-auto px-4 sm:px-8 grid lg:grid-cols-2 gap-12 lg:gap-20 items-start">
        <div>
          <SectionHeading id="contact-heading" title="Tell us what you want to power" onNavy>
            Send the form, message us on WhatsApp, or call. A photo of your latest bill helps us most.
          </SectionHeading>
          <Reveal delay={0.1} className="mt-10 space-y-6 text-lg">
            <a
              href={whatsappHref} target="_blank" rel="noopener noreferrer"
              className="btn-solar px-7 py-4"
            >
              <MessageCircle className="w-5 h-5" aria-hidden="true" /> Message us on WhatsApp
            </a>
            <div className="flex gap-4">
              <Phone className={iconClass} aria-hidden="true" />
              <p className="flex flex-wrap gap-x-6 font-semibold -my-2">
                {PHONES.map(({ label, href }) => <a key={href} href={href} className="py-2 hover:text-solar">{label}</a>)}
              </p>
            </div>
            <div className="flex gap-4">
              <Mail className={iconClass} aria-hidden="true" />
              <a href={`mailto:${EMAIL}`} className="-my-2 py-2 font-semibold hover:text-solar break-all">{EMAIL}</a>
            </div>
            {OFFICES.map(({ label, address }) => (
              <div key={label} className="flex gap-4">
                <MapPin className={iconClass} aria-hidden="true" />
                <p><span className="block text-base text-white/75">{label}</span><span className="font-semibold">{address}</span></p>
              </div>
            ))}
          </Reveal>
        </div>

        <Reveal depth delay={0.1} className="spots">
          <form onSubmit={handleSubmit} className="contact-card spot p-6 sm:p-9 rounded-[2rem] space-y-5">
            <div className="grid sm:grid-cols-2 gap-5">
              <Field id="contact-name" label="Your name">
                <input {...bind('name')} required minLength={2} maxLength={80} autoComplete="name" className={fieldClass} />
              </Field>
              <Field id="contact-phone" label="Phone number">
                <input
                  {...bind('phone')} type="tel" required maxLength={25} autoComplete="tel" className={fieldClass}
                  onChange={(e) => { setForm({ ...form, phone: e.target.value }); setPhoneError(false); }}
                  aria-invalid={phoneError} aria-describedby={phoneError ? 'contact-phone-error' : undefined}
                />
                {phoneError && <p id="contact-phone-error" role="alert" className="mt-2 text-sm font-semibold text-danger">Enter a full phone number, such as 0300 1234567.</p>}
              </Field>
            </div>
            <Field id="contact-email" label="Email" hint="optional">
              <input {...bind('email')} type="email" maxLength={120} autoComplete="email" className={fieldClass} />
            </Field>
            <Field id="contact-service" label="What do you need?">
              <select id="contact-service" value={service} onChange={(e) => setService(e.target.value)} required className={fieldClass}>
                <option value="" disabled>Choose one</option>
                {OPTIONS.map((option) => <option key={option}>{option}</option>)}
              </select>
            </Field>
            <Field id="contact-message" label="Details" hint="optional">
              <textarea {...bind('message')} rows={4} maxLength={2000} className={`${fieldClass} resize-y`} />
            </Field>
            {/* Honeypot: hidden from people, tempting to bots */}
            <div className="absolute -left-[9999px]" aria-hidden="true">
              <input {...bind('website')} tabIndex={-1} autoComplete="off" />
            </div>
            <button
              type="submit" disabled={status === 'sending'}
              className="btn-solar w-full min-h-15 text-lg rounded-xl! disabled:opacity-70"
            >
              {status === 'sending'
                ? <><Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" /> Sending</>
                : <><Send className="w-5 h-5" aria-hidden="true" /> Send enquiry</>}
            </button>
            <p className="text-sm text-on-surface-variant">Your details go to the SunSpark team so they can reply to you.</p>
            <div role="status">
              {status === 'success' && <p className="font-bold text-success">Thank you. Your enquiry has been sent.</p>}
              {status === 'error' && (
                <p className="font-semibold text-danger">
                  We could not send your enquiry. Please <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="underline">send it on WhatsApp</a> instead.
                </p>
              )}
            </div>
          </form>
        </Reveal>
      </div>
    </Section>
  );
};
