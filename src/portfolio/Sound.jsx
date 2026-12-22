import { useEffect, useRef, useState } from 'react';
import BounceCards from './BounceCards';
import './Sound.css';

const tracks = [
  ['replay','Replay','Iyaz'],
  ['all','All the Things She Said','t.A.T.u.'],
  ['ride','Ride Wit Me','Nelly'],
  ['sky','Touch the Sky','Kanye West'],
  ['toxic','Toxic','Britney Spears'],
  ['flyday','Flyday Chinatown','Yasuha']
].map(([id,title,artist])=>({
  title,artist,src:id==='flyday'?'/Yasuha%20-%20Fly-day%20Chinatown.mp3':'/assets/music/'+id+'.mp3',
  cover:'/assets/music/'+id+'.jpg'
}));
const covers=tracks.map(t=>({src:t.cover,alt:t.title+' by '+t.artist}));

export default function Sound({reduced}) {
  const [index,setIndex]=useState(()=>Math.floor(Math.random()*tracks.length));
  const [volume,setVolume]=useState(12);
  const [playing,setPlaying]=useState(false);
  const [open,setOpen]=useState(false);
  const [failed,setFailed]=useState(false);
  const current=tracks[index];
  const player=useRef(null), panel=useRef(null), trigger=useRef(null);
  const frame=useRef(0), target=useRef(.12), pending=useRef(true);
  const requestId=useRef(0), selected=useRef(index);

  function fade() {
    cancelAnimationFrame(frame.current);
    const audio=player.current;
    const start=performance.now();
    function tick(now) {
      const t=Math.min(1,Math.max(0,(now-start)/3200));
      audio.volume=target.current*t*t*(3-2*t);
      if(t<1 && !audio.paused) frame.current=requestAnimationFrame(tick);
    }
    frame.current=requestAnimationFrame(tick);
  }
  async function start(i) {
    const audio=player.current;
    const id=++requestId.current;
    setFailed(false);
    cancelAnimationFrame(frame.current);
    audio.volume=Math.min(.0001,target.current);
    if(audio.getAttribute('src')!==tracks[i].src || audio.error) audio.src=tracks[i].src;
    selected.current=i;
    setIndex(i);
    try {
      await audio.play();
      if(id!==requestId.current) return;
      pending.current=false;
      fade();
    } catch (error) {
      if(id!==requestId.current || error.name==='AbortError') return;
      pending.current=error.name==='NotAllowedError';
      setFailed(!pending.current);
    }
  }
  function toggle() {
    pending.current=false;
    const audio=player.current;
    if(audio.paused) start(index);
    else {
      ++requestId.current;
      audio.pause();
    }
  }
  useEffect(()=>{
    // Use normal browser autoplay policy. A blocked start can be retried on a gesture.
    const audio=player.current;
    const retry=event=>{
      if(!pending.current || !audio.paused || event.target.closest?.('.playlist, .music-play, video, input')) return;
      if(event.type==='keydown' && (event.repeat || event.ctrlKey || event.altKey || event.metaKey)) return;
      start(selected.current);
    };
    const pauseForVideo=event=>{
      if(!(event.target instanceof HTMLVideoElement) || event.target.muted) return;
      pending.current=false;
      ++requestId.current;
      audio.pause();
    };
    start(index);
    document.addEventListener('play',pauseForVideo,true);
    window.addEventListener('click',retry,true);
    window.addEventListener('keydown',retry,true);
    return ()=>{
      document.removeEventListener('play',pauseForVideo,true);
      window.removeEventListener('click',retry,true);
      window.removeEventListener('keydown',retry,true);
      ++requestId.current;
      cancelAnimationFrame(frame.current);
      audio.pause();
    };
  },[]);
  useEffect(()=>{
    if(!open) return;
    function close(e) {
      if(e.type==='keydown') {
        if(e.key!=='Escape') return;
        trigger.current?.focus();
      } else if(panel.current?.contains(e.target)) return;
      setOpen(false);
    }
    document.addEventListener('pointerdown',close);
    document.addEventListener('focusin',close);
    document.addEventListener('keydown',close);
    return ()=>{
      document.removeEventListener('pointerdown',close);
      document.removeEventListener('focusin',close);
      document.removeEventListener('keydown',close);
    };
  },[open]);

  const equalizer=<span className="levels" aria-hidden="true">{[7,15,10,17,8].map((h,i)=>
    <i key={i} style={{height:h,animationDelay:(-.21*i)+'s'}}/>)}</span>;
  return <div ref={panel} className="music" data-playing={playing}>
    <audio ref={player} preload="none" onPlaying={()=>setPlaying(true)}
      onPause={()=>{setPlaying(false);cancelAnimationFrame(frame.current)}}
      onEnded={()=>start((index+1)%tracks.length)} />
    <button className="music-select" ref={trigger} aria-expanded={open} aria-controls="playlist"
        aria-label={'Choose music, '+current.title+' by '+current.artist} onClick={()=>setOpen(!open)}>
      <img src={current.cover} alt="" width="34" height="34"/>
      <span className="music-info"><strong>{current.title}</strong><small>{failed?'Retry audio':current.artist}</small></span>
      <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 10l5-5 5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
    </button>
    <button className="music-play circle" aria-label={playing?'Pause music':'Play music'} onClick={toggle}>
      <svg width="36" height="36" viewBox="0 0 36 36" fill="currentColor" aria-hidden="true">
        <circle cx="18" cy="18" r="17.5" fill="none"/>
        {playing ? <>
          <rect x="13" y="12" width="3" height="12" rx=".7"/>
          <rect x="20" y="12" width="3" height="12" rx=".7"/>
        </> : <path d="M14 12v12l10.5-6Z"/>}
      </svg>
    </button>
    {open && <div id="playlist" className="playlist" role="group" aria-label="Playlist">
      <div className="music-head">Playlist {equalizer}</div>
      <BounceCards key={String(reduced)} images={covers} containerWidth="100%" containerHeight={94}
        cardSize={69} spread={37} rotation={8} arc={6} pushDistance={12} hoverScale={1}
        bounciness={.36} animationDelay={.04} animationStagger={.055}
        borderWidth={2} borderColor="#eae1df" radius={10} enableHover={!reduced} onCardClick={start}/>
      {tracks.map((track,i)=><button className="song" key={track.src} aria-pressed={i===index}
        onClick={()=>start(i)}>
        <img src={track.cover} alt="" width="32" height="32"/>
        <span className="music-info"><strong>{track.title}</strong><small>{track.artist}</small></span>
        {i===index && (playing ? equalizer : <span className="now-dot"/>)}
      </button>)}
      <label className="music-volume">Volume
        <input aria-label="Music volume" type="range" min="0" max="100" value={volume} onChange={event=>{
          const next=event.target.valueAsNumber;
          setVolume(next);
          target.current=next/100;
          cancelAnimationFrame(frame.current);
          player.current.volume=target.current;
        }}/><span>{volume}%</span>
      </label>
    </div>}
  </div>;
}
