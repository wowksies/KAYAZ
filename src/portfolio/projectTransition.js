import {flushSync} from 'react-dom';
import {reduceMotion} from './motion';

// Pointer, keyboard and scripted clicks share the same reveal. A keyboard click
// has no screen coordinates, so it starts at the center of the control.
export function revealProject(control, event, navigate) {
  if (reduceMotion() || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    navigate();
    return;
  }
  const rect=control.getBoundingClientRect();
  const x=event?.detail ? event.clientX : rect.left+rect.width/2;
  const y=event?.detail ? event.clientY : rect.top+rect.height/2;
  const radius=Math.ceil(Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y)))+2;
  if (!document.startViewTransition) {
    navigate();
    document.querySelector('.site').animate([
      {clipPath:'circle(0px at '+x+'px '+y+'px)'},
      {clipPath:'circle('+radius+'px at '+x+'px '+y+'px)'}
    ],{duration:620,easing:'cubic-bezier(.3,0,.2,1)'});
    return;
  }

  const root=document.documentElement;
  if (root.hasAttribute('data-project-reveal')) return;
  root.dataset.projectReveal='';
  root.style.setProperty('--project-origin',x+'px '+y+'px');
  root.style.setProperty('--project-reach',radius+'px');
  const transition=document.startViewTransition(()=>flushSync(navigate));
  function cleanup() {
    root.removeAttribute('data-project-reveal');
    root.style.removeProperty('--project-origin');
    root.style.removeProperty('--project-reach');
  }
  transition.finished.then(cleanup,cleanup);
}
