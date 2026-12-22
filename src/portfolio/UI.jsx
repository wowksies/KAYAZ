import { useLayoutEffect, useRef } from 'react';
import brands from './brands.json';

export function Icon({name,size=20}) {
  if (brands[name]) {
    const [w,h,d] = brands[name];
    return <svg width={size} height={size} viewBox={'0 0 '+w+' '+h} fill="currentColor" aria-hidden="true"><path d={d}/></svg>;
  }
  const lines = {
    play:'M6 4v16l13-8Z',
    up:'M5 19 19 5M6 5h13v13', next:'M3 12h17M13 5l7 7-7 7', back:'M21 12H4M11 5l-7 7 7 7',
    close:'M5 5l14 14m0-14L5 19', expand:'M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6',
    copy:'M9 9h12v12H9zM15 5V3H3v12h2',
    check:'M4 13l5 5L20 6',
    list:'M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1'
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={lines[name]}/></svg>;
}

export function Modal({label,close,children,onKeyDown,className}) {
  const ref = useRef(null);
  useLayoutEffect(()=>{
    const dialog=ref.current;
    dialog.showModal();
    return ()=>dialog.close();
  },[]);
  return <dialog className={className} onKeyDown={onKeyDown} ref={ref} aria-label={label} onCancel={close} onClick={e=>{if(e.target===ref.current) close()}}>
    <div className="dialog-content">
      <button className="circle dismiss" onClick={close} aria-label="Close"><Icon name="close"/></button>
      {children}
    </div>
  </dialog>;
}
