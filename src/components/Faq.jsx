import React from 'react';
import { MessageCircle, Phone, Plus } from 'lucide-react';
import { FAQS, PHONES } from '../data/site';
import { whatsappLink } from '../lib/contact';
import { t } from '../lib/i18n';
import { Reveal, Section, SectionHeading } from './ui/Reveal';

export const Faq = () => (
  <Section id="faq" aria-labelledby="faq-heading" tone="soft">
    <div className="wrap grid lg:grid-cols-[2fr_3fr] gap-10 lg:gap-20">
      <div className="lg:sticky lg:top-28 self-start">
        <SectionHeading id="faq-heading" title={t('Questions worth asking before you buy')}>
          {t('Not listed here? Ask us directly.')}
        </SectionHeading>
        <Reveal delay={0.1} className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <a href={whatsappLink(t('Hi! I have a question about solar.'))} target="_blank" rel="noopener noreferrer" className="btn-solar px-6 py-3">
            <MessageCircle className="w-5 h-5" aria-hidden="true" /> {t('Ask on WhatsApp')}
          </a>
          <a href={PHONES[0].href} className="inline-flex items-center gap-2 min-h-11 font-bold text-primary underline underline-offset-4">
            <Phone className="w-5 h-5" aria-hidden="true" /> <bdi dir="ltr">{PHONES[0].label}</bdi>
          </a>
        </Reveal>
      </div>
      <Reveal className="spots space-y-3">
        {FAQS.map(({ q, a }) => (
          <details key={q} className="faq-item panel spot group rounded-2xl px-5 sm:px-7">
            <summary className="flex items-center justify-between gap-6 py-5 md:py-6 cursor-pointer list-none text-lg md:text-xl font-bold text-on-surface hover:text-primary transition-colors [&::-webkit-details-marker]:hidden">
              {t(q)}
              <Plus className="w-6 h-6 shrink-0 text-primary transition-transform duration-300 group-open:rotate-45" aria-hidden="true" />
            </summary>
            <p className="pb-6 pe-10 text-lg text-on-surface-variant leading-relaxed max-w-2xl">{t(a)}</p>
          </details>
        ))}
      </Reveal>
    </div>
  </Section>
);
