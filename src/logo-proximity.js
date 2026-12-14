// Track the visible artwork rather than making an invisible hit area over links.
export function trackProximity(element, update) {
  let active = false;
  function clear() {
    if (active) update(null);
    active = false;
  }
  function move(event) {
    const rect = element.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const dx = x - Math.max(0, Math.min(x, rect.width));
    const dy = y - Math.max(0, Math.min(y, rect.height));
    const reach = Math.min(150, Math.max(85, rect.height * 1.25));
    const distance = Math.hypot(dx, dy) / reach;
    if (distance >= 1) return clear();
    active = true;
    const power = 1 - distance * distance * (3 - 2 * distance);
    update({ x: x - dx * 0.8, y: y - dy * 0.8, power });
  }
  function up(event) {
    if (event.pointerType !== 'mouse') clear();
  }
  const events = [
    [window, 'pointermove', move], [window, 'pointerdown', move],
    [window, 'pointerup', up], [window, 'pointercancel', clear],
    [document.documentElement, 'pointerleave', clear], [window, 'blur', clear],
    [window, 'resize', clear], [document, 'visibilitychange', clear]
  ];
  for (const [target, name, fn] of events) target.addEventListener(name, fn, { passive: true });
  return () => {
    for (const [target, name, fn] of events) target.removeEventListener(name, fn);
  };
}
