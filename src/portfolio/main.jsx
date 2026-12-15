import { useCallback, useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { reduceMotion, setAnimations, useReducedMotion } from './motion';
import BlurText from './BlurText';
import TiltedCard from './TiltedCard';
import BranchedMenu from './BranchedMenu';
import LatticeLoader from './LatticeLoader';
import Sound from './Sound';
import Backdrop from './Backdrop';
import Profile from './Profile';
import {projects} from './projects';
import brands from './brands.json';
import './style.css';

const pages = { '/': 'Home', '/projects':'Projects', '/profile':'Profile', '/external':'R6 External' };
for (const project of projects) pages[project.path]=project.name;
const socials = {
  Github: ['GitHub', 'https://github.com/wowksies'],
  Discord: ['Discord', 'https://discord.com/users/747411610389446747'],
  Tiktok: ['TikTok', 'https://www.tiktok.com/@k.a.yaz']
};

const route = () => {
  const name = location.pathname.replace(/(\/index\.html|\/)$/, '') || '/';
  return Object.hasOwn(pages,name) ? name : '/';
};

function goTo(to) {
  if (route() !== to) history.pushState({portfolio:true},'',reduceMotion() ? to+'?motion=off' : to);
  else if (to !== '/') return;
  window.dispatchEvent(new Event('portfolio-navigate'));
}

function Link({to,children,...rest}) {
  function navigate(event) {
    if (event.button !== 0 || event.metaKey || event.shiftKey || event.ctrlKey || event.altKey || event.defaultPrevented) return;
    event.preventDefault();
    goTo(to);
  }
  return <a href={to} onClick={navigate} {...rest}>{children}</a>;
}

function Icon({name,size=20}) {
  if (brands[name]) {
    const [w,h,d] = brands[name];
    return <svg width={size} height={size} viewBox={'0 0 '+w+' '+h} fill="currentColor" aria-hidden="true"><path d={d}/></svg>;
  }
  const lines = {
    play:'M6 4v16l13-8Z',
    up:'M5 19 19 5M6 5h13v13', next:'M3 12h17M13 5l7 7-7 7', back:'M21 12H4M11 5l-7 7 7 7',
    close:'M5 5l14 14m0-14L5 19', lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3'
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={lines[name]}/></svg>;
}

function SocialLinks({expanded=false}) {
  return <div className={expanded?'connections':'socials'}>
    {Object.entries(socials).map(([name,[label,url]]) => <a key={name}
      href={url} aria-label={label} target="_blank" rel="noopener noreferrer">
      <Icon name={name} size={21}/>{expanded && <>{label}<Icon name="up" size={16}/></>}
    </a>)}
  </div>;
}

function Modal({label,close,children,onKeyDown}) {
  const ref = useRef(null);
  useEffect(()=>{
    const dialog=ref.current;
    dialog.showModal();
    return ()=>dialog.close();
  },[]);
  return <dialog onKeyDown={onKeyDown} ref={ref} aria-label={label} onCancel={close} onClick={e=>{if(e.target===ref.current) close()}}>
    <div className="dialog-content">
      <button className="circle dismiss" onClick={close} aria-label="Close"><Icon name="close"/></button>
      {children}
    </div>
  </dialog>;
}

// Draw at the menu's native size. The cutouts remain transparent over the glass.
const menuGlyphs = {
  home: 'M2 9.7a2 2 0 0 1 .75-1.56L10.4 2.2a2.6 2.6 0 0 1 3.2 0l7.65 5.94A2 2 0 0 1 22 9.7v9.55A2.75 2.75 0 0 1 19.25 22H15v-7.5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1V22H4.75A2.75 2.75 0 0 1 2 19.25Z',
  folder: 'M1 7.5V6a3 3 0 0 1 3-3h4.1c1 0 1.5.22 2.18.92L12.36 6H20c1.25 0 2.17.56 2.67 1.5ZM1 9.3H23V18a3 3 0 0 1-3 3H4a3 3 0 0 1-3-3Z',
  person: 'M17.25 6.75a5.25 5.25 0 1 1-10.5 0 5.25 5.25 0 1 1 10.5 0ZM2.6 20.25c.5-4.1 4.32-6.55 9.4-6.55s8.9 2.45 9.4 6.55A1.57 1.57 0 0 1 19.8 22H4.2a1.57 1.57 0 0 1-1.6-1.75Z',
  gamepad: 'M7 4.5h10c3 0 4.55 2.1 5.25 5.5l1.18 6.04c.7 3.69-3.1 5.42-5.52 2.86L15.2 16H8.8l-2.71 2.9c-2.42 2.56-6.22.83-5.52-2.86L1.75 10C2.45 6.6 4 4.5 7 4.5Zm-.6 3.1v2.05H4.35v1.9H6.4v2.05h1.9v-2.05h2.05v-1.9H8.3V7.6Zm10.55 1.45a1.33 1.33 0 1 0 2.66 0 1.33 1.33 0 1 0-2.66 0Zm-3.1 3.1a1.33 1.33 0 1 0 2.66 0 1.33 1.33 0 1 0-2.66 0Z'
};

function MenuGlyph({name}) {
  return <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
    <path d={menuGlyphs[name]} fill="currentColor" fillRule="evenodd"/>
  </svg>;
}

const destinations = [{
  label:'Portfolio',
  children:[
    {label:'Home', value:'/', icon:<MenuGlyph name="home"/>},
    {label:'Projects', value:'/projects', icon:<MenuGlyph name="folder"/>},
    {label:'Profile', value:'/profile', icon:<MenuGlyph name="person"/>},
    {label:'R6 External', value:'/external', icon:<MenuGlyph name="gamepad"/>}
  ]
}];

function Header({page,contact,reduced}) {
  const [open,setOpen]=useState(false);
  const menu=useRef(null);
  const trigger=useRef(null);
  useEffect(()=>setOpen(false),[page]);
  useEffect(()=>{
    if (!open) return;
    function close(e) {
      if(e.key==='Escape') {
        setOpen(false);
        trigger.current?.focus();
      } else if(!menu.current?.contains(e.target)) setOpen(false);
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
  function select(path) {
    setOpen(false);
    if (path===page && path!=='/') trigger.current?.focus();
    else goTo(path);
  }
  return <header>
    <Link to="/" className="brand" aria-label="KAYAZ home"><img alt="" src="/assets/kayaz-logo.png" width="38" height="44"/>KAYAZ</Link>
    <button className="contact" onClick={contact} aria-haspopup="dialog">Get in touch <Icon name="up" size={16}/></button>
    <div className="navigation" ref={menu}>
      <button ref={trigger} className="circle menu" onClick={()=>setOpen(!open)} aria-expanded={open} aria-label="Menu" aria-controls="links">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor"
          strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M2 4H18"/><path d="M2 10H18"/><path d="M2 16H18"/>
        </svg>
      </button>
      <div id="links" className="dropdown" hidden={!open}>
        {open && <BranchedMenu items={destinations} defaultActive={page} onSelect={select}
          accentColor="#ff6958" lineColor="#655050" rowHeight={42} drawDuration={360} foldDuration={260}/>}
        <button className="motion-switch" role="switch" aria-checked={!reduced} onClick={()=>setAnimations(reduced)}>
          Animations <span aria-hidden="true"/>
        </button>
      </div>
    </div>
  </header>;
}

function Wordmark({reduced}) {
  const title=useRef(null);
  function light(event) {
    if(reduced) return;
    const letters = title.current.querySelectorAll('[data-letter]');
    const offsets = Array.from(letters,letter=>event.clientX-letter.getBoundingClientRect().left);
    letters.forEach((letter,i)=>letter.style.setProperty('--beam',offsets[i]+'px'));
  }
  return <h1 ref={title} aria-label="KAYAZ" onPointerMove={light}>
    {reduced ? 'KAYAZ' : <BlurText text="KAYAZ" trigger="load" animateBy="letters" delay={58} staggerFrom="center"
         stepDuration={0.31} distance={25} blur={10} direction="bottom"/>}
  </h1>;
}

function Home({reduced}) {
  return <section className="hero">
    <Wordmark reduced={reduced}/>
    <div className="actions">
      <Link to="/projects" className="action primary">View projects <Icon name="next" size={18}/></Link>
      <Link to="/external" className="action glass">R6 External <Icon name="up" size={17}/></Link>
    </div>
  </section>;
}

function Projects({reduced}) {
  return <section className="work">
    <h1>{reduced ? "Projects" : <BlurText text="Projects" trigger="load" animateBy="letters" delay={30} stepDuration={0.19} distance={14}/>}</h1>
    <div className="project-list">
      {projects.map(item=>{
        const {src:art,ratio}=item.media[0];
        return <Link key={item.path} className="project" to={item.path} style={{'--cover-ratio':ratio}}>
          <div className="thumbnail">
            {reduced ? <img src={art} alt=""/> :
              <TiltedCard imageSrc={art} altText="" containerHeight="100%" containerWidth="100%" imageHeight="100%"
                imageWidth="100%" rotateAmplitude={6} scaleOnHover={1} parallax={0} radius={14}
                intro={false} gyroscope={false} showTooltip={false} glare={0.22} shadow={0.35} />}
          </div>
          <span className="caption"><strong>{item.name}</strong><Icon name="up" size={18}/></span>
          <span className="category">{item.category} · {item.kind}</span>
        </Link>
      })}
    </div>
  </section>;
}

function ProjectPage({project,reduced}) {
  const {media,name,category,kind,description,access,link}=project;
  const [index,show]=useState(0);
  const item=media[index];
  const multiple=media.length>1;
  function step(n) { show(i=>(i+media.length+n)%media.length); }
  useEffect(()=>{
    if(media.length<2) return;
    function onKey(event) {
      if(event.altKey || event.ctrlKey || event.metaKey || !event.target.closest('main') || event.target.closest('video')) return;
      if(event.key==='ArrowRight') step(1);
      if(event.key==='ArrowLeft') step(-1);
    }
    document.addEventListener('keydown',onKey);
    return ()=>document.removeEventListener('keydown',onKey);
  },[media]);
  const viewer = <div className="viewer">
    {item.video
      ? <video key={item.src} src={item.src} aria-label={item.alt} controls playsInline preload="metadata"/>
      : <img key={item.src} src={item.src} alt={item.alt}/>}
  </div>;
  const controls = multiple && <div className="slides" role="group" aria-label="Gallery controls">
    <button className="circle" aria-label="Previous media" onClick={()=>step(-1)}><Icon name="back" size={17}/></button>
    {media.map((entry,i)=><button key={entry.src} className="preview" aria-label={entry.alt} title={entry.alt}
        aria-pressed={i===index} onClick={()=>show(i)}>
      {entry.video ? <span className="clip-mark"><Icon name="play" size={14}/>0:29</span> : <img src={entry.src} alt=""/>}
    </button>)}
    <button className="circle" aria-label="Next media" onClick={()=>step(1)}><Icon name="next" size={17}/></button>
  </div>;
  return <section className={multiple?"project-page showcase":"project-page"} aria-label={name}>
    <Link className="back-projects" to="/projects"><Icon name="back" size={17}/>All projects</Link>
    <div className="project-body">
      <div className="gallery" aria-label="Project media" role="group">
        {viewer}
        {controls}
        <span className="media-status" role="status">{index+1} of {media.length}. {item.alt}</span>
      </div>
      <div className="meta">
        <p className="category">{category} <span>·</span> {kind}</p>
        <h1>{reduced ? name : <BlurText trigger="load" text={name} animateBy="words" delay={70} stepDuration={.24} distance={14}/>}</h1>
        <p className="description">{description}</p>
        {access && <Link className="action primary" to={access}>Private access <Icon name="next" size={18}/></Link>}
        {link && <a className="action glass" href={link} target="_blank" rel="noopener noreferrer">View on GitHub <Icon name="up" size={17}/></a>}
      </div>
    </div>
  </section>;
}

function Intro({onReveal}) {
  const [done,setDone]=useState(false);
  useEffect(()=>{
    let finish, exit;
    function start() {
      if (document.hidden) return;
      document.removeEventListener('visibilitychange',start);
      finish=setTimeout(()=>setDone(true),2250);
      exit=setTimeout(onReveal,3000);
    }
    if (document.hidden) document.addEventListener('visibilitychange',start);
    else start();
    const key=e=>{ if(e.key==='Escape') onReveal(); };
    window.addEventListener('keydown',key);
    return ()=>{
      document.removeEventListener('visibilitychange',start);
      clearTimeout(finish);
      clearTimeout(exit);
      window.removeEventListener('keydown',key);
    };
  },[onReveal]);
  return <div className="intro">
    <LatticeLoader status={done?'done':'working'} label="Thinking" doneLabel="Done in"
      pattern="orbit" grid={3} shape="round" cellSize={8} gap={3} step={90}
      color="#ff4637" doneColor="#ff7363" glow glowColor="#ff3d2c" showTimer fontSize={17}/>
    <button className="skip" aria-label="Skip introduction" onClick={onReveal}/>
  </div>;
}

function App(){
  const [page,setPage]=useState(route);
  const project=projects.find(item=>item.path===page);
  const [contact,setContact]=useState(false);
  const reduced=useReducedMotion();
  const [intro,setIntro]=useState(()=>page==='/' && !reduced ? 'working' : 'off');
  const covered=intro==='working' && page==='/' && !reduced;
  const reveal=useCallback(()=>setIntro('ripple'),[]);
  useEffect(()=>{
    if (page!=='/' || reduced) setIntro('off');
    else if (intro==='ripple') {
      const end=setTimeout(()=>setIntro('off'),1400);
      return ()=>clearTimeout(end);
    }
  },[intro,page,reduced]);
  const content=useRef(null);
  useEffect(()=>{
    function update(event){
      const next = route();
      // A deliberate Home selection replays the intro without adding duplicate history.
      setIntro(next==='/' && event.type==='portfolio-navigate' && !reduced ? 'working' : 'off');
      setPage(next);
      setContact(false);
    }
    window.addEventListener('portfolio-navigate',update);
    window.addEventListener('popstate',update);
    return ()=>{
      window.removeEventListener('portfolio-navigate',update);
      window.removeEventListener('popstate',update);
    };
  },[reduced]);
  useEffect(()=>{
    document.title=page==='/'?'KAYAZ':pages[page]+' · KAYAZ';
    if(!covered) content.current?.focus({preventScroll:true});
  },[page,covered]);

  return <>
    {covered && <Intro onReveal={reveal}/>}
    <div inert={covered} className={'site '+(intro==='ripple'?'reveal ':'')+(page==='/'?'home':project?'projects':page.slice(1))}>
    {page!=='/external' && <Backdrop page={page} reduced={reduced} pulse={intro==='ripple'}/>}
    <Header page={project?'/projects':page} reduced={reduced} contact={()=>setContact(true)}/>
    <main key={page} ref={content} tabIndex={-1}>
      {page==='/' && !covered && <Home reduced={reduced}/>}
      {page==='/projects' && <Projects reduced={reduced}/>}
      {project && <ProjectPage project={project} reduced={reduced}/>}
      {page==='/profile' && <Profile {...{reduced,Link,SocialLinks,Icon}}/>}
      {page==='/external' && <iframe title="KAYAZ R6 External" key={String(reduced)} src={reduced?'/external/access?motion=off':'/external/access?motion=on'}/>}
    </main>
    <footer>
      {page!=='/profile' && page!=='/external' && <SocialLinks/>}
      <a className="privacy" href="/privacy">Privacy</a>
      {page==='/external' && <>
        <a className="privacy" href="/privacy#cookies">Cookies</a>
        <a className="privacy" href="https://discord.gg/PTTXK2x3VQ" target="_blank" rel="noopener noreferrer">Support</a>
      </>}
      <Sound reduced={reduced}/>
    </footer>
    {contact && <Modal label="Get in touch" close={()=>setContact(false)}>
      <div className="contact-content">
        <div className="kicker">Contact</div><h2>Get in touch<span>.</span></h2>
        <SocialLinks expanded/>
      </div>
    </Modal>}
    </div>
    {intro==='ripple' && <div className="ripple" aria-hidden="true"><i/><i/></div>}
  </>;
}

createRoot(document.getElementById('root')).render(<App/>);
