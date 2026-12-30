import React, { useState } from 'react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { PROJECTS } from '../data/site';
import { whatsappLink } from '../lib/contact';
import { t } from '../lib/i18n';
import { projectLink, projectTitle, sectionLink } from '../lib/page';
import { monthlyUnitsFrom, SUN_HOURS_PER_DAY, SYSTEM_EFFICIENCY } from '../lib/solarEstimate';
import { Gallery, Shot } from './Projects';
import { Reveal, Section, SectionHeading } from './ui/Reveal';

const card = 'panel rounded-[2rem] p-6 sm:p-9';

/** One installation: /projects/<slug>/. The city and the story appear once they are filled in in site.js. */
export const ProjectPage = ({ project }) => {
  const [open, setOpen] = useState(null);
  const { photos, capacity, title, city, date, solarKw } = project;
  const name = projectTitle(project);
  const portrait = photos.findIndex(({ src }) => src.endsWith('a.webp'));
  const others = [0, 1, 2].filter((n) => n !== portrait);
  const facts = [
    [t('Size'), t(capacity)],
    [t('Type of work'), t(title)],
    city && [t('City'), t(city)],
    date && [t('Completed'), t(date)],
  ].filter(Boolean);
  const story = [
    [t('What the customer needed'), project.need],
    [t('What we installed'), project.work],
    [t('The result'), project.result],
  ].filter(([, text]) => text);

  return (
    <>
      <Section id="projects" aria-labelledby="project-heading" tone="navy" className="-mt-20 pt-32! sm:pt-36!">
        <div className="relative wrap">
          <nav aria-label={t('You are here')} className="text-white/80">
            <ol className="flex flex-wrap items-center gap-x-2">
              <li><a href={sectionLink('#home')} className="inline-block py-2 hover:text-solar underline underline-offset-4">{t('Home')}</a></li>
              <li aria-hidden="true">/</li>
              <li><a href={sectionLink('#projects')} className="inline-block py-2 hover:text-solar underline underline-offset-4">{t('Projects')}</a></li>
            </ol>
          </nav>
          <h1 id="project-heading" className="mt-4 max-w-4xl text-4xl md:text-6xl font-extrabold tracking-tight leading-[1.05] text-balance">{name}</h1>
          <p className="mt-5 text-lg md:text-xl text-white/80">{t('Every photo here is a SunSpark installation. Open one to look closer.')}</p>
          <div className="mt-8 md:mt-10 grid grid-cols-[4fr_5fr] grid-rows-2 gap-2.5 sm:gap-4 h-[24rem] sm:h-[32rem] lg:h-[clamp(26rem,64svh,42rem)]">
            <Shot eager photo={photos[portrait]} className="row-span-2" onOpen={() => setOpen(portrait)} />
            {others.map((n, k) => <Shot eager key={n} photo={photos[n]} delay={0.12 * (k + 1)} onOpen={() => setOpen(n)} />)}
          </div>
        </div>
      </Section>

      <Section id="project-details" aria-labelledby="details-heading">
        <div className="relative wrap grid lg:grid-cols-[1fr_1.25fr] gap-5 sm:gap-6 items-start">
          <Reveal className={card}>
            <h2 id="details-heading" className="text-2xl sm:text-3xl font-bold text-on-surface">{t('About this project')}</h2>
            <dl className="mt-5 divide-y divide-surface-container-high text-lg">
              {facts.map(([term, value]) => (
                <div key={term} className="flex justify-between gap-6 py-3.5">
                  <dt className="text-on-surface-variant">{term}</dt>
                  <dd className="font-bold text-on-surface text-end">{value}</dd>
                </div>
              ))}
            </dl>
            <a
              href={whatsappLink(t('Hi! I saw this project on your website: {title}. I would like something similar.', { title: name }))}
              target="_blank" rel="noopener noreferrer" className="btn-solar mt-6 px-6 py-3.5"
            >
              <MessageCircle className="w-5 h-5" aria-hidden="true" /> {t('Ask for one like this')}
            </a>
          </Reveal>

          <div className="grid gap-5 sm:gap-6">
            {story.map(([heading, text]) => (
              <Reveal key={heading} className={card}>
                <h2 className="text-2xl font-bold text-on-surface">{heading}</h2>
                <p className="mt-3 text-lg leading-relaxed text-on-surface-variant">{t(text)}</p>
              </Reveal>
            ))}
            {solarKw && (
              <Reveal delay={0.1} className={card}>
                <h2 className="text-2xl font-bold text-on-surface">{t('How much can {size} of solar make?', { size: t(capacity) })}</h2>
                <p className="mt-3 text-lg leading-relaxed text-on-surface-variant">
                  {t('About {units} units in an average month, assuming {hours} sun hours a day and {percent}% system efficiency. This is a general estimate for the size, not a meter reading from this project.', {
                    units: Math.round(monthlyUnitsFrom(solarKw) / 10) * 10, hours: SUN_HOURS_PER_DAY, percent: SYSTEM_EFFICIENCY * 100,
                  })}
                </p>
              </Reveal>
            )}
            <Reveal delay={0.15} className={card}>
              <h2 className="text-2xl font-bold text-on-surface">{t('What size would you need?')}</h2>
              <p className="mt-3 text-lg leading-relaxed text-on-surface-variant">{t('Enter the amount and units from your electricity bill to see a suggested size and saving.')}</p>
              <a href={sectionLink('#calculator')} className="mt-4 inline-flex items-center gap-2 py-2 font-bold text-primary underline underline-offset-4">
                {t('Get a quick estimate')} <ArrowRight className="w-5 h-5 rtl:rotate-180" aria-hidden="true" />
              </a>
            </Reveal>
          </div>
        </div>
      </Section>

      <Section id="more-projects" aria-labelledby="more-heading" tone="soft">
        <div className="relative wrap">
          <SectionHeading id="more-heading" title={t('More of our projects')} className="mb-8 md:mb-10" />
          <ul className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {PROJECTS.filter((other) => other !== project).map((other) => (
              <li key={other.slug}>
                <a href={projectLink(other)} className="panel group block h-full rounded-2xl overflow-hidden">
                  <img src={other.photos[0].src} alt="" loading="lazy" className="w-full aspect-4/3 object-cover transition-transform duration-700 group-hover:scale-105" />
                  <span className="relative block p-4 sm:p-5 font-bold text-on-surface sm:text-lg leading-snug">{projectTitle(other)}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Section>
      {open !== null && <Gallery project={project} start={open} onClose={() => setOpen(null)} />}
    </>
  );
};
