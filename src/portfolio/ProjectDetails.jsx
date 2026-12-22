import { useEffect, useRef, useState } from 'react';
import { Icon, Modal } from './UI';
import { discordProfile, discordUsername } from './discord';

export function ProjectGallery({project}) {
  const [earlier, setEarlier] = useState(false);
  const [index, show] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const media = earlier ? project.earlierMedia : project.media;
  const item = media[index];
  const multiple = media.length > 1;
  const touch = useRef(null);

  function switchAlbum(previous) {
    if (previous === earlier) return;
    setEarlier(previous);
    show(0);
  }
  function step(n) {
    show(i => (i + n + media.length) % media.length);
  }
  useEffect(() => {
    if (!multiple) return;
    function onKey(event) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return;
      if (!event.target.closest('main') || event.target.closest('video, dialog:not(.lightbox)')) return;
      if (event.key === 'ArrowRight') step(1);
      if (event.key === 'ArrowLeft') step(-1);
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [media]);

  const swipe = {
    onTouchStart(event) {
      touch.current = event.touches.length === 1 ? event.touches[0] : null;
    },
    onTouchEnd(event) {
      if (!touch.current) return;
      const dx = event.changedTouches[0].clientX - touch.current.clientX;
      const dy = event.changedTouches[0].clientY - touch.current.clientY;
      if (Math.abs(dx) > Math.max(40, Math.abs(dy) * 1.5)) step(dx < 0 ? 1 : -1);
      touch.current = null;
    }
  };
  const count = <span className="media-count">{index + 1} / {media.length}</span>;
  const previous = <button className="circle" aria-label="Previous media" onClick={()=>step(-1)}><Icon name="back" size={17}/></button>;
  const next = <button className="circle" aria-label="Next media" onClick={()=>step(1)}><Icon name="next" size={17}/></button>;
  const image = <img key={item.src} src={item.src} alt={item.alt}/>;

  return <div className="gallery" aria-label="Project media" role="group">
    {project.earlierMedia && <div className="albums" role="group" aria-label="Preview collection">
      <button aria-pressed={!earlier} onClick={()=>switchAlbum(false)}>Chams previews</button>
      <button aria-pressed={earlier} onClick={()=>switchAlbum(true)}>Earlier build</button>
      {count}
    </div>}
    <div className="viewer">
      {item.video
        ? <video key={item.src} src={item.src} aria-label={item.alt} controls playsInline preload="metadata"/>
        : multiple && !earlier
          ? <button className="enlarge" aria-label={'Enlarge ' + item.alt} aria-haspopup="dialog"
              onClick={()=>setExpanded(true)} {...swipe}>
              {image}<span><Icon name="expand" size={17}/></span>
            </button>
          : image}
    </div>
    {multiple && <div className="slides" role="group" aria-label="Gallery controls">
      {previous}
      {media.map((entry,i)=><button key={entry.src} className="preview" aria-label={entry.alt} title={entry.alt}
          aria-pressed={i===index} onClick={()=>show(i)}>
        {entry.video ? <span className="clip-mark"><Icon name="play" size={14}/>0:29</span> : <img src={entry.src} alt=""/>}
      </button>)}
      {next}
    </div>}
    <span className="media-status" role="status">{index+1} of {media.length}. {item.alt}</span>
    {expanded && <Modal label="Chams previews" className="lightbox" close={()=>setExpanded(false)}>
      <a className="full-image" href={item.src} target="_blank" rel="noopener noreferrer">
        Full size <Icon name="up" size={14}/>
      </a>
      <div className="lightbox-frame" {...swipe}>{image}</div>
      <div className="lightbox-caption">
        {previous}
        <span role="status">{item.alt} {count}</span>
        {next}
      </div>
    </Modal>}
  </div>;
}

function FeatureList({project, close}) {
  const {features} = project;
  const [active, select] = useState(0);
  const tabs = useRef(null);
  function chooseTab(event) {
    const last = features.length - 1;
    const keys = {
      ArrowRight: active === last ? 0 : active + 1,
      ArrowLeft: active === 0 ? last : active - 1,
      Home: 0, End: last
    };
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    const next = keys[event.key];
    select(next);
    tabs.current.children[next].focus();
  }
  return <Modal label={project.name + ' features'} className="feature-dialog" close={close}>
    <div className="feature-head">
      <p className="category">{project.name}</p>
      <h2>Features</h2>
    </div>
    <div role="tablist" aria-label="Feature categories" ref={tabs} onKeyDown={chooseTab}>
      {features.map(({name},i)=><button key={name} role="tab" id={'tab-'+i} aria-controls={'features-'+i}
          aria-label={name} aria-selected={i===active} tabIndex={i===active?0:-1} onClick={()=>select(i)}>
        {name==='Radar / Overlay' ? <>Radar<span> / Overlay</span></> : name}
      </button>)}
    </div>
    {features.map(({name,groups},i)=><div key={name} role="tabpanel" hidden={i!==active}
        id={'features-'+i} aria-labelledby={'tab-'+i} tabIndex={0}>
      {Object.entries(groups).map(([label,rows])=><section key={label}>
        <h3>{label}</h3>
        <ul>{rows.map(([text,value])=><li key={text}>
          <span>{text}</span>{value && <strong>{value}</strong>}
        </li>)}</ul>
      </section>)}
    </div>)}
  </Modal>;
}

function CopyDiscord() {
  const [status, setStatus] = useState('');
  const username = useRef(null);
  useEffect(()=>{
    if (!status) return;
    const timer=setTimeout(()=>setStatus(''),2400);
    return ()=>clearTimeout(timer);
  },[status]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(discordUsername);
      setStatus('Copied');
    } catch {
      window.getSelection()?.selectAllChildren(username.current);
      setStatus('Copy selection');
    }
  }
  return <button className="copy-discord" onClick={copy} title="Copy Discord username" aria-label={'Copy Discord username @'+discordUsername}>
    <span>@<span ref={username}>{discordUsername}</span></span><Icon name={status==='Copied'?'check':'copy'} size={15}/>
    <span role="status">{status}</span>
  </button>;
}

export function ProjectOptions({project}) {
  const [open, setOpen] = useState(false);
  if (!project.features && !project.sellSource) return null;
  return <>
    <div className="project-actions">
      {project.sellSource && <a className="action primary" href={discordProfile} target="_blank" rel="noopener noreferrer">
        <Icon name="Discord"/> Contact on Discord <Icon name="up" size={16}/>
      </a>}
      {project.features && <button className="action glass" aria-haspopup="dialog" onClick={()=>setOpen(true)}>
        <Icon name="list" size={18}/> Features
      </button>}
    </div>
    {project.sellSource && <CopyDiscord/>}
    {open && <FeatureList project={project} close={()=>setOpen(false)}/>}
  </>;
}
