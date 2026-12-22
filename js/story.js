'use strict';
/* The page itself: language, scroll → story time, the gate, dock, countdown, card viewer.
   The 3D world (js/world) is optional: everything here works without it. */
(() => {
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const world = () => window.World;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  const sections = $$('.ch');
  const gate = $('#gate');
  const story = $('#story');
  let lang = 'kn';
  try { lang = localStorage.getItem('invite-lang') === 'en' ? 'en' : 'kn'; } catch {}

  /* ── story time ──
     `time` counts chapters (0 = first, fractions while travelling between two).
     `stage` is the same moment on the 3D day, which has stops 0 … 7 (-1 behind the curtain).
     Each chapter names its stop in data-stop, so a chapter can be left out without the sky skipping a stop. */
  const stops = sections.map((s, i) => +s.dataset.stop || i);
  let anchors = [], holds = [], frames = [], opened = false, time = -1, stage = -1;

  const stageAt = t => {
    if (t <= 0) return t;
    const i = Math.min(Math.floor(t), stops.length - 1), next = stops[Math.min(i + 1, stops.length - 1)];
    return stops[i] + (next - stops[i]) * (t - i);
  };

  function measure() {
    anchors = sections.map(s => s.offsetTop);
    holds = sections.map((s, i) => anchors[i] + Math.max(0, s.offsetHeight - innerHeight));
    /* how much of the screen each chapter's text leaves free above it, for the camera to frame into;
       indexed by stop, and a stop without a chapter borrows from its neighbours */
    frames = [];
    sections.forEach((s, i) => { frames[stops[i]] = clamp(s.querySelector('.copy').offsetTop / innerHeight + .045, .36, .62); });
    for (let k = 0; k < Math.max(...stops); k++) {
      if (frames[k] !== undefined) continue;
      let a = k - 1, b = k + 1;
      while (frames[a] === undefined) a--;
      while (frames[b] === undefined) b++;
      frames[k] = (frames[a] + frames[b]) / 2;
    }
    onScroll();
  }
  function timeAt(y) {
    for (let i = 0; i < sections.length; i++) {
      if (y > holds[i] + 1) continue;
      if (i === 0 || y >= anchors[i]) return i;
      const f = clamp((y - holds[i - 1]) / (anchors[i] - holds[i - 1]));
      const g = clamp((f - .05) / .9);
      return i - 1 + g * g * (3 - 2 * g);
    }
    return sections.length - 1;
  }
  function drawSun(t) {
    // noon (chapter 4) sits at the top of the arc, because that is when the muhurtham is
    const f = t <= 4 ? clamp((t + 1) / 5) * .5 : .5 + clamp((t - 4) / 3) * .5;
    const a = Math.PI * (1 - f);
    $('#sunDot').setAttribute('cx', (60 + 50 * Math.cos(a)).toFixed(1));
    $('#sunDot').setAttribute('cy', (54 - 46 * Math.sin(a)).toFixed(1));
    $('#sunArc').classList.toggle('night', t > 6.3 || t === 3);
  }
  function onScroll() {
    time = opened ? timeAt(scrollY) : -1;
    stage = stageAt(time);
    document.body.dataset.ch = String(Math.round(stage));
    drawSun(stage);
    world()?.setTime(stage);
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', measure);

  /* ── reveals ── */
  const visible = new Set();
  function reveal() { sections.forEach(s => s.classList.toggle('in', opened && visible.has(s))); }
  sections.forEach(s => [...s.querySelector('.copy').children].forEach((el, i) => el.style.setProperty('--i', i)));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => e.isIntersecting ? visible.add(e.target) : visible.delete(e.target));
      reveal();
    }, { rootMargin: '-28% 0px -28% 0px' });
    sections.forEach(s => io.observe(s));
    root.classList.add('reveal');
  }

  /* ── language ── */
  function applyLanguage() {
    const t = I18N[lang];
    root.lang = lang;
    document.title = t.title;
    $$('[data-i18n]').forEach(el => { el.textContent = t[el.dataset.i18n] ?? ''; });
    $$('[data-i18n-label]').forEach(el => el.setAttribute('aria-label', t[el.dataset.i18nLabel]));
    $$('[data-i18n-alt]').forEach(el => { el.alt = t[el.dataset.i18nAlt]; });
    $$('[data-lang]').forEach(el => el.setAttribute('aria-pressed', String(el.dataset.lang === lang)));
    if (CONFIG.whatsapp) {
      $('#rsvp').href = 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(t.rsvpMsg);
      $('#rsvp').hidden = false;
    }
    ['#icsStatus', '#blessStatus', '#shareStatus'].forEach(id => { $(id).textContent = ''; });
    updateMusic();
    updateTourButton();
    measure();
  }
  $$('[data-lang]').forEach(button => button.addEventListener('click', () => {
    if (button.dataset.lang === lang) return;
    // keep the guest on the same chapter although the text changes height
    const chapter = clamp(Math.round(time), 0, sections.length - 1);
    lang = button.dataset.lang;
    try { localStorage.setItem('invite-lang', lang); } catch {}
    stopTour();
    applyLanguage();
    if (opened) scrollTo(0, anchors[chapter]);
    onScroll();
  }));

  /* ── music ── */
  const musicButton = $('#music');
  function updateMusic() {
    musicButton.setAttribute('aria-pressed', String(Music.playing));
    musicButton.setAttribute('aria-label', I18N[lang][Music.playing ? 'musicPause' : 'musicPlay']);
  }
  Music.on(updateMusic);
  musicButton.addEventListener('click', () => Music.toggle());
  let resumeMusic = false;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { resumeMusic = Music.playing; Music.pause(); }
    else if (resumeMusic) Music.play();
  });

  /* ── gate: any tap, click, swipe, scroll or key starts it ── */
  story.inert = $('#dock').inert = true;
  let waiting = false;

  /* Browsers only allow sound from a tap or a key press. A scroll or swipe can open the curtain,
     so keep listening until the song is really playing. */
  const unlockEvents = ['pointerup', 'touchend', 'mousedown', 'keydown', 'click'];
  function unlockMusic(e) {
    if (e.target.closest?.('#music') || Music.playing) unlockEvents.forEach(type => removeEventListener(type, unlockMusic, true));
    else Music.play();
  }

  function openGate(quiet) {
    if (opened || waiting) return;
    if (!quiet) {
      Music.play();
      // capture phase, so the event that is opening the gate right now is not counted twice
      unlockEvents.forEach(type => addEventListener(type, unlockMusic, true));
    }
    /* still building on a slow phone: hold the curtain a moment so its fall is not missed */
    if (!quiet && !reduced.matches && !world() && !root.classList.contains('no-gl')) {
      waiting = true;
      $('#openGate').classList.add('waiting');
      const go = () => {
        if (!waiting) return;
        waiting = false;
        clearTimeout(limit);
        removeEventListener('world-ready', go);
        $('#openGate').classList.remove('waiting');
        reveal3d(false);
      };
      const limit = setTimeout(go, 7000);
      addEventListener('world-ready', go);
      return;
    }
    reveal3d(quiet);
  }
  function reveal3d(quiet) {
    if (opened) return;
    const instant = quiet || reduced.matches;
    world()?.openGate(instant);
    gate.classList.add('leaving');
    opened = true;
    setTimeout(() => {
      root.classList.remove('locked');
      story.inert = $('#dock').inert = false;
      measure();
      reveal();
      if (document.activeElement === document.body || gate.contains(document.activeElement)) {
        $('#hero').tabIndex = -1;
        $('#hero').focus({ preventScroll: true });
      }
    }, instant ? 0 : 1500);
    setTimeout(() => { gate.hidden = true; }, instant ? 0 : 1600);
  }
  $('#skipGate').addEventListener('click', () => { waiting = false; openGate(true); });
  // the button and every other spot on the screen
  gate.addEventListener('click', e => { if (!e.target.closest('#skipGate')) openGate(false); });
  // swipes and long presses never become a click
  let touch = null;
  gate.addEventListener('touchstart', e => {
    const t = e.touches[0];
    touch = e.touches.length === 1 ? { x: t.clientX, y: t.clientY, at: e.timeStamp, skip: !!e.target.closest('#skipGate') } : null;
  }, { passive: true });
  gate.addEventListener('touchend', e => {
    if (!touch) return;
    const t = e.changedTouches[0];
    const moved = Math.hypot(t.clientX - touch.x, t.clientY - touch.y) > 10;
    if (!touch.skip && (moved || e.timeStamp - touch.at > 450)) openGate(false);
    touch = null;
  }, { passive: true });
  gate.addEventListener('touchcancel', () => { touch = null; }, { passive: true });
  addEventListener('wheel', e => {
    if (!opened && !e.ctrlKey && (e.deltaX || e.deltaY)) openGate(false); // ctrl + wheel is zoom
  }, { passive: true });
  addEventListener('keydown', e => {
    if (opened || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    if (!(e.key.length === 1 || /^(Enter|Arrow|Page|Home|End)/.test(e.key))) return; // Tab, Esc, Shift… stay free
    if ((e.key === 'Enter' || e.key === ' ') && e.target.closest?.('button')) return; // the button clicks itself
    e.preventDefault();
    openGate(false);
  });

  /* ── countdown + calendar ── */
  const cells = $$('[data-cd]');
  function updateCountdown() {
    const left = Math.max(0, Math.floor((Date.parse(CONFIG.weddingStart) - Date.now()) / 1000));
    [Math.floor(left / 86400), Math.floor(left / 3600) % 24, Math.floor(left / 60) % 60, left % 60].forEach((v, i) => {
      const text = String(v).padStart(2, '0');
      if (cells[i].textContent === text) return;
      cells[i].textContent = text;
      cells[i].classList.remove('tick');
      void cells[i].offsetWidth;
      cells[i].classList.add('tick');
    });
    $('#countdown').hidden = left === 0;
    $('#countdownDone').hidden = left !== 0;
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  const start = new Date(CONFIG.weddingStart);
  const stamp = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  $('#googleCalendar').href = 'https://calendar.google.com/calendar/render?' + new URLSearchParams({
    action: 'TEMPLATE', text: CONFIG.calendarTitle,
    dates: stamp(start) + '/' + stamp(new Date(+start + CONFIG.googleCalendarHours * 3600000)),
    details: CONFIG.muhurthaDetails, location: CONFIG.calendarPlace
  });
  $('#mapsLink').href = $('#dockMap').href = CONFIG.mapsUrl;
  $('#icsLink').addEventListener('click', () => { $('#icsStatus').textContent = I18N[lang].icsHint; });

  /* ── blessings: akshata ── */
  function domShower() {
    const box = $('#petals');
    for (let i = 0; i < 60; i++) {
      const p = document.createElement('i');
      p.style.left = Math.random() * 100 + '%';
      p.style.setProperty('--dx', (Math.random() * 120 - 60) + 'px');
      p.style.animationDuration = 2.2 + Math.random() * 2 + 's';
      p.style.animationDelay = Math.random() * .6 + 's';
      p.addEventListener('animationend', () => p.remove());
      box.append(p);
    }
  }
  $('#bless').addEventListener('click', () => {
    if (world()) world().bless(); else if (!reduced.matches) domShower();
    navigator.vibrate?.(25);
    $('#blessStatus').textContent = I18N[lang].blessDone;
  });

  /* A tap on open sky throws a few petals; a sideways drag turns the mantapa. */
  const interactive = 'a, button, dialog, .person, .countdown';
  story.addEventListener('click', e => {
    if (!e.target.closest(interactive)) world()?.burstAt(e.clientX, e.clientY);
  });
  let drag = null;
  story.addEventListener('pointerdown', e => {
    if (e.target.closest(interactive) || !e.target.closest('#venue')) return;
    drag = { x: e.clientX };
    root.classList.add('dragging');
  });
  addEventListener('pointermove', e => {
    if (!drag) return;
    world()?.orbit((e.clientX - drag.x) / innerWidth);
    drag.x = e.clientX;
  }, { passive: true });
  const endDrag = () => { drag = null; root.classList.remove('dragging'); };
  addEventListener('pointerup', endDrag);
  addEventListener('pointercancel', endDrag);

  /* tilt cards */
  $$('[data-tilt]').forEach(card => {
    card.addEventListener('pointermove', e => {
      if (reduced.matches) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--ry', (((e.clientX - r.left) / r.width - .5) * 12).toFixed(1) + 'deg');
      card.style.setProperty('--rx', ((.5 - (e.clientY - r.top) / r.height) * 12).toFixed(1) + 'deg');
    });
    card.addEventListener('pointerleave', () => { card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg'); });
  });

  /* ── "play as a film": glides chapter by chapter until the guest touches anything ── */
  const tourButton = $('#tour');
  let tour = null;
  function updateTourButton() {
    tourButton.setAttribute('aria-pressed', String(!!tour));
    tourButton.setAttribute('aria-label', I18N[lang][tour ? 'tourStop' : 'tourStart']);
  }
  function stopTour() {
    if (!tour) return;
    cancelAnimationFrame(tour.frame);
    tour = null;
    updateTourButton();
  }
  function startTour() {
    measure();
    let from = clamp(Math.round(time), 0, sections.length - 1) + 1;
    if (from >= sections.length) { scrollTo(0, 0); from = 1; }
    const steps = [{ wait: 1200 }];
    for (let i = from; i < sections.length; i++) {
      // a longer stretch of scrolling (the dusk before the finale) gets proportionally longer
      steps.push({ to: anchors[i], ms: Math.round(3600 * Math.max(1, (anchors[i] - anchors[i - 1]) / (innerHeight * 1.85))) }, { wait: i === 3 ? 6500 : 4200 });
      if (holds[i] - anchors[i] > 30) steps.push({ to: holds[i], ms: Math.max(1500, (holds[i] - anchors[i]) * 16), linear: true }, { wait: 1800 });
    }
    tour = { steps, at: 0, began: null, origin: 0, frame: 0 };
    const run = now => {
      if (!tour) return;
      const step = tour.steps[tour.at];
      if (!step) return stopTour();
      if (tour.began === null) { tour.began = now; tour.origin = scrollY; }
      const k = clamp((now - tour.began) / (step.wait ?? step.ms));
      if (step.to !== undefined) {
        const e = step.linear ? k : k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        scrollTo(0, tour.origin + (step.to - tour.origin) * e);
      }
      if (k === 1) { tour.at++; tour.began = null; }
      tour.frame = requestAnimationFrame(run);
    };
    tour.frame = requestAnimationFrame(run);
    updateTourButton();
  }
  tourButton.addEventListener('click', () => tour ? stopTour() : startTour());
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(type => addEventListener(type, e => {
    if (tour && !e.target.closest?.('#tour, #music')) stopTour();
  }, { passive: true, capture: true }));

  const jump = y => scrollTo({ top: y, behavior: reduced.matches ? 'auto' : 'smooth' });
  $('#toMuhurtham').addEventListener('click', () => { measure(); jump(anchors[4]); });
  $('#replay').addEventListener('click', () => jump(0));

  /* ── share ── */
  $('#share').addEventListener('click', async () => {
    const url = location.href.split('#')[0];
    if (navigator.share) {
      try { await navigator.share({ title: I18N[lang].shareTitle, text: I18N[lang].shareText, url }); return; }
      catch (error) { if (error.name === 'AbortError') return; }
    }
    try { await navigator.clipboard.writeText(url); $('#shareStatus').textContent = I18N[lang].copied; }
    catch { $('#shareStatus').textContent = url; }
  });

  /* ── printed card ── */
  const box = $('#lightbox');
  const pages = $$('.lb-stage img');
  let page = 0;
  function showPage(n) {
    page = (n + pages.length) % pages.length;
    pages.forEach((img, i) => { img.hidden = i !== page; img.loading = 'eager'; });
    $('#lbCount').textContent = (page + 1) + ' / ' + pages.length;
    $('.lb-stage').scrollTop = 0;
  }
  $('#showCard').addEventListener('click', () => { showPage(0); box.showModal(); world()?.pause(true); });
  box.addEventListener('close', () => world()?.pause(false));
  box.addEventListener('click', e => { if (e.target === box) box.close(); });
  $('#lbClose').addEventListener('click', () => box.close());
  $('#lbPrev').addEventListener('click', () => showPage(page - 1));
  $('#lbNext').addEventListener('click', () => showPage(page + 1));
  box.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') showPage(page - 1);
    if (e.key === 'ArrowRight') showPage(page + 1);
  });

  applyLanguage();
  document.fonts?.ready.then(measure);
  if ('ResizeObserver' in window) new ResizeObserver(() => measure()).observe(story);

  window.Story = {
    get time() { return stage; },
    get frames() { return frames; },
    get opened() { return opened; }
  };
})();
