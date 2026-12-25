import {useState} from 'react';
import {Icon, Modal} from './UI';
import BuildReplay from './BuildReplay';
import './HyperVisor.css';

export default function HyperVisor({test, Link, reduced}) {
  const quiet=reduced || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [playing,setPlaying]=useState(!quiet);
  const [report,setReport]=useState(false);

  return <>
    <div className="hv-actions">
      <button className="action primary" onClick={()=>setReport(true)} aria-haspopup="dialog">
        View test results <Icon name="next" size={17}/>
      </button>
    </div>
    {report && <Modal label="Windows self-test" className="hv-status" close={()=>setReport(false)}>
      <h2>Windows self-test</h2>
      <p>All 16 checks passed on v0.6.0. Windows confirmed Secure Boot was on, TPM 2.0 was ready and HVCI was running.</p>
      <a href={test.src} target="_blank" rel="noopener noreferrer" aria-label="Open original PowerShell screenshot in a new tab">
        <img {...test}/>
      </a>
    </Modal>}
    {playing && !quiet && <BuildReplay Link={Link} onFinish={()=>setPlaying(false)}/>}
  </>;
}
