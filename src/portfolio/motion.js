import { useSyncExternalStore } from 'react';

// Local design previews play by default, including in browsers that request reduced motion.
// Public pages follow the device preference.
const preview = ['localhost','127.0.0.1','[::1]'].includes(location.hostname)
  && new URLSearchParams(location.search).get('motion') !== 'off';
const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
export const reduceMotion = () => !preview && preference.matches;
function subscribe(update) {
  preference.addEventListener('change', update);
  return () => preference.removeEventListener('change', update);
}
export function useReducedMotion() {
  return useSyncExternalStore(subscribe, reduceMotion);
}
document.documentElement.toggleAttribute('data-motion-preview', preview);
