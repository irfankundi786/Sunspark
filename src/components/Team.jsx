import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { TEAM } from '../data/site';
import { whatsappLink } from '../lib/contact';
import { t } from '../lib/i18n';
import { Reveal, Section, SectionHeading } from './ui/Reveal';

/**
 * Desktop: a row of portraits where the one you point at (or tab to) opens up.
 * Tablets show every card open; phones swipe through them.
 */
export const Team = () => {
  const [active, setActive] = useState(0);
  return (
    <Section id="team" aria-labelledby="team-heading" tone="navy">
      <div className="wrap">
        <SectionHeading id="team-heading" title={t('The people you will deal with')} onNavy className="mb-8 md:mb-12">
          {t('From the first call to the finished roof, you know who you are talking to.')}
        </SectionHeading>
        <Reveal depth>
          <ul className="spots no-scrollbar flex sm:grid sm:grid-cols-2 lg:flex gap-4 lg:h-[36rem] max-sm:-mx-4 max-sm:px-4 max-sm:scroll-px-4 max-sm:overflow-x-auto max-sm:snap-x max-sm:snap-mandatory">
            {TEAM.map((member, i) => (
              <li
                key={member.name}
                onPointerEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                data-open={active === i}
                className="team-card spot group relative overflow-hidden rounded-[2rem] bg-navy-800 max-lg:aspect-[4/5] max-sm:w-[80vw] max-sm:shrink-0 max-sm:snap-start"
              >
                <img src={member.image} alt={t('Portrait of {name}', { name: t(member.name) })} width="640" height="800" loading="lazy" className="absolute inset-0 w-full h-full object-cover object-top" />
                <div className="absolute inset-0 bg-linear-to-t from-navy-950 from-5% via-navy-950/75 via-32% to-transparent to-62%" aria-hidden="true" />
                {/* Fixed width, so the text does not re-wrap while the card opens */}
                <div className="team-text absolute start-0 bottom-0 p-6 lg:p-7 w-full lg:w-[25rem]">
                  <h3 className="font-display text-2xl lg:text-3xl font-bold leading-tight text-balance">{t(member.name)}</h3>
                  <p className="mt-1.5 text-lg text-white/85">{t(member.role)}</p>
                  <a
                    href={whatsappLink(t('Hi! I would like to speak with {name} at SunSpark.', { name: t(member.name) }))} target="_blank" rel="noopener noreferrer"
                    aria-label={t('Message SunSpark and ask for {name}', { name: t(member.name) })}
                    className="mt-4 inline-flex items-center gap-1.5 min-h-11 font-bold text-solar underline underline-offset-4"
                  >
                    {t('Send a message')} <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
                <p className="team-label absolute inset-x-3 bottom-7 text-center text-xl font-bold leading-snug text-balance" aria-hidden="true">{t(member.name)}</p>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </Section>
  );
};
