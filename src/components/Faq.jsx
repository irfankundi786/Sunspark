import React from 'react';
import { Plus } from 'lucide-react';
import { FAQS } from '../data/site';
import { Reveal, Section, SectionHeading } from './ui/Reveal';

export const Faq = () => (
  <Section id="faq" aria-labelledby="faq-heading" tone="soft" sheet>
    <div className="max-w-7xl mx-auto px-4 sm:px-8 grid lg:grid-cols-[2fr_3fr] gap-10 lg:gap-20">
      <SectionHeading id="faq-heading" title="Questions worth asking before you buy" className="lg:sticky lg:top-28 self-start" />
      <Reveal className="spots space-y-3">
        {FAQS.map(({ q, a }) => (
          <details key={q} className="faq-item panel spot group rounded-2xl px-5 sm:px-7">
            <summary className="flex items-center justify-between gap-6 py-5 md:py-6 cursor-pointer list-none text-lg md:text-xl font-bold text-on-surface hover:text-primary transition-colors [&::-webkit-details-marker]:hidden">
              {q}
              <Plus className="w-6 h-6 shrink-0 text-primary transition-transform duration-300 group-open:rotate-45" aria-hidden="true" />
            </summary>
            <p className="pb-6 pr-10 text-lg text-on-surface-variant leading-relaxed max-w-2xl">{a}</p>
          </details>
        ))}
      </Reveal>
    </div>
  </Section>
);
