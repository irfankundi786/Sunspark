import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { PROJECTS } from '../data/site';
import { ImageReveal, Reveal, Section, SectionHeading } from './ui/Reveal';

/** Native <dialog>, so the browser handles Escape, focus trapping and returning focus. */
function Gallery({ project, start, onClose }) {
  const dialogRef = useRef(null);
  const [index, setIndex] = useState(start);
  const { photos } = project;
  const title = `${project.capacity} ${project.title}`;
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
        if (e.key === 'ArrowLeft') move(-1);
        if (e.key === 'ArrowRight') move(1);
      }}
      className="on-navy m-auto w-[min(64rem,calc(100vw-1.5rem))] max-w-none rounded-3xl bg-navy-900 text-white p-0 backdrop:bg-navy-950/85"
    >
      <div className="flex items-center justify-between gap-4 p-4 pl-6">
        <p className="font-bold sm:text-lg">{title}</p>
        <button type="button" onClick={onClose} aria-label="Close photos" className="shrink-0 w-11 h-11 rounded-full hover:bg-white/10 flex items-center justify-center"><X /></button>
      </div>
      <div className="relative bg-navy-950">
        <img src={photos[index].src} alt={photos[index].alt} className="w-full h-[min(65dvh,40rem)] object-contain" />
        <button type="button" onClick={() => move(-1)} aria-label="Previous photo" className={`${arrow} left-3`}><ChevronLeft /></button>
        <button type="button" onClick={() => move(1)} aria-label="Next photo" className={`${arrow} right-3`}><ChevronRight /></button>
      </div>
      <p aria-live="polite" className="p-4 px-6 text-white/80">{index + 1} of {photos.length}: {photos[index].alt}</p>
    </dialog>
  );
}

/** One photo in a showcase card: wipes in, then zooms gently under the mouse. */
const Shot = ({ photo, delay, className, onOpen }) => (
  <button type="button" onClick={onOpen} aria-label={`Enlarge photo: ${photo.alt}`} className={`group relative rounded-2xl sm:rounded-3xl ${className}`}>
    <ImageReveal delay={delay} className="absolute inset-0 rounded-[inherit]">
      <img src={photo.src} alt={photo.alt} loading="lazy" className="w-full h-full object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.06]" />
    </ImageReveal>
    <span className="absolute right-3 top-3 w-10 h-10 rounded-full bg-navy-950/75 text-white flex items-center justify-center opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100" aria-hidden="true">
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
    if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 8) return setCurrent(PROJECTS.length - 1);
    const step = track.children[1].offsetLeft - track.children[0].offsetLeft;
    setCurrent(Math.round(track.scrollLeft / step));
  };
  const arrow = 'btn-glass w-13 h-13 disabled:opacity-35 disabled:pointer-events-none';

  return (
    <Section id="projects" aria-labelledby="projects-heading" tone="navy">
      <div className="relative max-w-7xl mx-auto px-4 sm:px-8 flex items-end justify-between gap-8 mb-10 md:mb-14">
        <SectionHeading id="projects-heading" title="Built by us, on real rooftops" onNavy>
          Every photo here is a SunSpark installation. Open one to look closer.
        </SectionHeading>
        <div className="hidden md:flex gap-3 shrink-0">
          <button type="button" onClick={() => goTo(current - 1)} disabled={current === 0} aria-label="Previous project" className={arrow}><ChevronLeft /></button>
          <button type="button" onClick={() => goTo(current + 1)} disabled={current === PROJECTS.length - 1} aria-label="Next project" className={arrow}><ChevronRight /></button>
        </div>
      </div>

      {/* Native scroll-snap: swipe, trackpad, keyboard and the arrows all work */}
      <ul
        ref={trackRef}
        onScroll={onScroll}
        className="no-scrollbar relative flex gap-5 lg:gap-8 overflow-x-auto snap-x snap-mandatory px-4 sm:px-8 scroll-px-4 sm:scroll-px-8 min-[80rem]:px-[calc((100vw-80rem)/2+2rem)] min-[80rem]:scroll-px-[calc((100vw-80rem)/2+2rem)]"
      >
        {PROJECTS.map((project, i) => {
          const portrait = project.photos.findIndex((p) => p.src.endsWith('a.webp'));
          const others = [0, 1, 2].filter((n) => n !== portrait);
          return (
            <li key={i} className="snap-start shrink-0 w-[88vw] sm:w-[80vw] max-w-[60rem]">
              <div className="grid grid-cols-[4fr_5fr] grid-rows-2 gap-2.5 sm:gap-4 h-[24rem] sm:h-[30rem] lg:h-[clamp(24rem,58svh,40rem)]">
                <Shot photo={project.photos[portrait]} className="row-span-2" onOpen={() => setOpen({ project, start: portrait })} />
                {others.map((n, k) => (
                  <Shot key={n} photo={project.photos[n]} delay={0.12 * (k + 1)} onOpen={() => setOpen({ project, start: n })} />
                ))}
              </div>
              <Reveal delay={0.15} className="mt-5 sm:mt-6 flex items-baseline gap-4 sm:gap-6">
                <p className="font-display text-4xl sm:text-6xl font-extrabold tracking-tight text-solar whitespace-nowrap">{project.capacity}</p>
                <h3 className="text-lg sm:text-2xl font-bold leading-snug">{project.title}</h3>
              </Reveal>
            </li>
          );
        })}
      </ul>
      <p className="relative mt-6 text-center text-white/75 md:hidden" aria-live="polite">{current + 1} of {PROJECTS.length}</p>
      {open && <Gallery {...open} onClose={() => setOpen(null)} />}
    </Section>
  );
};
