import React from 'react';
import { ArrowDownToLine, ArrowUpFromLine, ArrowUpRight, Check, FileText, MessageCircle } from 'lucide-react';
import { NET_BILLING } from '../data/site';
import { whatsappLink } from '../lib/contact';
import { t } from '../lib/i18n';
import { Reveal, Section, SectionHeading } from './ui/Reveal';

const external = { target: '_blank', rel: 'noopener noreferrer' };
const cardTitle = 'text-2xl font-bold tracking-tight text-on-surface';

const Flow = ({ icon: Icon, title, children, highlight }) => (
  <div className="flex gap-4">
    <span className={`w-12 h-12 shrink-0 rounded-full flex items-center justify-center ${highlight ? 'bg-solar text-navy-900' : 'bg-white/12 text-white'}`}><Icon className="w-6 h-6" aria-hidden="true" /></span>
    <div>
      <h3 className="text-xl font-bold">{title}</h3>
      <p className="mt-1 text-lg text-white/80 leading-relaxed">{children}</p>
    </div>
  </div>
);

const Checklist = ({ items, icon: Icon }) => (
  <ul className="mt-5 space-y-3">
    {items.map((item) => (
      <li key={item} className="flex items-start gap-3 text-lg text-on-surface-variant leading-relaxed"><Icon className="w-5 h-5 mt-1 shrink-0 text-primary" aria-hidden="true" />{t(item)}</li>
    ))}
  </ul>
);

export const NetBilling = () => (
  <Section id="net-metering" aria-labelledby="net-metering-heading" tone="light" sheet>
    <div className="wrap">
      <SectionHeading id="net-metering-heading" title={t('Net metering is now net billing')} className="mb-8 md:mb-12">
        {t('NEPRA changed the rules on 9 February 2026. If you apply for a new connection today, this is how it works.')}
      </SectionHeading>

      <div className="spots grid lg:grid-cols-2 gap-4 sm:gap-5">
        <Reveal depth>
          <div className="answer spot on-navy h-full rounded-[2rem] p-6 sm:p-9 text-white space-y-7">
            <Flow icon={ArrowDownToLine} title={t('Units you take from the grid')}>{t('Billed at your normal tariff.')}</Flow>
            <Flow icon={ArrowUpFromLine} title={t('Units you send to the grid')} highlight>
              {t('Credited at the national average energy purchase price. NEPRA sets it, it can change during your agreement, and it is normally well below your tariff.')}
            </Flow>
            <p className="pt-6 border-t border-white/15 text-lg text-white/80 leading-relaxed">{t('If your credit is more than your bill, it goes to your next bill or is paid to you every quarter.')}</p>
            <p className="text-xl font-bold text-solar text-balance">{t('So choose a system that matches your daytime use, and run heavy loads while the sun is up.')}</p>
          </div>
        </Reveal>
        <div className="grid gap-4 sm:gap-5">
          <Reveal depth delay={0.08}>
            <div className="panel spot h-full rounded-[2rem] p-6 sm:p-8">
              <h3 className={cardTitle}>{t('Who can apply')}</h3>
              <Checklist items={NET_BILLING.eligibility} icon={Check} />
            </div>
          </Reveal>
          <Reveal depth delay={0.12}>
            <div className="panel spot h-full rounded-[2rem] p-6 sm:p-8">
              <h3 className={cardTitle}>{t('Who approves it')}</h3>
              <dl className="mt-5 grid sm:grid-cols-2 gap-x-8 gap-y-5 text-lg text-on-surface-variant leading-relaxed">
                <div><dt className="font-bold text-on-surface">{t('25 kW or less')}</dt><dd>{t('Your electricity company (DISCO). There is no NEPRA fee.')}</dd></div>
                <div><dt className="font-bold text-on-surface">{t('More than 25 kW')}</dt><dd>{t('NEPRA must also agree. The fee is Rs. 1,000 per kW, paid once.')}</dd></div>
              </dl>
            </div>
          </Reveal>
        </div>
      </div>

      <Reveal className="mt-12 md:mt-16">
        <h3 className="text-3xl font-bold tracking-tight text-on-surface">{t('The steps, and how long each may take')}</h3>
      </Reveal>
      <ol className="mt-6 md:mt-8 grid gap-x-6 gap-y-7 md:grid-cols-2 lg:grid-cols-5">
        {NET_BILLING.steps.map(({ title, time, text }, i) => (
          <li key={title}>
            <Reveal delay={i * 0.07} className="h-full border-t-2 border-solar pt-4 max-md:border-t-0 max-md:border-s-2 max-md:pt-0 max-md:ps-5">
              <p className="font-bold text-primary">{t(time)}</p>
              <h4 className="mt-1 text-xl font-bold text-on-surface">{i + 1}. {t(title)}</h4>
              <p className="mt-2 text-on-surface-variant leading-relaxed">{t(text)}</p>
            </Reveal>
          </li>
        ))}
      </ol>

      <div className="spots mt-10 md:mt-14 grid lg:grid-cols-[3fr_2fr] gap-4 sm:gap-5">
        <Reveal depth>
          <div className="panel spot h-full rounded-[2rem] p-6 sm:p-8">
            <h3 className={cardTitle}>{t('Papers to keep ready')}</h3>
            <div className="[&>ul]:grid [&>ul]:sm:grid-cols-2 [&>ul]:gap-x-8 [&>ul]:space-y-0 [&>ul]:gap-y-3"><Checklist items={NET_BILLING.documents} icon={FileText} /></div>
            <p className="mt-5 text-on-surface-variant">{t('Your DISCO may ask for more, so check its list before you visit.')}</p>
          </div>
        </Reveal>
        <Reveal depth delay={0.08}>
          <div className="panel spot h-full rounded-[2rem] p-6 sm:p-8 flex flex-col items-start">
            <h3 className={cardTitle}>{t('Already have net metering?')}</h3>
            <p className="mt-4 text-lg text-on-surface-variant leading-relaxed">{t('Your licence and agreement stay valid until they end, and renewals follow the new rules. How older agreements are billed was under review in 2026, so ask your DISCO what applies to you.')}</p>
            <a href={whatsappLink(t('Hi! Can you check if my connection qualifies for net billing? I can send my electricity bill.'))} {...external} className="btn-solar mt-6 lg:mt-auto px-6 py-3.5">
              <MessageCircle className="w-5 h-5" aria-hidden="true" /> {t('Check my connection')}
            </a>
          </div>
        </Reveal>
      </div>

      <div className="mt-6 text-on-surface-variant">
        <p>{t('A summary of the official NEPRA notifications, checked on {date}. Rules can change, and the official text always applies.', { date: t(NET_BILLING.checked) })}</p>
        <ul className="mt-1 flex flex-wrap gap-x-6">
          {NET_BILLING.sources.map(({ label, url }) => (
            <li key={url}><a href={url} {...external} className="inline-flex items-center gap-1 min-h-11 font-semibold text-primary underline underline-offset-4">{t(label)} <ArrowUpRight className="w-4 h-4" aria-hidden="true" /></a></li>
          ))}
        </ul>
      </div>
    </div>
  </Section>
);
