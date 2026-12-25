import {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {Icon} from './UI';
import PromptBar from './PromptBar';
import ThoughtLine from './ThoughtLine';
import LatticeLoader from './LatticeLoader';
import './BuildReplay.css';

const prompt = 'Make me Type 1 HyperVisor, no mistakes';
const reply = 'HyperVisor v0.9.2 is ready. Here’s the status from the test boot.';
const send = 3640, think = 4120, answer = 6720, build = 7750, done = 9480, open = 11100;
const trace = ['Reviewing the hardware profile', 'Checking the boot report', 'Preparing system status'];

// Each spoke has its own taper, angle and rhythm, like an inked asterisk.
function ClaudeMark() {
  const spokes = [0,27,59,86,117,148,174,205,238,270,303,333];
  return <svg className="hv-mark" viewBox="-25 -25 50 50" fill="currentColor" aria-hidden="true">
    {spokes.map((angle,i)=><g key={angle} transform={'rotate('+angle+')'}>
      <path d={'M-3.5 2 L-2 -'+(20+i%4)+' Q0 -'+(22+i%4)+' 2 -'+(21+i%4)+' L3 1Z'}
        style={{animationDelay:-i*.088+'s'}}/>
    </g>)}
  </svg>;
}
const thinkingMark = <ClaudeMark/>;

function Tools({name}) {
  const paths = {
    pause:'M8 5v14m8-14v14',play:'M6 4v16l13-8Z',folder:'M2 6a2 2 0 0 1 2-2h5l3 3h8a2 2 0 0 1 2 2v10H2Z',
    local:'M4 5h16v12H4ZM2 20h20',branch:'M6 8v8m0-14a3 3 0 1 1 0 6 3 3 0 1 1 0-6Zm0 14a3 3 0 1 1 0 6 3 3 0 0 1 0-6Zm12-14a3 3 0 1 1 0 6 3 3 0 1 1 0-6Zm0 6v2q0 4-6 4t-6 3',
    ultra:'M6 18v-4m6 4V9m6 9V4'
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={['pause','ultra'].includes(name)?3.3:1.9} strokeLinejoin="round" strokeLinecap="round"
    width="16" height="16" aria-hidden="true"><path d={paths[name]}/></svg>;
}

function Composer({time,paused}) {
  const sent=time>=send;
  const count=Math.floor((time-740)/53);
  const draft=sent || count<1 ? '' : prompt.slice(0,count);
  return <div className="hv-dock">
    <div className="hv-welcome"><ClaudeMark/>Claude Code</div>
    <PromptBar draft={draft} busy={sent && time<done} pressed={time>=send-100 && !sent}
      focused={time>=650 && !sent} paused={paused}/>
    <div className="hv-model">
      <span><Tools name="folder"/>HyperVisor</span>
      <span><Tools name="local"/>Local</span>
      <span><Tools name="branch"/>main</span>
      <span>Opus 5.6</span>
      <span><Tools name="ultra"/>Ultra Code</span>
    </div>
  </div>;
}

export function BootReport() {
  return <div className="hv-report">
    <div><strong>KAYAZ.XYZ hv status</strong><time>24 Dec 23:17</time></div>
    <dl>
      <dt>HyperVisor</dt><dd><b>Running</b> v0.9.2 · 16/16 CPUs</dd>
      <dt>Memory integrity</dt><dd><b>On</b> HVCI running</dd>
      <dt>TPM 2.0</dt><dd><b>Ready</b> PCRs match boot log</dd>
      <dt>Secure Boot</dt><dd><b>On</b> Firmware <em>Off in Windows</em></dd>
    </dl>
  </div>;
}

function Transcript({time,finish}) {
  const active=time<answer;
  const ready=time>=done;
  const progress=Math.min(100, Math.floor(100 * (time-build)/(done-build)));
  const scroll=useRef(null);
  useLayoutEffect(()=>{
    const box=scroll.current;
    const observer=new ResizeObserver(()=>{ box.scrollTop=box.scrollHeight; });
    observer.observe(box.firstElementChild);
    return ()=>observer.disconnect();
  },[]);
  return <div className="hv-chat" ref={scroll}>
    <div className="hv-thread">
      <p className="hv-message">{prompt}</p>
      {time>=think && <ThoughtLine working={active} elapsed={(Math.min(time,answer)-think)/1000}
        glyph={thinkingMark} glyphColor="#e1815c" color="#e2dfda" breathDepth={.17}
        steps={trace.slice(0,1+Math.floor((time-think)/850))}/>}
      {!active && <p className="hv-answer">{reply.slice(0,1+Math.floor((time-answer)/14))}</p>}
      {time>=build && <>
        <BootReport/>
        <div className="hv-build" data-ready={ready}>
          <LatticeLoader status={ready?'done':'working'} label="Building" doneLabel="Done"
            pattern="sweep" grid={3} cellSize={4} gap={2} step={65} fontSize={14} color="#b99bff"
            doneColor="#86e4b7" showTimer={false}/>
          <div className="hv-meter"><i style={{transform:'scaleX('+progress/100+')'}}/></div>
          {ready ? <button className="hv-open" onClick={finish}>Open project <Icon name="next" size={16}/></button>
            : <span>{progress}%</span>}
        </div>
      </>}
    </div>
  </div>;
}

// Aim at the rendered elements, so the pointer also lands on target after a rotation.
const moves = [
  [0,'.prompt-bar',.79,-.56],
  [90,'.prompt-bar__input',.13,.53,550],
  [890,'.prompt-bar',.54,.56,740],
  [1800,'.prompt-bar',.68,.49,700],
  [2850,'.prompt-bar__send',.46,.44,595],
  [send+110,'.hv-message',.82,1.35,790],
  [4950,'.hv-thread',.68,.74,900],
  [6280,'.hv-thread',.78,.76,560],
  [build+130,'.hv-report',.94,.39,630],
  [done+200,'.hv-open',.64,.63,730]
].reverse();

function Pointer({time}) {
  const ref=useRef(null);
  const move=moves.find(m=>m[0]<=time);
  useLayoutEffect(()=>{
    const pointer=ref.current, root=pointer.closest('dialog');
    const [,selector,x,y,duration=0]=move;
    function place() {
      const target=root.querySelector(selector);
      if(!target) return;
      const r=target.getBoundingClientRect();
      pointer.style.setProperty('--travel',duration+'ms');
      pointer.style.left=Math.min(innerWidth-22,Math.max(3,r.left+x*r.width))+'px';
      pointer.style.top=Math.min(innerHeight-24,Math.max(3,r.top+y*r.height))+'px';
    }
    place();
    window.addEventListener('resize',place);
    return ()=>window.removeEventListener('resize',place);
  },[move]);
  const click=[650,send-100,open-100].find(t=>time>=t && time<t+290);
  return <div ref={ref} className="hv-pointer" aria-hidden="true">
    {click && <i/>}
    <svg width="23" height="27" viewBox="0 0 23 27" fill="#141414" stroke="#fff" strokeWidth="1.7" strokeLinejoin="round">
      <path d="M2 1.5 20 15l-8 .5 4.3 8-4 1.9-4-8.5L2 22Z"/>
    </svg>
  </div>;
}

export default function BuildReplay({Link,onFinish,origin}) {
  const dialog=useRef(null);
  const [paused,setPaused]=useState(false);
  const [time,setTime]=useState(0);
  const elapsed=useRef(0);

  useLayoutEffect(()=>{
    const el=dialog.current;
    el.showModal();
    el.focus({preventScroll:true});
    return ()=>el.close();
  },[]);

  function finish() {
    if (origin) return;
    const button=dialog.current.querySelector('.hv-open');
    const rect=button?.getBoundingClientRect();
    onFinish(rect ? [rect.x+rect.width/2,rect.y+rect.height/2] : [innerWidth/2,innerHeight/2]);
  }

  useEffect(()=>{
    if (paused || origin) return;
    let id,last;
    function frame(now) {
      // Hidden tabs and throttled frames should never skip a whole scene.
      if (last && !document.hidden) elapsed.current+=Math.min(200,now-last);
      last=now;
      const next=Math.floor(elapsed.current/40)*40;
      setTime(next);
      if(next<open) id=requestAnimationFrame(frame);
    }
    id=requestAnimationFrame(frame);
    return ()=>cancelAnimationFrame(id);
  },[paused,origin]);

  useEffect(()=>{ if(time>=open) finish(); },[time]);
  function keys(event) {
    if(event.code==='Space' && !event.target.closest('button,a')) {
      event.preventDefault();
      if(!event.repeat) setPaused(p=>!p);
    }
  }
  return <dialog className="hv-replay" ref={dialog} aria-label="HyperVisor build replay"
    onKeyDown={keys} onCancel={e=>{ e.preventDefault(); finish(); }}
    data-sent={time>=send} data-paused={paused && !origin}
    data-reveal={!!origin} style={origin ? {'--cx':origin[0]+'px','--cy':origin[1]+'px'} : undefined}>
    <nav className="hv-controls">
      <Link to="/projects"><Icon name="back" size={16}/>Projects</Link>
      <span>Build replay</span>
      <button onClick={()=>setPaused(p=>!p)} aria-label={paused?'Resume replay':'Pause replay'}>
        <Tools name={paused?'play':'pause'}/>
      </button>
      <button onClick={finish}>Skip intro <Icon name="next" size={15}/></button>
    </nav>
    {time>=send && <Transcript time={time} finish={finish}/>}
    <Composer time={time} paused={paused}/>
    <Pointer time={time}/>
  </dialog>;
}
