// Claude ilə sıfırdan Reels — page behaviour

// ---- WhatsApp: change the number here only ----
const WA_NUMBER = '994556041922';
const WA_TEXT = "Salam! 'Claude ilə sıfırdan Reels' kursunu almaq istəyirəm.";
const waLink = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(WA_TEXT)}`;
document.querySelectorAll('.js-buy').forEach((a) => {
  a.href = waLink;
  a.target = '_blank';
  a.rel = 'noopener';
});

// ---- staggered section entrances ----
const reveals = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  // stagger siblings inside the same parent
  const groups = new Map();
  reveals.forEach((el) => {
    const p = el.parentElement;
    const i = groups.get(p) || 0;
    el.style.setProperty('--d', `${Math.min(i, 4) * 70}ms`);
    groups.set(p, i + 1);
  });
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px 15% 0px', threshold: 0 });
  reveals.forEach((el) => io.observe(el));
} else {
  reveals.forEach((el) => el.classList.add('is-in'));
}

// ---- how-it-works accordion ----
const stages = [...document.querySelectorAll('.stage')];
stages.forEach((stage) => {
  stage.querySelector('.stage__name').addEventListener('click', () => {
    stages.forEach((s) => {
      const open = s === stage;
      s.classList.toggle('is-open', open);
      s.querySelector('.stage__name').setAttribute('aria-expanded', String(open));
    });
  });
});

// ---- cost calculator ----
const range = document.getElementById('calcRange');
if (range) {
  const out = document.getElementById('calcN');
  const ed = document.getElementById('calcEditor');
  const co = document.getElementById('calcCourse');
  const fmt = (n) => String(n);
  const update = () => {
    const n = Number(range.value);
    out.textContent = n;
    ed.textContent = `${fmt(n * 200)}–${fmt(n * 300)} ₼`;
    co.textContent = `${30 + 34} ₼`;
    const pct = ((n - range.min) / (range.max - range.min)) * 100;
    range.style.setProperty('--p', pct + '%');
  };
  range.addEventListener('input', update);
  update();
}

// ---- video player (dialog) ----
const player = document.getElementById('player');
const pv = document.getElementById('playerVideo');
const heroVideo = document.getElementById('heroVideo');
function openPlayer(src) {
  if (heroVideo) heroVideo.pause();
  pv.src = src;
  if (typeof player.showModal === 'function') player.showModal();
  else player.setAttribute('open', '');
  pv.play().catch(() => {});
}
function closePlayer() {
  pv.pause();
  pv.removeAttribute('src');
  pv.load();
  if (player.open) player.close();
  if (heroVideo) heroVideo.play().catch(() => {});
}
document.querySelectorAll('.reel__play').forEach((b) => b.addEventListener('click', () => openPlayer(b.dataset.src)));
document.getElementById('heroSound')?.addEventListener('click', () => openPlayer('media/fantom-tixac.mp4'));
document.getElementById('playerClose').addEventListener('click', closePlayer);
player.addEventListener('close', () => { pv.pause(); if (heroVideo) heroVideo.play().catch(() => {}); });
player.addEventListener('click', (e) => { if (e.target === player) closePlayer(); });

// ---- mobile buy dock: show after the hero, hide over the price section ----
const dock = document.getElementById('dock');
const hero = document.querySelector('.hero');
const price = document.getElementById('qiymet');
if (dock && hero && 'IntersectionObserver' in window) {
  let pastHero = false, atPrice = false, atCalc = false;
  const sync = () => {
    const on = pastHero && !atPrice && !atCalc;
    dock.classList.toggle('is-on', on);
    dock.setAttribute('aria-hidden', String(!on));
    dock.querySelector('a').tabIndex = on ? 0 : -1;
  };
  new IntersectionObserver(([e]) => { pastHero = !e.isIntersecting; sync(); }).observe(hero);
  if (price) new IntersectionObserver(([e]) => { atPrice = e.isIntersecting; sync(); }).observe(price);
  const calc = document.getElementById('calc');
  if (calc) new IntersectionObserver(([e]) => { atCalc = e.isIntersecting; sync(); }).observe(calc);
}

// pause looping videos that are off screen (saves battery and data)
if ('IntersectionObserver' in window) {
  const vio = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      const v = e.target;
      if (e.isIntersecting) v.play().catch(() => {});
      else v.pause();
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('video[loop]').forEach((v) => vio.observe(v));
}
