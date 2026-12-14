import { useSyncExternalStore } from 'react';

// Use the same setting on every host and keep the opt-out in the URL.
function syncMotion() {
  const off = new URLSearchParams(location.search).get('motion') === 'off';
  document.documentElement.dataset.motion = off ? 'off' : 'on';
}
syncMotion();
window.addEventListener('popstate', syncMotion);

export const reduceMotion = () => document.documentElement.dataset.motion === 'off';

export function setAnimations(enabled) {
  const url = new URL(location.href);
  if (enabled) url.searchParams.delete('motion');
  else url.searchParams.set('motion', 'off');
  history.replaceState(history.state, '', url);
  syncMotion();
  window.dispatchEvent(new Event('motion-change'));
}

function subscribe(update) {
  window.addEventListener('motion-change', update);
  window.addEventListener('popstate', update);
  return () => {
    window.removeEventListener('motion-change', update);
    window.removeEventListener('popstate', update);
  };
}
export function useReducedMotion() {
  return useSyncExternalStore(subscribe, reduceMotion);
}
