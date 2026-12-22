{
  const rail = document.querySelector('.rail');
  const packet = document.getElementById('packet');
  const stops = [...document.querySelectorAll('.stop')];
  const links = [...document.querySelectorAll('.stops a')];
  const traces = [...document.querySelectorAll('.trace')];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const last = stops.length - 1;

  // Number each trace step so CSS can play them one after another.
  for (const t of traces) [...t.children].forEach((li, i) => li.style.setProperty('--i', i));

  // Where is the request? 0 = Browser, last = 200 OK, fractions in between.
  const position = () => {
    const line = innerHeight * 0.4;
    const end = document.documentElement.scrollHeight - innerHeight;
    if (scrollY >= end - 2) return last;
    let p = 0;
    for (let i = 0; i < last; i++) {
      const a = stops[i].offsetTop, b = stops[i + 1].offsetTop;
      const y = scrollY + line;
      if (y >= b) { p = i + 1; continue; }
      if (y > a) p = i + (y - a) / (b - a);
      break;
    }
    return Math.min(last, Math.max(0, p));
  };

  let shown = -1;
  const draw = p => {
    rail.style.setProperty('--p', (p / last).toFixed(4));
    const i = Math.min(last, Math.round(p));
    if (i === shown) return;
    shown = i;
    packet.textContent = stops[i].dataset.packet;
    packet.classList.toggle('done', i === last);
    links.forEach((a, k) => k === i ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current'));
  };

  const hasGsap = window.gsap && window.ScrollTrigger;

  if (hasGsap && !still) {
    gsap.registerPlugin(ScrollTrigger);
    const state = { p: position() };
    const follow = gsap.quickTo(state, 'p', { duration: 0.45, ease: 'power2.out', onUpdate: () => draw(state.p) });
    ScrollTrigger.create({ start: 0, end: 'max', onUpdate: () => follow(position()), onRefresh: () => follow(position()) });

    // Each trace plays when it comes into view and rewinds when you scroll back above it.
    for (const t of traces) {
      ScrollTrigger.create({
        trigger: t,
        start: 'top 75%',
        onEnter: () => t.classList.add('run'),
        onLeaveBack: () => t.classList.remove('run'),
      });
    }
    draw(state.p);
  } else {
    // No animation library or reduced motion: jump straight to each stop and show traces complete.
    document.documentElement.classList.remove('js');
    const update = () => draw(position());
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    update();
  }
}
