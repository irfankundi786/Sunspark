import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Expand, MessageCircle, X } from 'lucide-react';
import { PROJECTS } from '../data/site';
import { whatsappLink } from '../lib/contact';
import { isUrdu, t } from '../lib/i18n';
import { projectLink, projectTitle } from '../lib/page';
import { ImageReveal, Reveal, Section, SectionHeading } from './ui/Reveal';

/** Native <dialog>, so the browser handles Escape, focus trapping and returning focus. */
export function Gallery({ project, start, onClose }) {
  const dialogRef = useRef(null);
  const swipeFrom = useRef(null);
  const [index, setIndex] = useState(start);
  const { photos } = project;
  const title = projectTitle(project);
  const forward = isUrdu() ? -1 : 1; // the right-hand side is "back" when reading right to left
  const move = (step) => setIndex((i) => (i + step + photos.length) % photos.length);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    document.documentElement.style.overflow = 'hidden';
    return () => {
      dialog.close();
      document.documentElement.style.overflow = '';
    };
  }, []);

  const arrow = 'absolute top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-navy-950/75 text-white flex items-center justify-center hover:bg-navy-950';
  return (
    <dialog
      ref={dialogRef}
      aria-label={title}
      onClose={onClose}
      onClick={(e) => e.target === dialogRef.current && onClose()}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') move(-forward);
        if (e.key === 'ArrowRight') move(forward);
      }}
      className="on-navy m-auto w-[min(64rem,calc(100vw-1.5rem))] max-h-[calc(100dvh-1.5rem)] max-w-none rounded-3xl bg-navy-900 text-white p-0 backdrop:bg-navy-950/85"
    >
      <div className="flex items-center justify-between gap-4 p-4 ps-6">
        <p className="font-bold sm:text-lg">{title}</p>
        <button type="button" onClick={onClose} aria-label={t('Close photos')} className="shrink-0 w-11 h-11 rounded-full hover:bg-white/10 flex items-center justify-center"><X /></button>
      </div>
      {/* Swipe on touch screens; vertical movement is left to the browser */}
      <div
        className="relative bg-navy-950 touch-pan-y select-none"
        onPointerDown={(e) => { swipeFrom.current = e.pointerType === 'mouse' ? null : e.clientX; }}
        onPointerUp={(e) => {
          const distance = swipeFrom.current === null ? 0 : e.clientX - swipeFrom.current;
          swipeFrom.current = null;
          if (Math.abs(distance) > 40) move(distance < 0 ? forward : -forward);
        }}
        onPointerCancel={() => { swipeFrom.current = null; }}
      >
        <img key={index} src={photos[index].src} alt={t(photos[index].alt)} draggable="false" className="photo-in w-full h-[min(56dvh,38rem)] object-contain" />
        <button type="button" onClick={() => move(-1)} aria-label={t('Previous photo')} className={`${arrow} start-3`}><ChevronLeft /></button>
        <button type="button" onClick={() => move(1)} aria-label={t('Next photo')} className={`${arrow} end-3`}><ChevronRight /></button>
      </div>
      <div className="p-4 sm:px-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <p aria-live="polite" className="basis-full text-white/85">{t('{n} of {total}', { n: index + 1, total: photos.length })}: {t(photos[index].alt)}</p>
        <div className="flex gap-2">
          {photos.map((item, i) => (
            <button
              key={item.src} type="button" onClick={() => setIndex(i)} aria-label={t('Photo {n}', { n: i + 1 })} aria-current={i === index ? 'true' : undefined}
              className={`w-16 h-12 rounded-lg overflow-hidden ring-2 transition-[opacity,box-shadow] ${i === index ? 'ring-solar' : 'ring-transparent opacity-60 hover:opacity-100'}`}
            >
              <img src={item.src} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
        <a
          href={whatsappLink(t('Hi! I saw this project on your website: {title}. I would like something similar.', { title }))}
          target="_blank" rel="noopener noreferrer" className="btn-solar px-5 py-3"
        >
          <MessageCircle className="w-5 h-5" aria-hidden="true" /> {t('Ask for one like this')}
        </a>
      </div>
    </dialog>
  );
}

/** One photo in a showcase card: wipes in, then zooms gently under the mouse. */
export const Shot = ({ photo, delay, className, eager, onOpen }) => (
  <button type="button" onClick={onOpen} aria-label={t('Enlarge photo: {name}', { name: t(photo.alt) })} className={`group relative rounded-2xl sm:rounded-3xl ${className}`}>
    <ImageReveal delay={delay} className="absolute inset-0 rounded-[inherit]">
      <img src={photo.src} alt={t(photo.alt)} loading={eager ? 'eager' : 'lazy'} className="w-full h-full object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.06]" />
    </ImageReveal>
    <span className="absolute end-3 top-3 w-10 h-10 rounded-full bg-navy-950/75 text-white flex items-center justify-center opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 [@media(hover:none)]:opacity-100" aria-hidden="true">
      <Expand className="w-4 h-4" />
    </span>
  </button>
);

export const Projects = () => {
  const [open, setOpen] = useState(null);
  const [current, setCurrent] = useState(0);
  const trackRef = useRef(null);

  const goTo = (index) => {
    const card = trackRef.current.children[Math.max(0, Math.min(PROJECTS.length - 1, index))];
    trackRef.current.scrollTo({
      left: card.offsetLeft - trackRef.current.children[0].offsetLeft,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  };
  const onScroll = () => {
    const track = trackRef.current;
    const scrolled = Math.abs(track.scrollLeft); // negative when the page reads right to left
    if (scrolled + track.clientWidth >= track.scrollWidth - 8) return setCurrent(PROJECTS.length - 1);
    const step = Math.abs(track.children[1].offsetLeft - track.children[0].offsetLeft);
    setCurrent(Math.round(scrolled / step));
  };
  const arrow = 'btn-glass w-13 h-13 disabled:opacity-35 disabled:pointer-events-none';

  return (
    <Section id="projects" aria-labelledby="projects-heading" tone="navy">
      <div className="relative wrap flex items-end justify-between gap-8 mb-8 md:mb-12">
        <SectionHeading id="projects-heading" title={t('Built by us, on real rooftops')} onNavy>
          {t('Every photo here is a SunSpark installation. Open one to look closer.')}
        </SectionHeading>
        <div className="hidden md:flex gap-3 shrink-0">
          <button type="button" onClick={() => goTo(current - 1)} disabled={current === 0} aria-label={t('Previous project')} className={arrow}><ChevronLeft /></button>
          <button type="button" onClick={() => goTo(current + 1)} disabled={current === PROJECTS.length - 1} aria-label={t('Next project')} className={arrow}><ChevronRight /></button>
        </div>
      </div>

      {/* Native scroll-snap: swipe, trackpad, keyboard and the arrows all work */}
      <ul
        ref={trackRef}
        onScroll={onScroll}
        className="no-scrollbar relative flex gap-5 lg:gap-8 overflow-x-auto snap-x snap-mandatory px-4 scroll-px-4 sm:px-[max(2rem,calc((100%-var(--wrap))/2+2rem))] sm:scroll-px-[max(2rem,calc((100%-var(--wrap))/2+2rem))]"
      >
        {PROJECTS.map((project) => {
          const portrait = project.photos.findIndex((p) => p.src.endsWith('a.webp'));
          const others = [0, 1, 2].filter((n) => n !== portrait);
          return (
            <li key={project.slug} className="snap-start shrink-0 w-[88vw] sm:w-[80vw] max-w-[60rem]">
              <div className="grid grid-cols-[4fr_5fr] grid-rows-2 gap-2.5 sm:gap-4 h-[24rem] sm:h-[30rem] lg:h-[clamp(24rem,58svh,40rem)]">
                <Shot photo={project.photos[portrait]} className="row-span-2" onOpen={() => setOpen({ project, start: portrait })} />
                {others.map((n, k) => (
                  <Shot key={n} photo={project.photos[n]} delay={0.12 * (k + 1)} onOpen={() => setOpen({ project, start: n })} />
                ))}
              </div>
              <Reveal delay={0.15} className="mt-5 sm:mt-6 flex items-baseline gap-4 sm:gap-6">
                <p className="font-display text-4xl sm:text-6xl font-extrabold tracking-tight text-solar whitespace-nowrap">{t(project.capacity)}</p>
                <div>
                  <h3 className="text-lg sm:text-2xl font-bold leading-snug">{t(project.title)}{project.city && `, ${t(project.city)}`}</h3>
                  <a href={projectLink(project)} aria-label={t('See this project: {title}', { title: projectTitle(project) })} className="inline-flex items-center gap-2 py-2 font-semibold text-solar underline underline-offset-4">
                    {t('See this project')} <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                  </a>
                </div>
              </Reveal>
            </li>
          );
        })}
      </ul>
      <p className="relative mt-6 text-center text-white/75 md:hidden" aria-live="polite">{t('{n} of {total}', { n: current + 1, total: PROJECTS.length })}</p>
      {open && <Gallery {...open} onClose={() => setOpen(null)} />}
    </Section>
  );
};
