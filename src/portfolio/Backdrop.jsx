import Topography from './Topography';
import FloatingLines from './FloatingLines';

// Keep a wave visible during shader setup and on browsers without WebGL 2.
function Ribbons() {
  return <svg className="ribbons" viewBox="0 0 1200 800" preserveAspectRatio="none" fill="none">
    <defs>
      <linearGradient id="thread">
        <stop stopColor="#ff6758"/><stop offset=".45" stopColor="#8b0b16"/>
        <stop offset=".86" stopColor="#ff2719"/><stop offset="1" stopColor="#ffa885"/>
      </linearGradient>
    </defs>
    {[0,1].map(n=><g key={n} stroke="url(#thread)" transform={n?'rotate(180 600 400)':undefined}>
      {Array.from({length:18},(_,i)=><path key={i} opacity={.88-i*.043}
        d={`M-50 ${120+i*15} C360 ${670-i*16} 910 ${-270+25*i} 1250 ${346-i*9}`}/>)}
    </g>)}
  </svg>;
}

export default function Backdrop({page,reduced,pulse}) {
  if (page==='/') return <div className="terrain" aria-hidden="true">
    <Topography key={String(reduced)} color="#a6000b" lineCount={15} lineWidth={1.2}
      elevation={1} foreground={0} tilt={15} speed={.25} direction="forward"
      glow={1.5} depthOfField={.4} fog={.35} brightness={2}
      mouseInteraction={!reduced} hoverEffect="lift" clickEffect="pulse"
      mouseStrength={1.5} intro={false} centerPulse={pulse}/>
    <div className="contours"/>
  </div>;
  if (page==='/profile') return <div className="profile-film" aria-hidden="true">
    <video src="/g.mp4" autoPlay={!reduced} key={String(reduced)} muted loop playsInline preload="auto"/>
  </div>;
  return <div className="aurora" aria-hidden="true">
    <FloatingLines key={String(reduced)} linesGradient={['#6a0014','#fd1925','#ff5335','#ffb18a','#ff3625','#d60723','#720014']}
      topWavePosition={{x:8.6,y:.60,rotate:-.93}}
      middleWavePosition={{x:4.7,y:-.54,rotate:.97}}
      bottomWavePosition={{x:1.55,y:-.64,rotate:-1.22}}
      lineCount={[14,17,12]} lineDistance={[4.5,4,4.2]} amplitude={1.16}
      animationSpeed={1.28} backgroundColor="#080507" lineWidth={.94} glow={1.24} brightness={1.24}
      depthOfField={.35} parallaxStrength={.14} bendRadius={4.5} bendStrength={-.62}
      intro={false} interactive={!reduced} clickSwirl={!reduced} parallax={!reduced}/>
    <Ribbons/>
  </div>;
}
