import { useEffect, useRef, useState } from 'react';
import { Icon, Modal } from './UI';
import { discordProfile, discordUsername } from './discord';

export function ProjectMedia({item, priority=false}) {
  const [expanded, setExpanded] = useState(false);
  const {src, width, height, alt, caption, video} = item;
  useEffect(()=>{
    if (!expanded) return;
    const close = ()=>setExpanded(false);
    window.addEventListener('hashchange', close);
    return ()=>window.removeEventListener('hashchange', close);
  },[expanded]);
  return <figure className="capture">
    {video
      ? <video src={src} width={width} height={height} aria-label={alt} controls playsInline preload="metadata"/>
      : <button className="enlarge" aria-label={'Enlarge ' + alt} aria-haspopup="dialog"
          onClick={()=>setExpanded(true)}>
          <img src={src} alt={alt} width={width} height={height}
            loading={priority?'eager':'lazy'} fetchPriority={priority?'high':'auto'}/>
          <span><Icon name="expand" size={17}/></span>
        </button>}
    <figcaption>{caption}</figcaption>
    {expanded && <Modal label={alt} className="lightbox" close={()=>setExpanded(false)}>
      <div className="lightbox-caption">
        <span>{caption}</span>
        <a href={src} target="_blank" rel="noopener noreferrer">Full size <Icon name="up" size={14}/></a>
      </div>
      <img src={src} alt={alt}/>
    </Modal>}
  </figure>;
}

function FeatureNav({features}) {
  const [current, setCurrent] = useState('');
  const nav = useRef(null);
  useEffect(()=>{
    const sections = features.map(({id})=>document.getElementById(id));
    // A direct link can arrive before React has mounted the requested section.
    const target = sections.find(section=>'#'+section.id===location.hash);
    target?.scrollIntoView({behavior:'instant'});

    function update() {
      const threshold = nav.current.offsetHeight + 48;
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      let active = '';
      for (const section of sections) {
        if (atEnd || section.getBoundingClientRect().top <= threshold) active = section.id;
      }
      setCurrent(active);
    }
    update();
    window.addEventListener('scroll', update, {passive:true});
    window.addEventListener('resize', update);
    return ()=>{
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  },[features]);

  return <nav className="feature-nav" aria-label="Project features" ref={nav}>
    {features.map(({name,id})=><a href={'#'+id} key={id} aria-label={name}
        aria-current={current===id?'location':undefined}>
      <Icon name={id} size={18}/>
      {id==='radar' ? <>Radar<span> / Overlay</span></> : name}
    </a>)}
    <a className="to-top" href="#top" aria-label="Back to top" title="Back to top"><Icon name="down" size={18}/></a>
  </nav>;
}

export function ProjectFeatures({features}) {
  return <>
    <FeatureNav features={features}/>
    {features.map(({name,id,summary,groups,media})=><section className="feature" key={id} id={id} aria-labelledby={id+'-heading'}>
      <h2 id={id+'-heading'}>{name}</h2>
      {summary && <p className="feature-summary">{summary}</p>}
      <div className="feature-content">
        {Object.entries(groups).map(([label,rows])=><div className="settings" key={label}>
          <h3>{label}</h3>
          <ul>{rows.map(([text,value])=><li key={text}>
            <span>{text}</span>{value && <strong>{value}</strong>}
          </li>)}</ul>
        </div>)}
        {media.map(item=><ProjectMedia key={item.src} item={item}/>)}
      </div>
    </section>)}
  </>;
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
  if (!project.sellSource) return null;
  return <>
    <div className="project-actions">
      <a className="action primary" href={discordProfile} target="_blank" rel="noopener noreferrer">
        <Icon name="Discord"/> Contact on Discord <Icon name="up" size={16}/>
      </a>
      <a className="action glass" href="#chams">Chams previews <Icon name="down" size={16}/></a>
    </div>
    <CopyDiscord/>
  </>;
}
