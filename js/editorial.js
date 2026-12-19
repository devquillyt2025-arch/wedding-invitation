'use strict';

(() => {
  const root = document.documentElement;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const ui = {
    en: {
      language: 'Language', chapters: 'Explore chapters', contents: 'In this celebration',
      blessings: 'The blessings', groom: 'The groom', bride: 'The bride',
      celebration: 'The celebration', venue: 'The venue', invitation: 'The invitation',
      families: 'Our families', close: 'Close', previous: 'Previous page', next: 'Next page',
      enter: 'Enter our celebration', skip: 'Skip introduction ↗', explore: 'Explore the invitation',
      couple: 'Krishna and Bhavani', top: 'Back to the beginning',
      title: 'Krishna & Bhavani — The Wedding'
    },
    kn: {
      language: 'ಭಾಷೆ', chapters: 'ಆಹ್ವಾನ ನೋಡಿ', contents: 'ನಮ್ಮ ಸಂಭ್ರಮದಲ್ಲಿ',
      blessings: 'ಶುಭಾಶೀರ್ವಾದ', groom: 'ವರ', bride: 'ವಧು',
      celebration: 'ಶುಭ ವಿವಾಹ', venue: 'ವಿವಾಹ ಸ್ಥಳ', invitation: 'ಆಮಂತ್ರಣ',
      families: 'ನಮ್ಮ ಕುಟುಂಬಗಳು', close: 'ಮುಚ್ಚಿ', previous: 'ಹಿಂದಿನ ಪುಟ', next: 'ಮುಂದಿನ ಪುಟ',
      enter: 'ನಮ್ಮ ಸಂಭ್ರಮಕ್ಕೆ ಬನ್ನಿ', skip: 'ನೇರವಾಗಿ ಆಹ್ವಾನಕ್ಕೆ ↗', explore: 'ಆಮಂತ್ರಣ ನೋಡಿ',
      couple: 'ಕೃಷ್ಣ ಮತ್ತು ಭವಾನಿ', top: 'ಆರಂಭಕ್ಕೆ ಹೋಗಿ',
      title: 'ಕೃಷ್ಣ ಮತ್ತು ಭವಾನಿ — ಶುಭ ವಿವಾಹ'
    }
  };
  // Start in Kannada unless the guest has explicitly chosen English before.
  let language = 'kn';
  try { language = localStorage.getItem('invite-lang') === 'en' ? 'en' : 'kn'; } catch {}
  const musicButton = document.querySelector('#music');
  const rsvpButton = document.querySelector('#rsvpButton');
  const contact = document.querySelector('#contact');
  const countdown = document.querySelector('#countdown');
  const countdownMessage = document.querySelector('#countdownMessage');
  const countdownCells = ['cdDays', 'cdHours', 'cdMins', 'cdSecs'].map(key => {
    const cell = document.createElement('div');
    const number = document.createElement('strong');
    const label = document.createElement('span');
    label.dataset.i18n = key;
    cell.append(number, label);
    countdown.append(cell);
    return number;
  });

  function updateCountdown() {
    const remaining = Math.max(0, Math.floor((new Date(CONFIG.weddingStart).getTime() - Date.now()) / 1000));
    const values = [Math.floor(remaining / 86400), Math.floor(remaining / 3600) % 24, Math.floor(remaining / 60) % 60, remaining % 60];
    countdownCells.forEach((cell, index) => { cell.textContent = String(values[index]).padStart(2, '0'); });
    countdown.hidden = remaining === 0;
    if (remaining === 0) countdownMessage.textContent = I18N[language].cdDone;
  }

  function updateMusic() {
    musicButton.setAttribute('aria-pressed', String(Music.playing));
    musicButton.setAttribute('aria-label', I18N[language][Music.playing ? 'musicPause' : 'musicPlay']);
  }

  function applyLanguage() {
    root.lang = language;
    document.title = ui[language].title;
    document.querySelectorAll('[data-i18n]').forEach(element => {
      element.textContent = I18N[language][element.dataset.i18n];
    });
    document.querySelectorAll('[data-i18n-alt]').forEach(element => {
      element.alt = I18N[language][element.dataset.i18nAlt];
    });
    document.querySelectorAll('[data-ui]').forEach(element => {
      element.textContent = ui[language][element.dataset.ui];
    });
    document.querySelectorAll('[data-label]').forEach(element => {
      element.setAttribute('aria-label', ui[language][element.dataset.label]);
    });
    document.querySelectorAll('[data-language]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.language === language));
    });
    if (CONFIG.whatsapp) {
      rsvpButton.href = 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(I18N[language].rsvpMsg);
      rsvpButton.hidden = false;
      contact.href = 'tel:+' + CONFIG.whatsapp;
      contact.textContent = '+' + CONFIG.whatsapp;
      contact.hidden = false;
    }
    const status = document.querySelector('#calendarStatus');
    if (status.textContent) status.textContent = I18N[language].icsHint;
    updateCountdown();
    updateMusic();
    updateLightbox();
  }
  document.querySelectorAll('[data-language]').forEach(button => {
    button.addEventListener('click', () => {
      language = button.dataset.language;
      try { localStorage.setItem('invite-lang', language); } catch {}
      applyLanguage();
    });
  });
  Music.on(updateMusic);
  musicButton.addEventListener('click', () => Music.toggle());
  document.addEventListener('visibilitychange', () => { if (document.hidden) Music.pause(); });

  const start = new Date(CONFIG.weddingStart);
  const end = new Date(start.getTime() + CONFIG.googleCalendarHours * 3600000);
  const calendarDate = date => date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  document.querySelector('#googleCalendar').href = 'https://calendar.google.com/calendar/render?' + new URLSearchParams({
    action: 'TEMPLATE', text: CONFIG.calendarTitle, dates: calendarDate(start) + '/' + calendarDate(end),
    details: CONFIG.muhurthaDetails, location: CONFIG.calendarPlace
  });
  document.querySelector('[download]').addEventListener('click', () => {
    document.querySelector('#calendarStatus').textContent = I18N[language].icsHint;
  });

  // Native dialogs retain keyboard focus and support Escape without a custom focus trap.
  function openDialog(dialog) {
    dialog.showModal();
    document.body.classList.add('modal-open');
  }
  document.querySelectorAll('dialog').forEach(dialog => {
    dialog.addEventListener('close', () => {
      if (!document.querySelector('dialog[open]')) document.body.classList.remove('modal-open');
    });
  });
  document.querySelectorAll('[data-close]').forEach(button => {
    button.addEventListener('click', () => document.getElementById(button.dataset.close).close());
  });
  const chaptersButton = document.querySelector('#chaptersButton');
  const chapters = document.querySelector('#chaptersMenu');
  chaptersButton.addEventListener('click', () => {
    openDialog(chapters);
    chaptersButton.setAttribute('aria-expanded', 'true');
  });
  chapters.addEventListener('close', () => chaptersButton.setAttribute('aria-expanded', 'false'));
  chapters.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => chapters.close());
  });

  const lightbox = document.querySelector('#lightbox');
  const lightboxImage = document.querySelector('#lightboxImage');
  const photos = [...document.querySelectorAll('[data-photo]')];
  let currentPhoto = 0;
  function updateLightbox() {
    const image = photos[currentPhoto].querySelector('img');
    if (lightbox.open) lightboxImage.src = image.src;
    lightboxImage.alt = I18N[language][image.dataset.i18nAlt];
    document.querySelector('#photoCount').textContent = (currentPhoto + 1) + ' / ' + photos.length;
  }
  function movePhoto(step) {
    currentPhoto = (currentPhoto + step + photos.length) % photos.length;
    updateLightbox();
  }
  photos.forEach((link, index) => {
    link.addEventListener('click', event => {
      event.preventDefault();
      currentPhoto = index;
      openDialog(lightbox);
      updateLightbox();
    });
  });
  document.querySelector('#previousPhoto').addEventListener('click', () => movePhoto(-1));
  document.querySelector('#nextPhoto').addEventListener('click', () => movePhoto(1));
  lightbox.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); movePhoto(-1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); movePhoto(1); }
  });
  let swipeStart = null;
  lightbox.addEventListener('touchstart', event => {
    swipeStart = event.touches.length === 1 ? { x: event.touches[0].clientX, y: event.touches[0].clientY } : null;
  }, { passive: true });
  lightbox.addEventListener('touchend', event => {
    if (!swipeStart) return;
    const distanceX = event.changedTouches[0].clientX - swipeStart.x;
    const distanceY = event.changedTouches[0].clientY - swipeStart.y;
    if (Math.abs(distanceX) > 50 && Math.abs(distanceX) > Math.abs(distanceY)) movePhoto(distanceX < 0 ? 1 : -1);
    swipeStart = null;
  }, { passive: true });

  applyLanguage();
  setInterval(updateCountdown, 1000);

  const opening = document.querySelector('#opening');
  let openingTimer;
  let leaving = false;
  function rememberVisit() {
    try { localStorage.setItem('krishna-bhavani-editorial-visited', 'yes'); } catch {}
  }
  function finishOpening() {
    clearTimeout(openingTimer);
    opening.close();
    rememberVisit();
    document.body.classList.add('arrived');
    document.querySelector('.masthead .monogram').focus({ preventScroll: true });
    setTimeout(() => document.body.classList.remove('arrived'), 1800);
  }
  function enter(skip = false) {
    if (leaving) return;
    leaving = true;
    if (!skip) Music.play();
    if (skip || reducedMotion.matches) { finishOpening(); return; }
    opening.classList.add('leaving');
    openingTimer = setTimeout(finishOpening, 1950);
  }
  document.querySelector('#enter').addEventListener('click', () => enter());
  document.querySelector('#skipOpening').addEventListener('click', () => {
    clearTimeout(openingTimer);
    finishOpening();
  });
  opening.addEventListener('cancel', () => {
    clearTimeout(openingTimer);
    rememberVisit();
  });
  let visited = false;
  try { visited = localStorage.getItem('krishna-bhavani-editorial-visited') === 'yes'; } catch {}
  if (!visited && !location.hash && !reducedMotion.matches) openDialog(opening);

  // Images, ink, typography and the itinerary each have a different reveal.
  if ('IntersectionObserver' in window) {
    document.body.classList.add('motion');
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: .12 });
    document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
  }

  const depthImages = [...document.querySelectorAll('.image-depth')];
  const progress = document.querySelector('.reading-progress span');
  const eventLine = document.querySelector('.event-line');
  const itinerary = document.querySelector('.itinerary');
  const brideArt = document.querySelector('.bride-composition');
  const dockLinks = [...document.querySelectorAll('.chapter-dock > a')];
  let frame = 0;
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  function updateScroll() {
    frame = 0;
    const pageProgress = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight);
    progress.style.transform = 'scaleX(' + clamp(pageProgress, 0, 1) + ')';
    const itineraryBounds = itinerary.getBoundingClientRect();
    const eventProgress = clamp((innerHeight * .75 - itineraryBounds.top) / itineraryBounds.height, 0, 1);
    eventLine.style.setProperty('--event-position', (eventProgress * 95) + '%');
    dockLinks.forEach(link => {
      const bounds = document.querySelector(link.hash).getBoundingClientRect();
      const active = bounds.top < innerHeight * .5 && bounds.bottom > innerHeight * .5;
      link.setAttribute('aria-current', String(active));
    });
    if (reducedMotion.matches) {
      depthImages.forEach(container => { container.querySelector('img').style.transform = ''; });
      brideArt.style.transform = '';
      return;
    }
    depthImages.forEach(container => {
      const bounds = container.getBoundingClientRect();
      if (bounds.bottom < 0 || bounds.top > innerHeight) return;
      const fraction = clamp((innerHeight - bounds.top) / (innerHeight + bounds.height), 0, 1);
      container.querySelector('img').style.transform = 'translateY(' + (-fraction * 8) + '%) scale(1.025)';
    });
    const brideBounds = brideArt.getBoundingClientRect();
    const artProgress = clamp((innerHeight - brideBounds.top) / (innerHeight + brideBounds.height), 0, 1);
    brideArt.style.transform = 'perspective(1600px) rotateY(' + ((artProgress - .5) * -7) + 'deg)';
  }
  function requestScroll() { if (!frame) frame = requestAnimationFrame(updateScroll); }
  window.addEventListener('scroll', requestScroll, { passive: true });
  window.addEventListener('resize', requestScroll);
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches && opening.open) finishOpening();
    updateScroll();
  });
  updateScroll();
})();
