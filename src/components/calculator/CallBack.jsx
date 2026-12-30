import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Loader2, PhoneCall } from 'lucide-react';
import { t } from '../../lib/i18n';
import { isValidPhone, submitLead } from '../../lib/lead';

const EMPTY = { name: '', phone: '', website: '' };
const field = 'w-full h-12 px-4 rounded-xl bg-white/10 border-2 border-white/45 hover:border-white/70 focus:border-solar aria-invalid:border-solar text-white font-semibold transition-colors';

/** For visitors who do not use WhatsApp: sends the result with a phone number, like the contact form. */
export const CallBack = ({ result, name = '', phone = '' }) => {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState('idle');
  const [sentTo, setSentTo] = useState('');
  const nameRef = useRef(null);
  const sentRef = useRef(null);
  const bind = (key) => ({ id: `callback-${key}`, name: key, value: form[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }) });

  useEffect(() => { if (open) nameRef.current?.focus({ preventScroll: true }); }, [open]);
  useEffect(() => { if (status === 'sent') sentRef.current?.focus({ preventScroll: true }); }, [status]);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!isValidPhone(form.phone)) {
      setStatus('phone');
      document.getElementById('callback-phone')?.focus();
      return;
    }
    setStatus('sending');
    try {
      await submitLead({ ...form, message: result, source: 'calculator' });
      setSentTo(form.name.trim());
      setForm(EMPTY);
      setStatus('sent');
    } catch (error) {
      setStatus(error.message === 'rate_limited' ? 'limited' : 'error');
    }
  };

  if (status === 'sent') {
    return (
      <p ref={sentRef} tabIndex={-1} role="status" className="mt-6 flex gap-3 font-semibold outline-none">
        <CheckCircle2 className="w-6 h-6 shrink-0 text-solar" aria-hidden="true" />
        <span>{t('Thank you, {name}. We have your enquiry.', { name: sentTo })} {t('Our team will reply on the number you gave us.')}</span>
      </p>
    );
  }
  if (!open) {
    return (
      <button type="button" onClick={() => { setForm({ ...EMPTY, name, phone }); setOpen(true); }} className="mt-4 min-h-11 inline-flex items-center gap-2 font-bold underline underline-offset-4 hover:text-solar">
        <PhoneCall className="w-5 h-5 text-solar" aria-hidden="true" /> {t('No WhatsApp? Ask us to call you')}
      </button>
    );
  }
  return (
    <form onSubmit={onSubmit} className="mt-6 pt-6 border-t border-white/15">
      <p className="font-semibold">{t('Leave your number and we will get this result with it.')}</p>
      <div className="mt-4 grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="callback-name" className="block mb-2 font-semibold">{t('Your name')}</label>
          <input ref={nameRef} {...bind('name')} required minLength={2} maxLength={80} autoComplete="name" className={field} />
        </div>
        <div>
          <label htmlFor="callback-phone" className="block mb-2 font-semibold">{t('Phone number')}</label>
          <input
            {...bind('phone')} type="tel" required maxLength={25} autoComplete="tel" className={field}
            aria-invalid={status === 'phone'} aria-describedby={status === 'phone' ? 'callback-status' : undefined}
          />
        </div>
      </div>
      {/* Honeypot: hidden from people, tempting to bots */}
      <div className="sr-only" aria-hidden="true"><input {...bind('website')} tabIndex={-1} autoComplete="off" /></div>
      <button type="submit" disabled={status === 'sending'} className="btn-solar mt-5 px-6 py-3 disabled:opacity-70">
        {status === 'sending' ? <><Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" /> {t('Sending')}</> : t('Send my number')}
      </button>
      <p id="callback-status" role="status" className="mt-3 font-semibold text-solar empty:hidden">
        {status === 'phone' && t('Enter a full phone number, such as 0300 1234567.')}
        {status === 'limited' && t('You have sent several enquiries already. Please wait ten minutes, or call us.')}
        {status === 'error' && t('We could not send your enquiry. Your details are still here, so you can try again.')}
      </p>
    </form>
  );
};
