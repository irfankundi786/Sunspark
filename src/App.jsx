/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { lazy, Suspense, useState, useEffect } from 'react';
import { flushSync } from 'react-dom';
import { MotionConfig } from 'motion/react';
import { t } from './lib/i18n.js';
import { afterLoad, trackSpotlight } from './lib/motion.js';
import { startTracking } from './lib/track.js';
import { currentProject } from './lib/page.js';

import { Header } from './components/Header.jsx';
import { Hero } from './components/Hero.jsx';
import { About } from './components/About.jsx';
import { Services } from './components/Services.jsx';
import { HowItWorks } from './components/HowItWorks.jsx';
import { Products } from './components/Products.jsx';
import { Process } from './components/Process.jsx';
import { Projects } from './components/Projects.jsx';
import { ProjectPage } from './components/ProjectPage.jsx';
import { Reviews } from './components/Reviews.jsx';
import { Calculator } from './components/Calculator.jsx';
import { Team } from './components/Team.jsx';
import { NetBilling } from './components/NetBilling.jsx';
import { Faq } from './components/Faq.jsx';
import { Contact } from './components/Contact.jsx';
import { Footer } from './components/Footer.jsx';
import { ContactBar } from './components/ContactBar.jsx';

// Not needed for the first screen, so it loads just after it
const Chatbot = lazy(() => import('./components/Chatbot.jsx'));

export default function App() {
  const [darkMode, setDarkMode] = useState(false);
  // The chatbot waits until the page has loaded, so it never competes with the first screen
  const [chatReady, setChatReady] = useState(false);
  // Set by the "Ask about this" links so the contact form opens on the right service
  const [service, setService] = useState('');

  // index.html applies the saved theme before first paint; pick up whatever it set
  useEffect(() => setDarkMode(document.documentElement.classList.contains('dark')), []);
  useEffect(() => afterLoad(() => setChatReady(true)), []);

  const project = currentProject();

  useEffect(trackSpotlight, []);
  useEffect(startTracking, []);

  // The new theme opens as a circle from the button; browsers without view transitions just switch
  const toggleTheme = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    const [x, y] = [box.left + box.width / 2, box.top + box.height / 2];
    const apply = () => {
      flushSync(() => setDarkMode(!darkMode));
      document.documentElement.classList.toggle('dark', !darkMode);
      try {
        localStorage.setItem('theme', darkMode ? 'light' : 'dark');
      } catch {
        // Storage can be blocked; the toggle still works for this visit
      }
    };
    if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return apply();
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    document.startViewTransition(apply).ready.then(
      () => document.documentElement.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 750, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', pseudoElement: '::view-transition-new(root)' }
      ),
      () => {} // skipped, for example when the tab is hidden: the theme has still changed
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:z-[200] focus:top-3 focus:start-3 focus:px-5 focus:py-3 focus:rounded-full focus:bg-solar focus:text-navy-900 focus:font-bold">{t('Skip to content')}</a>
      <Header darkMode={darkMode} onToggleTheme={toggleTheme} />
      <main id="main" tabIndex={-1} className="outline-none">
        {project ? <ProjectPage project={project} /> : (
          <>
            <Hero />
            <About />
            <Services onEnquire={setService} />
            <HowItWorks />
            <Products />
            <Process />
            <Projects />
            <Reviews />
            <Calculator />
            <Team />
            <NetBilling />
            <Faq />
          </>
        )}
        <Contact service={service} setService={setService} />
      </main>
      <Footer onEnquire={setService} />
      <ContactBar />
      {chatReady && <Suspense fallback={null}><Chatbot /></Suspense>}
    </MotionConfig>
  );
}
