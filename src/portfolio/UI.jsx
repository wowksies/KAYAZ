import { useLayoutEffect, useRef } from 'react';
import brands from './brands.json';

export function Icon({name,size=20}) {
  if (brands[name]) {
    const [w,h,d] = brands[name];
    return <svg width={size} height={size} viewBox={'0 0 '+w+' '+h} fill="currentColor" aria-hidden="true"><path d={d}/></svg>;
  }
  const lines = {
    down:'M12 3v18M5 14l7 7 7-7',
    up:'M5 19 19 5M6 5h13v13', next:'M3 12h17M13 5l7 7-7 7', back:'M21 12H4M11 5l-7 7 7 7',
    close:'M5 5l14 14m0-14L5 19', expand:'M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6',
    copy:'M9 9h12v12H9zM15 5V3H3v12h2',
    check:'M4 13l5 5L20 6',
    aimbot:'M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM12 1v6m0 10v6M1 12h6m10 0h6M12 12h.01',
    visuals:'M2 12q10-16 20 0-10 16-20 0ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
    radar:'M21 12a9 9 0 1 1-9-9m5 9a5 5 0 1 1-5-5m0 5 8-8',
    chams:'M12 2 3 7v10l9 5 9-5V7ZM3 7l9 5 9-5M12 12v10',
    configs:'M3 7h3m6 0h9M3 17h9m6 0h3M12 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM18 17a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z'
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
