import { useCallback, useSyncExternalStore } from 'react';

// One timing vocabulary for the whole site.
export const EASE = [0.22, 1, 0.36, 1];
export const DURATION = { quick: 0.25, base: 0.7, slow: 1.1 };

/** False in the pre-built HTML; the real answer follows as soon as React takes over the page. */
export function useMediaQuery(query) {
  const subscribe = useCallback((update) => {
    const media = window.matchMedia(query);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [query]);
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
}

export const useReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)');

/** Runs `task` once the page has fully loaded and the browser is idle. Returns a cancel function. */
export function afterLoad(task) {
  let id;
  const idle = window.requestIdleCallback || ((run) => setTimeout(run, 300));
  const cancelIdle = window.cancelIdleCallback || clearTimeout;
  const schedule = () => { id = idle(task, { timeout: 3000 }); };
  if (document.readyState === 'complete') schedule();
  else window.addEventListener('load', schedule, { once: true });
  return () => {
    window.removeEventListener('load', schedule);
    if (id) cancelIdle(id);
  };
}

let webglSupport;
/** True when live 3D is worth it: motion allowed, data saver off, and a real GPU. */
export function canRender3D() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (navigator.connection?.saveData) return false;
  if (navigator.deviceMemory && navigator.deviceMemory < 4) return false;
  if (webglSupport === undefined) {
    try {
      // Refuses software rendering, which would be slow and drain the battery
      const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
      webglSupport = Boolean(gl);
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      webglSupport = false;
    }
  }
  return webglSupport;
}

/**
 * One listener for every hover light on the page. Cards marked `.spot` inside a
 * `.spots` group learn where the mouse is; index.css draws the glow from it.
 */
export function trackSpotlight() {
  let frame = 0;
  const onMove = (e) => {
    const group = e.pointerType === 'mouse' && e.target.closest?.('.spots');
    if (!group) return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const cards = [...group.querySelectorAll('.spot')];
      const boxes = cards.map((card) => card.getBoundingClientRect());
      cards.forEach((card, i) => {
        card.style.setProperty('--mx', `${e.clientX - boxes[i].left}px`);
        card.style.setProperty('--my', `${e.clientY - boxes[i].top}px`);
      });
    });
  };
  document.addEventListener('pointermove', onMove, { passive: true });
  return () => {
    cancelAnimationFrame(frame);
    document.removeEventListener('pointermove', onMove);
  };
}
