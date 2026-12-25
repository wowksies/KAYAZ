import {useEffect, useState} from 'react';
import {Icon, Modal} from './UI';
import BuildReplay from './BuildReplay';
import './HyperVisor.css';

export default function HyperVisor({test, Link, reduced}) {
  const quiet=reduced || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [playing,setPlaying]=useState(!quiet);
  const [origin,setOrigin]=useState(null);
  const [report,setReport]=useState(false);

  useEffect(()=>{
    if(quiet) setPlaying(false);
    if(!origin) return;
    const id=setTimeout(()=>{
      setPlaying(false);
      setOrigin(null);
    },850);
    return ()=>clearTimeout(id);
  },[origin,quiet]);

  return <>
    <div className="project-actions hv-actions">
      <button className="action primary" onClick={()=>setReport(true)} aria-haspopup="dialog">
        View test results <Icon name="next" size={17}/>
      </button>
      {!quiet && <button className="action glass" onClick={()=>setPlaying(true)}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 9A9 9 0 1 1 4.3 17M3 3v6h6"/>
        </svg>
        Replay intro
      </button>}
    </div>
    {report && <Modal label="Windows self-test" className="hv-status" close={()=>setReport(false)}>
      <h2>Windows self-test</h2>
      <p>All 16 checks passed on v0.6.0. Windows confirmed Secure Boot was on, TPM 2.0 was ready and HVCI was running.</p>
      <a href={test.src} target="_blank" rel="noopener noreferrer" aria-label="Open original PowerShell screenshot in a new tab">
        <img {...test}/>
      </a>
    </Modal>}
    {playing && !quiet && <BuildReplay Link={Link} onFinish={setOrigin} origin={origin}/>}
  </>;
}
