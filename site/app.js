// Claude ilə sıfırdan Reels — page behaviour

// ---- WhatsApp: change the number here only ----
const WA_NUMBER = '994556041922';
const WA_TEXT = "Salam! 'Claude ilə sıfırdan Reels' kursunu almaq istəyirəm.";
const waLink = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(WA_TEXT)}`;
document.querySelectorAll('.js-buy').forEach((a) => {
  a.href = waLink;
  a.target = '_blank';
  a.rel = 'noopener';
  // count clicks on every buy button in GoatCounter (event: "kursu-al")
  a.addEventListener('click', () => {
    if (window.goatcounter && window.goatcounter.count) {
      window.goatcounter.count({ path: 'kursu-al', title: 'Kursu al (WhatsApp)', event: true });
    }
  });
});

const heroVideo = document.getElementById('heroVideo');

// ---- sticky header: compact once the page scrolls ----
const bar = document.querySelector('.bar');
const onScroll = () => bar.classList.toggle('is-scrolled', window.scrollY > 40);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ---- staggered section entrances ----
const reveals = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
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

// ---- video carousel (swipe, arrows, dots, inline playback) ----
const track = document.getElementById('track');
if (track) {
  const slides = [...track.querySelectorAll('.slide')];
  const dots = [...document.querySelectorAll('#dots button')];
  const prev = document.getElementById('prev');
  const next = document.getElementById('next');
  let current = 0;

  const stopAll = (except) => {
    slides.forEach((s) => {
      if (s === except) return;
      const v = s.querySelector('video');
      if (!v.paused) v.pause();
      s.classList.remove('is-playing');
      v.controls = false;
    });
  };
  const setCurrent = (i) => {
    current = i;
    dots.forEach((d, k) => d.setAttribute('aria-current', String(k === i)));
    const cap = document.getElementById('slideCap');
    if (cap) cap.innerHTML = `<strong>${slides[i].dataset.title}</strong> ${slides[i].dataset.meta}`;
    prev.disabled = i === 0;
    next.disabled = i === slides.length - 1;
    stopAll(slides[i]);
  };
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const goTo = (i) => {
    const k = Math.max(0, Math.min(slides.length - 1, i));
    track.scrollTo({ left: k * track.clientWidth, behavior: calm.matches ? 'auto' : 'smooth' });
  };
  prev.addEventListener('click', () => goTo(current - 1));
  next.addEventListener('click', () => goTo(current + 1));
  dots.forEach((d, k) => d.addEventListener('click', () => goTo(k)));
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(current + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(current - 1); }
  });
  let raf;
  track.addEventListener('scroll', () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const i = Math.round(track.scrollLeft / track.clientWidth);
      if (i !== current) setCurrent(i);
    });
  }, { passive: true });

  slides.forEach((s) => {
    const v = s.querySelector('video');
    s.querySelector('.slide__play').addEventListener('click', () => {
      if (!v.getAttribute('src')) v.src = v.dataset.src;
      stopAll(s);
      if (heroVideo) heroVideo.pause();
      s.classList.add('is-playing');
      v.controls = true;
      v.play().catch(() => {});
    });
    v.addEventListener('ended', () => { s.classList.remove('is-playing'); v.controls = false; });
  });
  setCurrent(0);
}

// ---- client case video (inline, with sound) ----
const caseVideo = document.getElementById('caseVideo');
const casePlay = document.getElementById('casePlay');
if (caseVideo && casePlay) {
  casePlay.addEventListener('click', () => {
    if (!caseVideo.getAttribute('src')) caseVideo.src = caseVideo.dataset.src;
    if (heroVideo) heroVideo.pause();
    document.querySelectorAll('.slide video').forEach((v) => v.pause());
    casePlay.hidden = true;
    caseVideo.controls = true;
    caseVideo.play().catch(() => {});
  });
  caseVideo.addEventListener('ended', () => { casePlay.hidden = false; caseVideo.controls = false; });
}

// ---- cost calculator ----
const range = document.getElementById('calcRange');
if (range) {
  const out = document.getElementById('calcN');
  const ed = document.getElementById('calcEditor');
  const bE = document.getElementById('barEditor');
  const bC = document.getElementById('barCourse');
  const bL = document.getElementById('barLater');
  const FIRST = 30 + 40, LATER = 40; // Claude Pro is about 40 AZN a month
  const update = () => {
    const n = Number(range.value);
    const editor = n * 80; // an editor asks about 80 AZN per Reel
    const max = Math.max(editor, FIRST);
    out.textContent = n;
    ed.textContent = `${editor} ₼`;
    bE.style.width = (editor / max) * 100 + '%';
    bC.style.width = (FIRST / max) * 100 + '%';
    bL.style.width = (LATER / max) * 100 + '%';
  };
  range.addEventListener('input', update);
  update();
}

// ---- hero "listen with sound" player (dialog) ----
const player = document.getElementById('player');
const pv = document.getElementById('playerVideo');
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
}
document.getElementById('heroSound')?.addEventListener('click', () => openPlayer('media/avtobus-isiqforu.mp4'));
document.getElementById('playerClose').addEventListener('click', closePlayer);
player.addEventListener('close', () => { pv.pause(); if (heroVideo) heroVideo.play().catch(() => {}); });
player.addEventListener('click', (e) => { if (e.target === player) closePlayer(); });

// loops play only on screen; carousel videos pause when scrolled away
if ('IntersectionObserver' in window) {
  const vio = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      const v = e.target;
      if (v.loop) { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }
      else if (!e.isIntersecting && !v.paused) v.pause();
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('video').forEach((v) => { if (v.id !== 'playerVideo') vio.observe(v); });

  // looping CSS drawings (waveform, playhead, caret, flames) pause off screen to save battery
  const aio = new IntersectionObserver((entries) => {
    entries.forEach((e) => e.target.classList.toggle('is-off', !e.isIntersecting));
  });
  document.querySelectorAll('.art').forEach((el) => aio.observe(el));
}
