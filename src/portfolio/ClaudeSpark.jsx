// Adapted from TerryYu12/claude-spark-morph (MIT). See THIRD_PARTY_NOTICES.md.
// Each pair is the angle and outer radius of one ray in the measured cycle.
const frames = [
  [[20,22.5],[42,21.5],[58,21],[89,30.6],[115,28.3],[139,27.3],[174,26.3],[213,27.2],[246,29.4],[286,26.8],[320,27],[359,24.1]],
  [[18,27.2],[45,25.6],[64,24],[89,21.6],[116,19.5],[138,28.3],[175,29.1],[210,28.3],[241,29.3],[283,25.7],[316,27.3],[359,27.5]],
  [[18,28.1],[49,27],[65,27.4],[97,25.4],[122,22.6],[144,21.6],[171,19.8],[206,31.8],[237,30.4],[276,24.8],[312,27.6],[356,25.8]],
  [[14,26.2],[46,27.1],[67,26.2],[101,27.3],[127,26.1],[148,23.9],[178,21.8],[207,19.8],[237,32.1],[271,27.8],[305,27.5],[348,26.1]],
  [[13,25.9],[46,26.5],[66,26],[103,27.8],[133,27.8],[155,27.2],[185,25.9],[212,23.5],[236,22],[273,28],[302,28.2],[346,26.3]],
  [[5,27],[35,24.3],[57,24.7],[97,25.6],[130,27.2],[155,26.8],[188,26.8],[216,26],[241,24.1],[274,21.5],[305,20.7],[342,29.3]],
  [[6,27.8],[36,28],[55,26.7],[94,26.3],[126,25.8],[154,25.7],[189,27.2],[220,29.6],[245,28.3],[280,23.5],[306,21.2],[342,18.3]],
  [[15,19.7],[36,22],[57,29],[90,27.5],[120,28],[143,25.2],[182,26.3],[221,28.1],[248,28.5],[287,26.9],[321,24.6],[355,21.5]],
];
const cycle = 1600;
const stroke = 4.6;

export default function ClaudeSpark({elapsed}) {
  const phase = (elapsed % cycle) / cycle * frames.length;
  const index = Math.floor(phase);
  const fraction = phase - index;
  const next = frames[(index + 1) % frames.length];
  const rays = frames[index].map(([angle, radius], k) => {
    const [toAngle, toRadius] = next[k];
    const a = (angle + (toAngle - angle) * fraction) * Math.PI / 180;
    const length = radius + (toRadius - radius) * fraction - stroke / 2;
    return 'M0 0L' + (length * Math.cos(a)).toFixed(2) + ' ' + (length * Math.sin(a)).toFixed(2);
  });
  return <svg className="hv-mark" viewBox="-33 -33 66 66" aria-hidden="true">
    <path d={rays.join('')} stroke="currentColor" strokeWidth={stroke} strokeLinecap="round"/>
    <circle r="6" fill="currentColor"/>
  </svg>;
}
