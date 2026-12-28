import React, { useEffect, useRef, useState } from 'react';
import { Camera, CheckCircle2, Loader2, Mail, MessageCircle, Phone, Send, X } from 'lucide-react';
import { EMAIL, PHONES, SOLUTIONS } from '../data/site';
import { whatsappLink } from '../lib/contact';
import { isValidPhone, submitLead } from '../lib/lead';
import { t } from '../lib/i18n';
import { shrinkPhoto } from '../lib/photo';
import { OfficeMap } from './OfficeMap';
import { Reveal, Section, SectionHeading } from './ui/Reveal';

const EMPTY = { name: '', phone: '', email: '', message: '', website: '' };
const OPTIONS = [...SOLUTIONS.map((s) => s.name), 'Repair, maintenance or storage', 'Something else'];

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
  const [sent, setSent] = useState(null);
  const [photo, setPhoto] = useState(null); // { name, data }: a shrunken JPEG, ready to send
  const [photoStatus, setPhotoStatus] = useState('idle');
  const sentRef = useRef(null);
  const bind = (name) => ({
    id: `contact-${name}`,
    name,
    value: form[name],
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
  });

  const choosePhoto = async (e) => {
    const file = e.target.files[0];
    e.target.value = ''; // lets the same file be chosen again
    if (!file) return;
    setPhoto(null);
    setPhotoStatus('working');
    try {
      setPhoto({ name: file.name, data: await shrinkPhoto(file) });
      setPhotoStatus('idle');
    } catch {
      setPhotoStatus('error');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValidPhone(form.phone)) {
      setPhoneError(true);
      document.getElementById('contact-phone')?.focus();
      return;
    }
    setStatus('sending');
    try {
      const { photoSent } = await submitLead({ ...form, service, source: 'contact', ...(photo && { photo: photo.data }) });
      setSent({ name: form.name.trim(), service, photo: photo && (photoSent ? 'sent' : 'missing') });
      setStatus('success');
      setForm(EMPTY);
      setPhoto(null);
      setPhotoStatus('idle');
      setService('');
    } catch (error) {
      setStatus(error.message === 'rate_limited' ? 'limited' : 'error');
    }
  };

  // The form is replaced by the thank-you panel, so move focus there too
  useEffect(() => {
    if (status === 'success') sentRef.current?.focus();
  }, [status]);

  const whatsappHref = whatsappLink(
    [
      t('Hi! I am interested in {name}.', { name: t(service || 'SunSpark Solar Solution') }),
      form.name && t('My name is {name}.', { name: form.name }),
      form.message,
    ].filter(Boolean).join(' ')
  );
  const iconClass = 'w-6 h-6 text-solar shrink-0 mt-0.5';

  return (
    <Section id="contact" aria-labelledby="contact-heading" tone="navy">
      <div className="relative wrap grid lg:grid-cols-2 gap-12 lg:gap-20 items-start">
        <div>
          <SectionHeading id="contact-heading" title={t('Tell us what you want to power')} onNavy>
            {t('Send the form, message us on WhatsApp, or call. A photo of your latest bill helps us most.')}
          </SectionHeading>
          <Reveal delay={0.1} className="mt-8 space-y-6 text-lg">
            <a
              href={whatsappHref} target="_blank" rel="noopener noreferrer"
              className="btn-solar px-7 py-4"
            >
              <MessageCircle className="w-5 h-5" aria-hidden="true" /> {t('Message us on WhatsApp')}
            </a>
            <div className="flex gap-4">
              <Phone className={iconClass} aria-hidden="true" />
              <p className="flex flex-wrap gap-x-6 font-semibold -my-2">
                {PHONES.map(({ label, href }) => <a key={href} href={href} className="py-2 hover:text-solar"><bdi dir="ltr">{label}</bdi></a>)}
              </p>
            </div>
            <div className="flex gap-4">
              <Mail className={iconClass} aria-hidden="true" />
              <a href={`mailto:${EMAIL}`} className="-my-2 py-2 font-semibold hover:text-solar break-all">{EMAIL}</a>
            </div>
            <OfficeMap iconClass={iconClass} />
          </Reveal>
        </div>

        <Reveal depth delay={0.1} className="spots">
          {status === 'success' ? (
            <div ref={sentRef} tabIndex={-1} role="status" className="contact-card spot p-8 sm:p-12 rounded-[2rem] text-on-surface outline-none">
              <CheckCircle2 className="w-14 h-14 text-success" aria-hidden="true" />
              <h3 className="mt-5 text-3xl font-bold tracking-tight">{t('Thank you, {name}. We have your enquiry.', { name: sent.name })}</h3>
              <p className="mt-3 text-lg text-on-surface-variant leading-relaxed">
                {t('Our team will reply on the number you gave us.')}{' '}
                {sent.photo === 'sent' && t('Your photo is attached.')}
                {sent.photo === 'missing' && <strong className="text-on-surface">{t('Your photo could not be attached, so please send it on WhatsApp.')}</strong>}
                {!sent.photo && t('To save time, send a photo of your bill, roof or motor on WhatsApp now.')}
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <a
                  href={whatsappLink(t('Hi! I am {name}. I just sent an enquiry on your website about {service}. Here are my photos.', { name: sent.name, service: t(sent.service) }))}
                  target="_blank" rel="noopener noreferrer" className="btn-solar px-6 py-3.5"
                >
                  <MessageCircle className="w-5 h-5" aria-hidden="true" /> {t('Send photos on WhatsApp')}
                </a>
                <button type="button" onClick={() => setStatus('idle')} className="min-h-11 px-4 font-bold text-primary underline underline-offset-4">{t('Send another enquiry')}</button>
              </div>
            </div>
          ) : (
          <form onSubmit={handleSubmit} className="contact-card spot p-6 sm:p-9 rounded-[2rem] space-y-5">
            <div className="grid sm:grid-cols-2 gap-5">
              <Field id="contact-name" label={t('Your name')}>
                <input {...bind('name')} required minLength={2} maxLength={80} autoComplete="name" className={fieldClass} />
              </Field>
              <Field id="contact-phone" label={t('Phone number')}>
                <input
                  {...bind('phone')} type="tel" required maxLength={25} autoComplete="tel" className={fieldClass}
                  onChange={(e) => { setForm({ ...form, phone: e.target.value }); setPhoneError(false); }}
                  aria-invalid={phoneError} aria-describedby={phoneError ? 'contact-phone-error' : undefined}
                />
                {phoneError && <p id="contact-phone-error" role="alert" className="mt-2 text-sm font-semibold text-danger">{t('Enter a full phone number, such as 0300 1234567.')}</p>}
              </Field>
            </div>
            <Field id="contact-email" label={t('Email')} hint={t('optional')}>
              <input {...bind('email')} type="email" maxLength={120} autoComplete="email" className={fieldClass} />
            </Field>
            <Field id="contact-service" label={t('What do you need?')}>
              <select id="contact-service" value={service} onChange={(e) => setService(e.target.value)} required className={fieldClass}>
                <option value="" disabled>{t('Choose one')}</option>
                {OPTIONS.map((option) => <option key={option} value={option}>{t(option)}</option>)}
              </select>
            </Field>
            <Field id="contact-message" label={t('Details')} hint={t('optional')}>
              <textarea {...bind('message')} rows={4} maxLength={2000} className={`${fieldClass} resize-y`} />
            </Field>
            <div>
              <input id="contact-photo" type="file" accept="image/*" onChange={choosePhoto} aria-describedby="contact-photo-status" className="peer sr-only" />
              <div className="flex items-center gap-2 rounded-xl border-2 border-dashed border-outline-variant peer-focus-visible:border-primary hover:border-primary transition-colors">
                <label htmlFor="contact-photo" className="flex-1 min-w-0 flex items-center gap-3 p-4 cursor-pointer font-semibold text-on-surface">
                  {photoStatus === 'working' ? <Loader2 className="w-5 h-5 shrink-0 text-primary animate-spin" aria-hidden="true" /> : <Camera className="w-5 h-5 shrink-0 text-primary" aria-hidden="true" />}
                  {photo ? <bdi className="truncate">{photo.name}</bdi> : <span>{t('Add a photo of your electricity bill')} <span className="font-normal text-on-surface-variant">({t('optional')})</span></span>}
                </label>
                {photo && <button type="button" onClick={() => setPhoto(null)} aria-label={t('Remove photo')} className="w-11 h-11 me-2 shrink-0 rounded-full flex items-center justify-center text-on-surface hover:bg-surface-container"><X className="w-5 h-5" /></button>}
              </div>
              <p id="contact-photo-status" role="status" className={photoStatus === 'error' ? 'mt-2 text-sm font-semibold text-danger' : 'sr-only'}>
                {photoStatus === 'error' && t('We could not read that photo. Try a screenshot of it, or send it on WhatsApp.')}
                {photo && t('Photo added')}
              </p>
            </div>
            {/* Honeypot: hidden from people, tempting to bots */}
            <div className="sr-only" aria-hidden="true">
              <input {...bind('website')} tabIndex={-1} autoComplete="off" />
            </div>
            <button
              type="submit" disabled={status === 'sending' || photoStatus === 'working'}
              className="btn-solar w-full min-h-15 text-lg rounded-xl! disabled:opacity-70"
            >
              {status === 'sending'
                ? <><Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" /> {t('Sending')}</>
                : <><Send className="w-5 h-5" aria-hidden="true" /> {t('Send enquiry')}</>}
            </button>
            <p className="text-sm text-on-surface-variant">{t('Your details go to the SunSpark team so they can reply to you.')}</p>
            <div role="status">
              {status === 'limited' && <p className="font-semibold text-danger">{t('You have sent several enquiries already. Please wait ten minutes, or call us.')}</p>}
              {status === 'error' && (
                <p className="font-semibold text-danger">
                  {t('We could not send your enquiry. Your details are still here, so you can try again.')} <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="underline">{t('Send it on WhatsApp')}</a>
                </p>
              )}
            </div>
          </form>
          )}
        </Reveal>
      </div>
    </Section>
  );
};
