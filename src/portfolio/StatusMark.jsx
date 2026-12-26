// React Bits StatusMark, adapted to the running and done states of the replay.
// The replay clock drives the arc directly so pause and resume stay in sync.
import './StatusMark.css';

const CHECK = 'M7.5 12.25 10.5 15.25 16.75 8.75';

export default function StatusMark({status, progress, label, size=23, strokeWidth=2}) {
  const r = 10 - strokeWidth / 2;
  const circumference = 2 * Math.PI * r;
  const arc = status === 'done' ? 1 : Math.min(1, Math.max(0, progress));

  return <span className="status-mark" role="status" data-status={status}>
    <svg className="status-mark__glyph" viewBox="0 0 24 24" width={size} height={size}
         stroke="currentColor" strokeWidth={strokeWidth} fill="none" strokeLinecap="round" aria-hidden="true">
      <circle className="status-mark__track" cx="12" cy="12" r={r}/>
      <circle cx="12" cy="12" r={r} transform="rotate(-90 12 12)"
        strokeDasharray={arc*circumference+' '+(1-arc)*circumference} opacity={arc ? 1 : 0}/>
      <path className="status-mark__check" d={CHECK} strokeLinejoin="round" pathLength="1"/>
    </svg>
    {label}
  </span>;
}
