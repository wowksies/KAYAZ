import {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {Icon} from './UI';
import PromptBar from './PromptBar';
import ThoughtLine from './ThoughtLine';
import LatticeLoader from './LatticeLoader';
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
          <LatticeLoader status={ready?'done':'working'} label="Finishing" doneLabel="Done"
            pattern="sweep" grid={3} cellSize={4} gap={2} step={65} fontSize={14} color="#b99bff"
            doneColor="#86e4b7" showTimer={false}/>
          <div className="hv-meter"><i style={{transform:'scaleX('+progress/100+')'}}/></div>
          {ready ? <button className="hv-open" data-pressed={time>=open-100} onClick={finish}>Open project <Icon name="next" size={16}/></button>
            : <span>{progress}%</span>}
        </div>
      </>}
    </div>
  </div>;
}

// The pointer uses the same clock as the replay but paints at the display refresh
// rate. Endpoints are relative to rendered elements so they follow responsive layouts.
const moves = [
  // Start, duration, target, x, y, bend in CSS pixels
  [0, 0, '.hv-dock', .86, -.4, 0],
  [90, 490, '.prompt-bar__input', .10, .45, -33],
  [1050, 610, '.hv-dock', .67, 1.27, 24],
  [2830, 540, '.prompt-bar__send', .55, .50, -19],
  [send+160, 650, '.hv-chat', .91, .36, 27],
  [done+220, 735, '.hv-open', .53, .58, 32]
].reverse();

function positionPointer(node, clock, motion) {
  const move=moves.find(([start])=>clock>=start);
  const [start,duration,selector,x,y,bend]=move;
  const target=node.closest('dialog').querySelector(selector);
  if (!target) return;
  if (motion.move!==move) {
    motion.move=move;
    motion.from=motion.point;
  }
  // Release the send button before the composer slides to the bottom.
  if (selector==='.prompt-bar__send' && clock>=send) return;
  const rect=target.getBoundingClientRect();
  const endX=Math.min(innerWidth-16,rect.left+x*rect.width);
  const endY=Math.max(2,Math.min(innerHeight-22,rect.top+y*rect.height));
  const [fromX,fromY]=motion.from ?? [endX,endY];
  const t=duration ? Math.min(1,(clock-start)/duration) : 1;
  // A fast sweep, then a short, slower correction onto the control.
  const u=1-(1-t)**3*(1+3*t);
  const dx=endX-fromX, dy=endY-fromY;
  const curve=4*u*(1-u)*bend/Math.max(100,Math.hypot(dx,dy));
  const px=fromX+dx*u-dy*curve, py=fromY+dy*u+dx*curve;
  if (motion.point?.[0]===px && motion.point[1]===py) return;
  motion.point=[px,py];
  node.style.transform='translate3d('+px+'px,'+py+'px,0)';
  const inside=px>=rect.left && px<=rect.right && py>=rect.top && py<=rect.bottom;
  node.dataset.cursor=inside && selector==='.prompt-bar__input' ? 'text'
    : inside && (selector==='.prompt-bar__send' || selector==='.hv-open') ? 'hand' : 'arrow';
}

function Pointer({pointer,time}) {
  const pressed=[650,send-100,open-100].some(t=>time>=t && time<t+100);
  return <div ref={pointer} className="hv-pointer" aria-hidden="true" data-pressed={pressed}>
    <svg viewBox="0 0 24 24" fill="white" stroke="#151515" strokeWidth="1.25" strokeLinejoin="round">
      <path className="arrow" d="M3 1v18l4.8-4.5 3.7 8.3 3.4-1.6-3.8-8.1H18Z"/>
      <path className="text" d="M8 3h2l2 1.2L14 3h2v2h-2l-1 1v12l1 1h2v2h-2l-2-1.2-2 1.2H8v-2h2l1-1V6l-1-1H8Z"/>
      <path className="hand" d="M8.4 13V3.5a1.65 1.65 0 0 1 3.3 0v7-3a1.6 1.6 0 0 1 3.2 0V11 9a1.6 1.6 0 0 1 3.2 0v3-1.4a1.5 1.5 0 0 1 3 0v4.6c0 3-1.6 4.1-1.6 6.8H9.8c0-2-1.8-3.3-3.4-5.8l-3.1-4.6c-1-1.7 1-3.2 2.4-1.8Z"/>
    </svg>
  </div>;
}

export default function BuildReplay({Link,onFinish,origin}) {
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

  function finish() {
    if (origin) return;
    const button=dialog.current.querySelector('.hv-open');
    const rect=button?.getBoundingClientRect();
    onFinish(rect ? [rect.x+rect.width/2,rect.y+rect.height/2] : [innerWidth/2,innerHeight/2]);
  }

  useLayoutEffect(()=>{
    if (paused || origin) return;
    let id,last;
    function frame(now) {
      // Hidden tabs and throttled frames should never skip a whole scene.
      if (last && !document.hidden) elapsed.current+=Math.min(200,now-last);
      last=now;
      positionPointer(pointer.current,elapsed.current,motion.current);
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
    <Pointer pointer={pointer} time={time}/>
  </dialog>;
}
