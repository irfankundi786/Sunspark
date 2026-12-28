import React, { useState } from 'react';
import { ArrowUpRight, Map, MapPin } from 'lucide-react';
import { OFFICES } from '../data/site';
import { isUrdu, t } from '../lib/i18n';

/** The offices. Google Maps loads only when a visitor asks for it, so it never slows the page. */
export const OfficeMap = ({ iconClass }) => {
  const [open, setOpen] = useState(null);
  return OFFICES.map(({ label, address, map }) => {
    const query = encodeURIComponent(map);
    const shown = open === label;
    return (
      <div key={label} className="flex gap-4">
        <MapPin className={iconClass} aria-hidden="true" />
        <div className="flex-1 min-w-0">
          <p><span className="block text-base text-white/75">{t(label)}</span><span className="font-semibold">{t(address)}</span></p>
          <p className="flex flex-wrap gap-x-6 text-base">
            <button type="button" aria-expanded={shown} onClick={() => setOpen(shown ? null : label)} className="inline-flex items-center gap-1.5 min-h-11 font-semibold text-solar underline underline-offset-4">
              <Map className="w-4 h-4" aria-hidden="true" /> {shown ? t('Hide map') : t('Show map')}
            </button>
            <a href={`https://www.google.com/maps/search/?api=1&query=${query}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 min-h-11 font-semibold hover:text-solar">
              {t('Open in Google Maps')} <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </p>
          {shown && (
            <iframe
              title={`${t(label)}: ${t(address)}`} src={`https://www.google.com/maps?q=${query}&hl=${isUrdu() ? 'ur' : 'en'}&z=15&output=embed`}
              loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="mt-2 w-full h-64 rounded-2xl border border-white/15 bg-navy-950"
            />
          )}
        </div>
      </div>
    );
  });
};
