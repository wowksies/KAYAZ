import {useEffect, useRef, useState} from 'react';
import {Icon, Modal} from './UI';
import BlurText from './BlurText';
import BuildReplay, {BootReport} from './BuildReplay';
import './HyperVisor.css';

const features = [
  ['Secure Boot','On in firmware, off in Windows','M12 2 3 6v5c0 5 4 9 9 11 5-2 9-6 9-11V6Z M12 7v5m0 4v.1'],
  ['TPM 2.0','PCRs match the boot log','M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3'],
  ['HVCI','Memory integrity on','M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3'],
  ['Memory access','Read support','M2 6h20v12H2zM6 10v3m4-3v3m4-3v3m4-3v3M6 18v2m4-2v2m4-2v2m4-2v2']
];

function Project({project,Link,reduced,replay,replayButton}) {
  const [report,setReport]=useState(false);
  return <section className="hv-page" aria-label={project.name}>
    <Link className="back-projects" to="/projects"><Icon name="back" size={17}/>All projects</Link>
    <div className="hv-hero">
      <div className="hv-copy">
        <p className="hv-type">Type 1 <span/> v0.9.2</p>
        <h1>{reduced ? 'HyperVisor' :
          <BlurText trigger="load" text="HyperVisor" animateBy="letters" delay={38}
            effect="tilt" direction="bottom" stepDuration={.34} distance={32}/>}</h1>
        <p className="hv-desc">A bare-metal hypervisor that runs beneath Windows and provides memory read access.</p>
        <div className="hv-actions">
          <button onClick={()=>setReport(true)} aria-haspopup="dialog">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M2 12h5l3-9 4 18 3-9h5"/>
            </svg>
            System status
          </button>
          {!reduced && <button ref={replayButton} onClick={replay}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 9A9 9 0 1 1 4.3 17M3 3v6h6"/>
            </svg>
            Replay intro
          </button>}
        </div>
      </div>
      <div className="hv-art" role="img" aria-label={project.cover.alt}>
        <div className="hv-stack">
          {(reduced ? [''] : ['#base','#core','#lid']).map(layer=>
            <img key={layer} src={project.cover.src+layer} alt="" width="1200" height="720" draggable="false"/>)}
        </div>
      </div>
    </div>
    <dl className="hv-specs">
      {features.map(([label,detail,path],i)=><div key={label} style={{'--i':i}}>
        <dt><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor"
          strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path}/></svg>
          {label}</dt>
        <dd>{detail}</dd>
      </div>)}
    </dl>
    {report && <Modal label="System status" className="hv-status" close={()=>setReport(false)}>
      <h2>System status</h2>
      <p>Recorded on the test machine during a USB boot.</p>
      <BootReport/>
      <p>The firmware reported <strong>Secure Boot</strong> on and the TPM recorded it. Windows reported it off during this boot.</p>
    </Modal>}
  </section>;
}

export default function HyperVisor({project, Link, reduced}) {
  const quiet=reduced || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [playing,setPlaying]=useState(!quiet);
  const [origin,setOrigin]=useState(null);
  const replayButton=useRef(null);
  const replayed=useRef(false);

  useEffect(()=>{
    if(quiet) setPlaying(false);
    if(!origin) return;
    const id=setTimeout(()=>{
      setPlaying(false);
      setOrigin(null);
    },950);
    return ()=>clearTimeout(id);
  },[origin,quiet]);
  useEffect(()=>{
    if(!playing && replayed.current) {
      replayButton.current?.focus({preventScroll:true});
      replayed.current=false;
    }
  },[playing]);

  function replay() {
    replayed.current=true;
    setPlaying(true);
  }
  return <>
    {(!playing || origin || quiet) &&
      <Project {...{project,Link,replay,replayButton}} reduced={quiet}/>}
    {playing && !quiet &&
      <BuildReplay Link={Link} onFinish={setOrigin} origin={origin}/>}
  </>;
}
