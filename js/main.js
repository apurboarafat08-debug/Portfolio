/* Yeaseen Arafat Apurbo — portfolio interactions (GSAP + vanilla JS) */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  gsap.registerPlugin(ScrollTrigger);

  /* Split section headings into words so they can be revealed */
  $$('.split').forEach(el => {
    el.innerHTML = el.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(' ');
  });

  /* ---- Page entrance: one orchestrated hero sequence ---- */
  if (!reduce) {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.from('.hero-bg', { yPercent: 30, opacity: 0, duration: 1.2 })
      .from('.portrait', { y: 80, opacity: 0, duration: 1.1 }, '-=.8')
      .from('.hero-left > *, .hero-right > *', { y: 30, opacity: 0, stagger: .08, duration: .8 }, '-=.7')
      .from('.island', { y: -80, opacity: 0, duration: .9, ease: 'back.out(1.4)' }, '-=.9');

    /* Scroll reveals: headings and body lines */
    $$('.big-h .w, .contact-h .w').forEach(w => gsap.from(w, {
      yPercent: 110, duration: 1, ease: 'power4.out',
      scrollTrigger: { trigger: w, start: 'top 90%' }
    }));
    $$('.reveal').forEach(el => gsap.from(el, {
      y: 30, opacity: 0, duration: .8, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%' }
    }));
    gsap.from('.skill', { y: 50, opacity: 0, stagger: .1, duration: .8, scrollTrigger: { trigger: '.skill-grid', start: 'top 80%' } });
    gsap.from('.project', { y: 60, opacity: 0, stagger: .15, duration: .9, scrollTrigger: { trigger: '#projects .row', start: 'top 80%' } });
    gsap.from('.c-card', { y: 30, opacity: 0, stagger: .08, scrollTrigger: { trigger: '.contact .row', start: 'top 85%' } });

    /* Career spotlight entrance */
    gsap.from('.spotlight-num', { x: -80, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: '.spotlight', start: 'top 78%' } });
    gsap.from('.reveal-spotlight', { y: 35, opacity: 0, stagger: .1, duration: .85, ease: 'power3.out', scrollTrigger: { trigger: '.spotlight', start: 'top 78%' } });

    /* Subtle parallax on the giant background word */
    gsap.to('.hero-bg', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  }

  /* ---- Navigation: mobile menu + active section ---- */
  const btn = $('#menuBtn'), menu = $('#mobileMenu');
  const setMenu = open => { btn.setAttribute('aria-expanded', open); menu.classList.toggle('open', open); };
  btn.addEventListener('click', () => setMenu(btn.getAttribute('aria-expanded') !== 'true'));
  $$('#mobileMenu a').forEach(a => a.addEventListener('click', () => setMenu(false)));

  const links = $$('.island-links a');
  $$('main section[id]').forEach(sec => {
    ScrollTrigger.create({
      trigger: sec, start: 'top 50%', end: 'bottom 50%',
      onToggle: s => s.isActive && links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + sec.id))
    });
  });

  /* ---- Back to top ---- */
  const top = $('#toTop');
  addEventListener('scroll', () => top.classList.toggle('show', scrollY > 700), { passive: true });
  top.addEventListener('click', () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));

  /* ---- Skill card glow follows pointer ---- */
  $$('.skill').forEach(c => c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', e.clientX - r.left + 'px');
    c.style.setProperty('--my', e.clientY - r.top + 'px');
  }));

  /* ---- AI Expert icon subtle float ---- */
  if (!reduce) {
    gsap.to('.skill-ai-icon', { y: -4, duration: 2.2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  }

  /* ---- Portrait reveal: real photo clipped by a lagging, wobbling circle ---- */
  const portrait = $('#portrait');
  let tx = 50, ty = 40, cx = 50, cy = 40, tr = 0, cr = 0, running = false, t0 = 0;
  const radius = () => portrait.offsetWidth * (fine ? .22 : .26);

  const frame = t => {
    // Ease toward target for the trailing feel
    cx += (tx - cx) * .12; cy += (ty - cy) * .12; cr += (tr - cr) * .1;
    // Organic wobble: slightly vary the radius over time
    const wob = reduce ? 0 : Math.sin(t / 260) * 5;
    portrait.style.setProperty('--x', cx + '%');
    portrait.style.setProperty('--y', cy + '%');
    portrait.style.setProperty('--r', Math.max(0, cr + (cr > 2 ? wob : 0)) + 'px');
    if (Math.abs(tx - cx) > .05 || Math.abs(ty - cy) > .05 || Math.abs(tr - cr) > .5 || tr > 0) requestAnimationFrame(frame);
    else running = false;
  };
  const kick = () => { if (!running) { running = true; requestAnimationFrame(frame); } };
  const move = e => {
    const r = portrait.getBoundingClientRect();
    tx = ((e.clientX - r.left) / r.width) * 100;
    ty = ((e.clientY - r.top) / r.height) * 100;
    tr = radius();
    kick();
  };
  portrait.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { cx = tx = ((e.clientX - portrait.getBoundingClientRect().left) / portrait.offsetWidth) * 100; cy = ty = ((e.clientY - portrait.getBoundingClientRect().top) / portrait.offsetHeight) * 100; } move(e); });
  portrait.addEventListener('pointermove', move);
  portrait.addEventListener('pointerleave', () => { tr = 0; kick(); });
  portrait.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') { tr = 0; kick(); } });
  portrait.addEventListener('pointercancel', () => { tr = 0; kick(); });

  /* Touch devices: a short automatic sweep on first view shows the effect; then tap or drag to reveal */
  if (!fine && !reduce) {
    ScrollTrigger.create({
      trigger: portrait, start: 'top 80%', once: true,
      onEnter: () => {
        tx = 30; ty = 35; cx = 30; cy = 35; tr = radius(); kick();
        setTimeout(() => { tx = 70; ty = 45; }, 700);
        setTimeout(() => { tr = 0; kick(); }, 1600);
      }
    });
  }

  /* ---- Custom cursor (desktop only) ---- */
  if (fine) {
    const cur = $('.cursor');
    let mx = 0, my = 0, px = 0, py = 0;
    addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; cur.classList.add('on'); }, { passive: true });
    const loop = () => { px += (mx - px) * .18; py += (my - py) * .18; cur.style.transform = `translate(${px}px,${py}px)`; requestAnimationFrame(loop); };
    loop();
    $$('a,button,.skill,.portrait').forEach(el => {
      el.addEventListener('pointerenter', () => cur.classList.add('big'));
      el.addEventListener('pointerleave', () => cur.classList.remove('big'));
    });
  }

  /* ---- Magnetic buttons ---- */
  if (fine && !reduce) {
    $$('.magnetic').forEach(b => {
      const qx = gsap.quickTo(b, 'x', { duration: .4, ease: 'power3' });
      const qy = gsap.quickTo(b, 'y', { duration: .4, ease: 'power3' });
      b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); qx((e.clientX - r.left - r.width / 2) * .3); qy((e.clientY - r.top - r.height / 2) * .3); });
      b.addEventListener('pointerleave', () => { qx(0); qy(0); });
    });
  }
})();