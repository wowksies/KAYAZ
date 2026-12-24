import { useEffect, useState, useRef } from 'react';
import '../tech-text';
import RefineFrame from './RefineFrame';
import { discordId, discordProfile } from './discord';
import { activityArt, applicationIcons } from './activity-art';

const statusNames = { online: 'Online', idle: 'Idle', dnd: 'Do not disturb', offline: 'Offline' };
const clock = new Intl.DateTimeFormat('en-GB', { timeZone:'Europe/Dublin', hour:'2-digit', minute:'2-digit' });

export function LocalTime() {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 10000);
    return () => clearInterval(id);
  }, []);
  return <time dateTime={new Date(now).toISOString()}>{clock.format(now)}</time>;
}

function usePresence() {
  const [info, setInfo] = useState(null);
  useEffect(() => {
    let timer, controller, active = true;
    async function refresh() {
      if (!active || document.hidden) return;
      controller?.abort();
      const request = new AbortController();
      controller = request;
      const limit = setTimeout(() => request.abort(), 6500);
      try {
        const response = await fetch('https://api.lanyard.rest/v1/users/' + discordId, {
          signal: request.signal, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer'
        });
        if (!response.ok) throw Error();
        const {data} = await response.json();
        if (active && controller === request && data?.discord_user?.id === discordId) setInfo(data);
      } catch {
        if (active && controller === request) setInfo(null);
      } finally {
        clearTimeout(limit);
        if (active && controller === request) timer = setTimeout(refresh, 20000);
      }
    }
    function resume() {
      clearTimeout(timer);
      if (!document.hidden) refresh();
    }
    document.addEventListener('visibilitychange', resume);
    refresh();
    return () => {
      active = false;
      clearTimeout(timer);
      controller?.abort();
      document.removeEventListener('visibilitychange', resume);
    };
  }, []);
  return info;
}

function ViewCount() {
  const [views, setViews] = useState(null);
  useEffect(() => {
    // Don't count local previews. Use the same session key as the original profile.
    if (['localhost','127.0.0.1','[::1]'].includes(location.hostname)) return;
    let active = true;
    async function load() {
      try {
        const method = sessionStorage.getItem('kv_counted') ? 'get' : 'hit';
        const res = await fetch('https://abacus.jasoncameron.dev/' + method + '/kayaz-bio/pageviews',
          { referrerPolicy:'no-referrer', credentials:'omit' });
        if (!res.ok) return;
        const {value} = await res.json();
        if (Number.isSafeInteger(value) && value >= 0) {
          sessionStorage.setItem('kv_counted','1');
          if (active) setViews(value);
        }
      } catch { /* Optional counter. */ }
    }
    load();
    return () => {active = false};
  }, []);
  if (views === null) return null;
  const count = views < 10000 ? views.toLocaleString() : views.toLocaleString('en-GB', {notation:'compact', maximumFractionDigits:1});
  return <span title={views.toLocaleString()}><Glyph name="eye" size={14}/>{count} {views===1 ? 'view' : 'views'}</span>;
}

function Glyph({name,size=17}) {
  const paths={
    pin:"M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z",
    eye:"M2 12Q12 -3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z",
    clock:"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2",
    game:"M8 6h8c4 0 5 5 6 12 0 3-3 3-5 0l-2-2H9l-2 2c-2 3-5 3-5 0C3 11 4 6 8 6ZM6 11h4m-2-2v4m7-1h.1m2-2h.1",
    song:"M10 17V5l11-2v12M10 8l11-2M10 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0ZM21 15a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0Z",
    folder:"M2 18V6a2 2 0 0 1 2-2h5l3 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2ZM2 11h20"
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" width={size} height={size} aria-hidden="true"><path d={paths[name]}/></svg>;
}

function Name({reduced}) {
  const host=useRef(null);
  useEffect(()=>{
    if (reduced) return;
    const effect=window.TechText(host.current,{
      text:'KAYAZ',fontFamily:'Inter, system-ui, sans-serif',fontWeight:800,
      fontSize:54,letterSpacing:-.035,color:'#fff9f6',accentColor:'#ff947a',
      lineStyle:'solid',labels:false,selection:false,draggable:false,reach:92,specks:14
    });
    return ()=>effect?.destroy();
  },[reduced]);
  return <h1 className="profile-name" aria-label="KAYAZ">
    <span ref={host} aria-hidden="true"/><strong>KAYAZ</strong>
  </h1>;
}

const text = value => typeof value === 'string' ? value.slice(0,120) : '';

function ActivityIcon({src, appId, children}) {
  const [icons, setIcons] = useState([]);
  const [failed, setFailed] = useState([]);
  const image = [src, ...icons].find(url => url && !failed.includes(url));

  useEffect(()=>{
    if (image || !appId || icons.length) return;
    const controller = new AbortController();
    const timeout = setTimeout(()=>controller.abort(), 5000);
    applicationIcons(appId, controller.signal)
      .then(urls=>{ if (!controller.signal.aborted) setIcons(urls); })
      .catch(()=>{ /* Keep the fallback icon. */ })
      .finally(()=>clearTimeout(timeout));
    return ()=>{ clearTimeout(timeout); controller.abort(); };
  },[appId, image, icons.length]);

  return <span className="activity-icon" aria-hidden="true">
    {image ? <img key={image} src={image} alt="" referrerPolicy="no-referrer"
      onError={()=>setFailed(previous=>[...previous,image])}/> : children}
  </span>;
}

function Activity({info,status,Icon}) {
  const entries = Array.isArray(info?.activities) ? info.activities : [];
  const game = entries.find(a=>a?.type===0 && text(a.name));
  const song = !game && info?.listening_to_spotify && info?.spotify;
  const note = entries.find(a=>a?.type===4);
  const {src,appId} = activityArt(game,song);
  const title = text(song?.song) || text(game?.name) || text(note?.state) || statusNames[status] || 'KAYAZ';
  const subtitle = song ? text(song.artist).replace(/;\s*/g, ', ') :
    text(game?.details) || (status && title!==statusNames[status] ? statusNames[status] : '');
  const {start,end} = song?.timestamps || {};
  const [now,setNow]=useState(Date.now);
  useEffect(()=>{
    if (!Number.isFinite(start) || !Number.isFinite(end)) return;
    const id=setInterval(()=>setNow(Date.now()),1000);
    return ()=>clearInterval(id);
  },[start,end]);
  return <a className="activity" href={discordProfile} target="_blank" rel="noopener noreferrer">
    <ActivityIcon key={appId + '/' + src} src={src} appId={appId}>
      {song || game ? <Glyph name={song?'song':'game'} size={26}/> : <Icon name="Discord" size={26}/>}
    </ActivityIcon>
    <span className="activity-text">
      <small>{song?'Listening on Spotify':game?'Playing':'Discord'}</small>
      <strong title={title}>{title}</strong>
      {subtitle && <span title={subtitle}>{subtitle}</span>}
      {Number.isFinite(end) && Number.isFinite(start) && end>start &&
        <progress aria-label="Track progress" max={end-start} value={Math.max(0,now-start)} />}
    </span>
    {song || game ? <span className="activity-levels" aria-hidden="true"><i/><i/><i/><i/></span> : <Icon name="up" size={16}/>}
  </a>;
}

export default function Profile({reduced, SocialLinks, Link, Icon}) {
  const info=usePresence();
  const [phase,setPhase]=useState(reduced ? 'complete' : 'generating');
  useEffect(()=>{
    if (reduced) {setPhase('complete'); return;}
    const focus=setTimeout(()=>setPhase('refining'),490);
    const finish=setTimeout(()=>setPhase('complete'),960);
    return ()=>{clearTimeout(focus);clearTimeout(finish);};
  },[reduced]);
  const hash=info?.discord_user?.avatar;
  const avatar=typeof hash==='string' && /^(a_)?[0-9a-f]{32}$/i.test(hash)
    ? 'https://cdn.discordapp.com/avatars/'+discordId+'/'+hash+'.png?size=256' : '';
  const [broken,setBroken]=useState('');
  const showAvatar=avatar && broken!==avatar;
  const status=Object.hasOwn(statusNames,info?.discord_status)?info.discord_status:'';
  function shine(event) {
    if(reduced || event.pointerType!=='mouse')return;
    const card=event.currentTarget;
    const bounds=card.getBoundingClientRect();
    card.style.setProperty('--x',event.clientX-bounds.left+'px');
    card.style.setProperty('--y',event.clientY-bounds.top+'px');
  }
  return <section className="profile-sheet" onPointerMove={shine}>
    <RefineFrame interactive className="card-reveal" status={phase} width={432}
      aspectRatio="auto" radius={31} background="transparent" color="#fff9f6"
      stageDuration={380} showStatus={false} sweep={!reduced}>
      <div className="profile-identity">
        <div className="avatar">
          <RefineFrame key={showAvatar ? avatar : 'logo'} status={phase} width={110}
            aspectRatio="1 / 1" radius={60} background="#170f11" showStatus={false}
            stageDuration={95} sweep={!reduced} labels={{complete:'KAYAZ'}}>
            <img src={showAvatar ? avatar : '/assets/kayaz-logo.png'} className={showAvatar ? '' : 'mark'}
              referrerPolicy="no-referrer" onError={()=>setBroken(avatar)} alt=""/>
          </RefineFrame>
          {status && <i className={status} title={statusNames[status]} role="img" aria-label={statusNames[status]}/>}
        </div>
        <Name reduced={reduced}/>
        <div className="facts">
          <span><Glyph name="pin" size={14}/>Europe</span>
          <span title="Local time in Dublin"><Glyph name="clock" size={14}/><LocalTime/></span>
          <ViewCount/>
        </div>
      </div>
      <div className="profile-links">
        <Activity {...{info,status,Icon}}/>
        <SocialLinks showLabels/>
        <Link to="/projects" className="profile-projects"><Glyph name="folder" size={18}/> View projects <Icon name="next" size={17}/></Link>
      </div>
    </RefineFrame>
  </section>;
}
