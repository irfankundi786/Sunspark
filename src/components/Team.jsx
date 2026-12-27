import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { TEAM } from '../data/site';
import { whatsappLink } from '../lib/contact';
import { Reveal, Section, SectionHeading } from './ui/Reveal';

/**
 * Desktop: a row of portraits where the one you point at (or tab to) opens up.
 * Tablets show every card open; phones swipe through them.
 */
export const Team = () => {
  const [active, setActive] = useState(0);
  return (
    <Section id="team" aria-labelledby="team-heading" tone="navy">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <SectionHeading id="team-heading" title="The people you will deal with" onNavy className="mb-12 md:mb-16">
          From the first call to the finished roof, you know who you are talking to.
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
                <img src={member.image} alt={`Portrait of ${member.name}`} width="640" height="800" loading="lazy" className="absolute inset-0 w-full h-full object-cover object-top" />
                <div className="absolute inset-0 bg-linear-to-t from-navy-950 from-5% via-navy-950/75 via-32% to-transparent to-62%" aria-hidden="true" />
                {/* Fixed width, so the text does not re-wrap while the card opens */}
                <div className="team-text absolute left-0 bottom-0 p-6 lg:p-7 w-full lg:w-[25rem]">
                  <h3 className="font-display text-2xl lg:text-3xl font-bold leading-tight text-balance">{member.name}</h3>
                  <p className="mt-1.5 text-lg text-white/85">{member.role}</p>
                  <a
                    href={whatsappLink(`Hi! I would like to speak with ${member.name} at SunSpark.`)} target="_blank" rel="noopener noreferrer"
                    aria-label={`Message SunSpark and ask for ${member.name}`}
                    className="mt-4 inline-flex items-center gap-1.5 min-h-11 font-bold text-solar underline underline-offset-4"
                  >
                    Send a message <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
                <p className="team-label absolute inset-x-3 bottom-7 text-center text-xl font-bold leading-snug text-balance" aria-hidden="true">{member.name}</p>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </Section>
  );
};
