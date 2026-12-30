import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowDown, ChevronDown } from 'lucide-react';
import { EASE } from '../lib/motion';
import { isUrdu, t } from '../lib/i18n';
import { LeadDetails } from './calculator/parts';
import { detailsFor, TOOLS } from './calculator/tools';
import { Reveal, Section, SectionHeading } from './ui/Reveal';

const START = {
  city: '', name: '', phone: '',
  units: '', estimated: false, type: 'hybrid', backup: '1', hours: '4', isProtected: false, systemKw: 5,
  panelWatts: 500,
  costPerUnit: '',
  pricePerWatt: '', batteryCost: '', otherCost: '', monthlySaving: '',
  batteryKwh: 5, loadWatts: 500,
  appliances: [
    { name: 'Ceiling fan', qty: 4, watts: 75, hours: 12 },
    { name: 'LED light', qty: 8, watts: 12, hours: 6 },
    { name: 'Refrigerator', qty: 1, watts: 150, hours: 10 },
    { name: 'Air conditioner', qty: 0, watts: 1500, hours: 6 },
    { name: 'Television', qty: 1, watts: 100, hours: 5 },
    { name: 'Water pump', qty: 0, watts: 750, hours: 1 },
    { name: 'Washing machine', qty: 0, watts: 500, hours: 1 },
    { name: 'Iron', qty: 0, watts: 1000, hours: 0.5 },
  ],
};

export const Calculator = () => {
  const [state, setState] = useState(START);
  const [toolId, setToolId] = useState(TOOLS[0].id);
  const tabsRef = useRef(null);
  const set = (patch) => setState((current) => ({ ...current, ...patch }));
  const tool = TOOLS.find(({ id }) => id === toolId);
  const answerRef = useRef(null);
  const summary = tool.summary?.(state);

  const open = (id) => {
    setToolId(id);
    const tab = tabsRef.current.querySelector(`#tab-${id}`);
    tab.focus({ preventScroll: true });
    // Slide the tab into view on phones, and bring the top of the tool back if it has scrolled away
    tab.scrollIntoView({ block: 'nearest', inline: 'center' });
  };
  // On phones the answer is below the form, so bring it into view once it has been drawn
  const showAnswer = () => {
    if (window.matchMedia('(min-width: 1024px)').matches) return;
    setTimeout(() => answerRef.current?.scrollIntoView({ block: 'start' }), 60);
  };
  const onKeyDown = (e) => {
    const forward = isUrdu() ? -1 : 1;
    const step = { ArrowRight: forward, ArrowLeft: -forward }[e.key];
    if (!step) return;
    e.preventDefault();
    const index = TOOLS.findIndex(({ id }) => id === toolId);
    open(TOOLS[(index + step + TOOLS.length) % TOOLS.length].id);
  };

  const showWorking = tool.Working && state.estimated;

  return (
    <Section id="calculator" aria-labelledby="calculator-heading" tone="soft">
      <div className="wrap">
        <SectionHeading id="calculator-heading" title={t('Work out the numbers yourself')} className="mb-8 md:mb-12">
          {t('Five quick calculators for your savings, system size, expenses, budget and backup. They share your answers, so you only enter things once.')}
        </SectionHeading>

        <Reveal className="spots">
          <div ref={tabsRef} role="tablist" aria-label={t('Calculators')} onKeyDown={onKeyDown} className="no-scrollbar scroll-mt-24 flex lg:grid lg:grid-cols-5 gap-2 sm:gap-3 overflow-x-auto max-sm:-mx-4 max-sm:px-4 py-1">
            {TOOLS.map(({ id, label, icon: Icon }) => {
              const selected = id === toolId;
              return (
                <button
                  key={id} id={`tab-${id}`} type="button" role="tab" aria-selected={selected} aria-controls="calculator-panel" tabIndex={selected ? 0 : -1}
                  onClick={() => open(id)}
                  className={`panel spot shrink-0 flex items-center gap-2.5 min-h-14 px-5 rounded-2xl font-bold whitespace-nowrap transition-colors duration-300 ${selected ? 'text-navy-900' : 'text-on-surface'}`}
                >
                  {selected && <motion.span layoutId="calculator-tab" className="absolute -inset-px rounded-2xl bg-solar" transition={{ duration: 0.45, ease: EASE }} />}
                  <Icon className={`relative w-5 h-5 ${selected ? '' : 'text-primary'}`} aria-hidden="true" />
                  <span className="relative">{t(label)}</span>
                </button>
              );
            })}
          </div>

          <div id="calculator-panel" role="tabpanel" aria-labelledby={`tab-${toolId}`} className="mt-4 sm:mt-5">
            <div className="grid lg:grid-cols-2 gap-4 sm:gap-5 items-start">
            <div className="panel spot rounded-[2rem] p-5 sm:p-9">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={toolId} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.22 }} className="space-y-8">
                  <h3 className="text-2xl font-bold text-on-surface text-balance">{t(tool.intro)}</h3>
                  <tool.Form s={state} set={set} showAnswer={showAnswer} open={open} />
                  {!showWorking && <details className="group/how border-t border-surface-container-high pt-2">
                    <summary className="flex items-center justify-between gap-4 min-h-11 cursor-pointer list-none font-bold text-primary [&::-webkit-details-marker]:hidden">
                      {t('How this is worked out')} <ChevronDown className="w-5 h-5 transition-transform duration-300 group-open/how:rotate-180" aria-hidden="true" />
                    </summary>
                    <ul className="mt-2 ps-5 list-disc space-y-2 text-on-surface-variant leading-relaxed">
                      {tool.how().map((line, i) => <li key={i}>{line}</li>)}
                    </ul>
                  </details>}
                </motion.div>
              </AnimatePresence>
              {summary && (
                <button
                  type="button" onClick={() => answerRef.current.scrollIntoView({ block: 'start' })}
                  className="lg:hidden sticky bottom-[calc(1.5rem+var(--bar))] z-10 mt-6 min-h-14 max-w-[calc(100%-3.5rem)] px-5 rounded-2xl bg-navy-900 dark:bg-navy-700 text-white font-bold flex items-center gap-2.5 shadow-[0_12px_30px_-8px_rgb(2_8_20/0.7)] ring-1 ring-white/20"
                >
                  {summary} <ArrowDown className="w-4 h-4 text-solar" aria-hidden="true" /><span className="sr-only">{t('See the full result')}</span>
                </button>
              )}
            </div>
            <div ref={answerRef} aria-live="polite" className="scroll-mt-24 on-navy answer spot lg:sticky lg:top-24 text-white rounded-[2rem] p-6 sm:p-10 flex flex-col justify-center min-h-80 lg:min-h-[30rem]">
              <motion.div key={toolId} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }}>
                <LeadDetails.Provider value={{ city: state.city, name: state.name, phone: state.phone, set, lines: detailsFor(toolId, state) }}>
                  <tool.Answer s={state} set={set} open={open} />
                </LeadDetails.Provider>
              </motion.div>
            </div>
            </div>
            {/* Outside the two columns, or the sticky answer would slide over it */}
            {showWorking && <tool.Working s={state} />}
          </div>
        </Reveal>
      </div>
    </Section>
  );
};
