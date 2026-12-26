import {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {Icon} from './UI';
import {revealProject} from './projectTransition';
import PromptBar from './PromptBar';
import ThoughtLine from './ThoughtLine';
import StatusMark from './StatusMark';
import ClaudeSpark from './ClaudeSpark';
import './BuildReplay.css';

const prompt = 'Make me Type 1 HyperVisor, no mistakes';
const reply = 'The build passed all 16 checks. Windows confirms Secure Boot is on.';
const send = 3640, think = 4120, answer = 6720, build = 7750, done = 9480, open = 11100;
const trace = ['Building HyperVisor', 'Running the Windows self-test', 'Checking Secure Boot, TPM and HVCI'];

// Vary the typing rhythm and leave a brief pause after the comma.
const keystrokes = [];
let typedAt = 725;
for (const char of prompt) {
  typedAt += char === ',' ? 155 : 34 + char.charCodeAt(0) % 35;
  keystrokes.push(typedAt);
}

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
  const count=keystrokes.filter(at=>time>=at).length;
  const draft=sent || count<1 ? '' : prompt.slice(0,count);
  return <div className="hv-dock">
    <div className="hv-welcome"><Icon name="Claude" size="0.86em"/>Claude Code</div>
    <PromptBar draft={draft} illuminated={!sent} busy={sent && time<done} pressed={time>=send-100 && !sent}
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

function BootReport() {
  return <div className="hv-report">
    <div><strong>KAYAZ.XYZ hv v0.6.0</strong><time dateTime="2026-12-24T13:32:52">24 Dec 13:32</time></div>
    <dl>
      <dt>Secure Boot</dt><dd>On</dd>
      <dt>TPM 2.0</dt><dd>Present and ready</dd>
      <dt>HVCI</dt><dd>Running</dd>
      <dt>Self-test</dt><dd>16 passed, 0 failed</dd>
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
        glyph={<ClaudeSpark elapsed={Math.min(time,answer)-think}/>}
        glyphColor="#dd804d" color="#e2dfda" breathDepth={0}
        steps={trace.slice(0,1+Math.floor((time-think)/850))}/>}
      {!active && <p className="hv-answer">{reply.slice(0,1+Math.floor((time-answer)/14))}</p>}
      {time>=build && <>
        <BootReport/>
        <div className="hv-build" data-ready={ready}>
          <StatusMark status={ready?'done':'running'} progress={progress/100} label={ready?'Done':'Finishing'}/>
          <div className="hv-meter"><i style={{transform:'scaleX('+progress/100+')'}}/></div>
          {ready ? <button className="hv-open" data-pressed={time>=open-100} onClick={finish}>View project <Icon name="next" size={16}/></button>
            : <span>{progress}%</span>}
        </div>
      </>}
    </div>
  </div>;
}

// Minimum-jerk travel and a small endpoint correction, adapted from Matinee.
// Measure the targets in the dialog so the same motion fits touch and desktop layouts.
const moves = [
  // Start, duration, target, x, y, bow in CSS pixels
  [0, 0, '.hv-dock', .82, 1.24, 0],
  [65, 555, '.prompt-bar__input', .10, .45, 37],
  [1100, 670, '.hv-dock', .64, 1.25, 30],
  [2750, 665, '.prompt-bar__send', .52, .48, -22],
  [send+160, 810, '.hv-chat', .86, .65, 31],
  [build+520, 760, '.hv-report', .91, .70, -12],
  [done+285, 865, '.hv-open', .52, .53, 18]
].reverse();

function minimumJerk(t) {
  const c=Math.min(1,Math.max(0,t));
  return c*c*c*(10-15*c+6*c*c);
}

function positionPointer(node, clock, motion) {
  const move=moves.find(([start])=>clock>=start);
  const [start,duration,selector,x,y,bow]=move;
  const target=node.closest('dialog').querySelector(selector);
  if (!target) return;
  if (motion.move!==move) {
    motion.move=move;
    motion.from=motion.point;
  }
  // Release the pointer as the composer slides away.
  if (selector==='.prompt-bar__send' && clock>=send) {
    node.dataset.cursor='arrow';
    return;
  }
  const rect=target.getBoundingClientRect();
  const endX=Math.min(innerWidth-20,rect.left+x*rect.width);
  const endY=Math.max(2,Math.min(innerHeight-25,rect.top+y*rect.height));
  const [fromX,fromY]=motion.from ?? [endX,endY];
  const dx=endX-fromX, dy=endY-fromY, distance=Math.hypot(dx,dy) || 1;
  const t=duration ? Math.min(1,(clock-start)/duration) : 1;
  const u=minimumJerk(t/.78);
  const settle=minimumJerk((t-.54)/.24)-minimumJerk((t-.78)/.22);
  const along=u+Math.min(.025,5/distance)*settle;
  const bend=4*u*(1-u)*bow/Math.max(130,distance);
  const px=fromX+dx*along-dy*bend, py=fromY+dy*along+dx*bend;
  if (motion.point?.[0]===px && motion.point[1]===py) return;
  motion.point=[px,py];
  node.style.transform='translate3d('+px+'px,'+py+'px,0)';
  node.style.setProperty('--tilt',12*dx/distance*4*u*(1-u)+'deg');
  const inside=px>=rect.left && px<=rect.right && py>=rect.top && py<=rect.bottom;
  node.dataset.cursor=inside && selector==='.prompt-bar__input' ? 'text'
    : inside && (selector==='.prompt-bar__send' || selector==='.hv-open') ? 'hand' : 'arrow';
}

// React Bits ClickSpark's line burst, drawn on the same timeline as the click.
function ClickSpark({elapsed}) {
  const p=elapsed/250;
  const radius=4+18*(1-(1-p)**3);
  const length=8*(1-p)**1.6;
  const fade=Math.max(0,(p-.55)/.45);
  return <svg className="hv-click-spark" viewBox="-25 -25 50 50" opacity={1-fade*fade*(3-2*fade)}
    stroke="#fff1df" strokeWidth="1.6" strokeLinecap="round">
    {Array.from({length:7},(_,i)=>
      <line key={i} x1={radius} x2={radius+length} transform={'rotate('+(i*360/7-90)+')'}/>)}
  </svg>;
}

function Pointer({pointer,time}) {
  const click=[650,send-100,open-100].find(t=>time>=t && time<t+250);
  return <div ref={pointer} className="hv-pointer" aria-hidden="true" data-pressed={!!click && time<click+100}>
    {click && <ClickSpark elapsed={time-click}/>}
    <svg className="hv-cursor" viewBox="0 0 24 24" fill="white" stroke="#111114" strokeWidth="1.35"
      strokeLinecap="round" strokeLinejoin="round">
      <path className="arrow" d="M5 2.5 5 19.4 9.2 15.3 11.9 21.2 14.6 20 11.9 14.2 17.6 14.2Z"/>
      <path className="text" d="M8 3h2l2 1.2L14 3h2v2h-2l-1 1v12l1 1h2v2h-2l-2-1.2-2 1.2H8v-2h2l1-1V6l-1-1H8Z"/>
      <g className="hand">
        <path d="M8.2 12.8V3a1.7 1.7 0 0 1 3.4 0v6.2-1.6a1.65 1.65 0 0 1 3.3 0v2-1a1.6 1.6 0 0 1 3.2 0v2.2-.6a1.55 1.55 0 0 1 3.1 0v4.4c0 3.6-1.7 4.7-1.7 7.3H9.9C9.4 19.2 7.7 18 6 15.8l-3.1-4.1c-1.1-1.6 1-3.4 2.6-2Z"/>
        <path d="M11.5 13.2v4.1m3.2-4.1v4.1m3.1-4.1v4.1" strokeWidth=".95"/>
      </g>
    </svg>
  </div>;
}

export default function BuildReplay({Link,onFinish}) {
  const dialog=useRef(null);
  const pointer=useRef(null);
  const motion=useRef({});
  const [paused,setPaused]=useState(false);
  const [time,setTime]=useState(0);
  const elapsed=useRef(0);

  useLayoutEffect(()=>{
    const el=dialog.current;
    el.showModal();
    positionPointer(pointer.current,0,motion.current);
    el.focus({preventScroll:true});
    return ()=>el.close();
  },[]);

  function finish(event) {
    const button=dialog.current.querySelector('.hv-open');
    revealProject(button,event,onFinish);
  }

  useLayoutEffect(()=>{
    if (paused) return;
    let id,last;
    function frame(now) {
      // Each press spans at least two 40 ms ticks. Keep slow frames from
      // jumping over the entire press, including when a hidden tab resumes.
      if (last && !document.hidden) elapsed.current+=Math.min(64,now-last);
      last=now;
      positionPointer(pointer.current,elapsed.current,motion.current);
      const next=Math.floor(elapsed.current/40)*40;
      setTime(next);
      if(next<open) id=requestAnimationFrame(frame);
    }
    id=requestAnimationFrame(frame);
    return ()=>cancelAnimationFrame(id);
  },[paused]);

  useEffect(()=>{ if(time>=open) finish(); },[time]);
  function keys(event) {
    if(event.code==='Space' && !event.target.closest('button,a')) {
      event.preventDefault();
      if(!event.repeat) setPaused(p=>!p);
    }
  }
  return <dialog className="hv-replay" ref={dialog} aria-label="HyperVisor build replay"
    onKeyDown={keys} onCancel={onFinish}
    data-sent={time>=send} data-paused={paused}>
    <nav className="hv-controls">
      <Link to="/projects"><Icon name="back" size={16}/>Projects</Link>
      <span>Build replay</span>
      <button onClick={()=>setPaused(p=>!p)} aria-label={paused?'Resume replay':'Pause replay'}>
        <Tools name={paused?'play':'pause'}/>
      </button>
      <button onClick={onFinish}>Skip intro <Icon name="next" size={15}/></button>
    </nav>
    {time>=send && <Transcript time={time} finish={finish}/>}
    <Composer time={time} paused={paused}/>
    <Pointer pointer={pointer} time={time}/>
  </dialog>;
}
