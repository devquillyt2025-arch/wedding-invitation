'use strict';
/* Invitation copy + settings. Edit text here; Kannada is the default language. */

/* ══════════════════════════════════════════════════════════════
   CONFIG
   ══════════════════════════════════════════════════════════════ */
const CONFIG = {
  weddingStart: '2026-12-13T05:00:00+05:30', /* Muhurtham (Brahmi Lagna), IST — countdown target */
  weddingHours: 0.75,                        /* 5:00–5:45 AM → 45 min calendar event length */
  whatsapp: '',                              /* optional: country code + number, digits only (e.g. '9198XXXXXXXX') */
  calendarTitle: 'Karthik & Parvathi — Muhurtham',
  calendarPlace: 'Shubha Sapthagiri Kalyana Mantapa, Katamanallur Gate, National Highway, Hoskote - Bangalore Road, Bangalore - 560049',
  muhurthaDetails: 'Muhurtham (Brahmi Lagna), 5:00 AM – 5:45 AM',
  /* Save-the-Date calendar. The invitation says 6:30 p.m. Onwards, so 6:30–9:30 PM is assumed. */
  receptionStart: '2026-12-12T18:30:00+05:30',
  receptionHours: 3,
  receptionTitle: 'Karthik & Parvathi — Reception',
  receptionDetails: 'Reception, 6:30 PM Onwards',
  siteUrl: 'https://karthik-weds-parvathi.vercel.app/',
  /* Path/URL to the MP3; leave empty to use the built-in synthesised instrumental. */
  musicUrl: 'Mangalyam-Tantunanena.mp3'          /* must sit in the same folder as this HTML file */
};

/* ══════════════════════════════════════════════════════════════
   I18N STORE — every swappable string, English + Kannada.
   Static headings and name lists use paired .only-en / .only-kn markup instead.
   ══════════════════════════════════════════════════════════════ */
const I18N = {
  en: {
    skipLink: 'Skip to invitation',
    envInvited: 'You are cordially invited',
    envTap: 'Tap the seal to open',
    heroPre: 'With the blessings of Late Smt. Pillamma & Late Sri Muniyappa',
    heroPost: 'I warmly invite you to share in a celebration of love',
    heroDay: 'Dec',
    heroMonth: '2026',
    heroVenue: 'Shubha Sapthagiri Kalyana Mantapa, Bangalore',
    cdDays: 'Days', cdHours: 'Hours', cdMins: 'Mins', cdSecs: 'Secs',
    cdDone: 'Thank you for celebrating with us',
    scrollCue: 'Scroll',

    verseText: 'A whole human lifetime is one auspicious moment.\nMarriage is a path to walk together, not a house to arrive at.\nWhat keeps husband and wife living as one is love alone —\nlove is the bond.',
    verseBy: '— Rashtrakavi Kuvempu',

    coupleEyebrow: 'Two souls, one journey',
    couplePoem: 'Please join us in wishing the beginning of our new life together.\nYour presence and blessings will make our special day even more memorable.',
    groomRole: 'The Groom',
    brideRole: 'The Bride',
    groomAlt: 'Portrait placeholder for Karthik, the groom',
    brideAlt: 'Portrait placeholder for Parvathi, the bride',
    groomBio: 'B.E.',
    brideBio: 'B.Com',
    groomParents: 'Son of Smt. Kamala & Sri Muniraju, A.K.G. Colony, 1st Main Road, Channasandra, Kadugodi Post, Bangalore - 560 067',
    brideParents: 'Daughter of Smt. Varalakshmi R. & Sri Narasimha C., # 129/2, Cauvery Nagar, Hadasahalli Cross, Varthur Post, Bangalore - 560087',

    eventsEyebrow: 'Join us for',
    rcDate: 'Saturday, 12 December 2026', rcTime: '6:30 PM Onwards',
    muDate: 'Sunday, 13 December 2026', muTime: '5:00 AM – 5:45 AM', muLagna: 'Brahmi Lagna',
    evVenue: 'Shubha Sapthagiri Kalyana Mantapa, Bangalore',

    venueEyebrow: 'Where hearts unite',
    venueAddr: 'Katamanallur Gate, National Highway, Hoskote - Bangalore Road, Bangalore - 560049',
    venueNote: 'Reception & Muhurtham both at this venue',
    mapsBtn: 'Open in Google Maps',
    calBtn: 'Add to Calendar',

    galleryEyebrow: 'Our story in frames',
    galleryHint: 'Swipe or tap a photo',
    galPrev: 'Previous photo', galNext: 'Next photo', lbClose: 'Close',

    rsvpEyebrow: 'Warmly awaiting your presence',
    rsvpText: 'Your presence and blessings will make our special day even more memorable. We warmly invite you and your family to share in this celebration of love.',
    rsvpBtn: 'RSVP on WhatsApp',
    rsvpMsg: "Namaste! I'd be delighted to attend Karthik & Parvathi's wedding (Reception on 12 Dec, Muhurtham on 13 Dec 2026).\nName: \nNumber of guests: ",

    familiesEyebrow: 'With love from both families',
    groomSide: "Groom's family",
    brideSide: "Bride's family",
    wishersTitle: 'Wishing for your joyful arrival',

    footerNote: 'Your arrival is the only gift we wish for. Your presence is our joy.',
    footerAddr: 'A.K.G. Colony, 1st Main Road, Channasandra, Kadugodi Post, Bangalore - 560 067',
    calEyebrow: 'Mark your calendar',
    calAria: 'Calendar for December 2026 with 12 and 13 December marked',
    calNov: 'December',
    calDow: 'S,M,T,W,T,F,S',
    daysToGo: '{n} days to go', daysToGoOne: '1 day to go',
    saveBtn: 'Save the Date',
    gcal: 'Google Calendar',
    remindNote: 'Adds both events, with reminders',
    icsHint: 'Open the downloaded file to add both events to your calendar',

    musicPrompt: 'Tap to play music',
    musicPlay: 'Play music', musicPause: 'Pause music'
  },
  kn: {
    skipLink: 'ಆಹ್ವಾನಕ್ಕೆ ನೇರವಾಗಿ ಹೋಗಿ',
    envInvited: 'ನಿಮಗೆ ಆದರದ ಆಹ್ವಾನ',
    envTap: 'ತೆರೆಯಲು ಮುದ್ರೆಯನ್ನು ಸ್ಪರ್ಶಿಸಿ',
    heroPre: 'ದಿ॥ ಶ್ರೀಮತಿ ಪಿಳ್ಳಮ್ಮ ಮತ್ತು ದಿ॥ ಶ್ರೀ ಮುನಿಯಪ್ಪ ಇವರ ಕೃಪಾಶೀರ್ವಾದಗಳೊಂದಿಗೆ',
    heroPost: 'ನಿಮಗೂ ಮತ್ತು ನಿಮ್ಮ ಕುಟುಂಬದವರಿಗೂ ಪ್ರೀತಿಯ ಆಮಂತ್ರಣ',
    heroDay: 'ಡಿಸೆಂಬರ್',
    heroMonth: '2026',
    heroVenue: 'ಶುಭ ಸಪ್ತಗಿರಿ ಕಲ್ಯಾಣ ಮಂಟಪ, ಬೆಂಗಳೂರು',
    cdDays: 'ದಿನ', cdHours: 'ಗಂಟೆ', cdMins: 'ನಿಮಿಷ', cdSecs: 'ಸೆಕೆಂಡು',
    cdDone: 'ನಮ್ಮೊಂದಿಗೆ ಸಂಭ್ರಮಿಸಿದ್ದಕ್ಕೆ ಧನ್ಯವಾದಗಳು',
    scrollCue: 'ಮುಂದೆ',

    verseText: 'ಮನುಷ್ಯನ ಜೀವಿತ ಕಾಲವೇ ಒಂದು ಸುಮುಹೂರ್ತ\nವಿವಾಹವು ನಡೆಯುವ ಹಾದಿಯೇ ಹೊರತು ಸೇರುವ ಮನೆಯಲ್ಲ\nಗಂಡ ಹೆಂಡಿರನ್ನು ಒಟ್ಟಿಗೆ ಬದುಕುವಂತೆ ಮಾಡುವ ಸಾಧನ ಪ್ರೀತಿಯೊಂದೇ\n(ಪ್ರೀತಿಯೇ ಬಂಧನ)',
    verseBy: '— ರಾಷ್ಟ್ರಕವಿ ಕುವೆಂಪು',

    coupleEyebrow: 'ಎರಡು ಮನಸ್ಸು, ಒಂದೇ ಪಯಣ',
    couplePoem: 'ನಮ್ಮ ಹೊಸ ಜೀವನದ ಶುಭಾರಂಭಕ್ಕೆ ಹಾರೈಸಲು ದಯವಿಟ್ಟು ನಮ್ಮೊಂದಿಗೆ ಸೇರಿ.\nನಿಮ್ಮ ಉಪಸ್ಥಿತಿ ಮತ್ತು ಆಶೀರ್ವಾದಗಳು ನಮ್ಮ ಈ ವಿಶೇಷ ದಿನವನ್ನು ಇನ್ನಷ್ಟು ಸ್ಮರಣೀಯವಾಗಿಸುತ್ತವೆ.',
    groomRole: 'ವರ',
    brideRole: 'ವಧು',
    groomAlt: 'ವರ ಕಾರ್ತಿಕ್ ಅವರ ಭಾವಚಿತ್ರ',
    brideAlt: 'ವಧು ಪಾರ್ವತಿ ಅವರ ಭಾವಚಿತ್ರ',
    groomBio: 'ಬಿ.ಇ.',
    brideBio: 'ಬಿ.ಕಾಂ',
    groomParents: 'ಶ್ರೀಮತಿ ಕಮಲ ಮತ್ತು ಶ್ರೀ ಮುನಿರಾಜು, ಎ.ಕೆ.ಜಿ. ಕಾಲೋನಿ, 1ನೇ ಮುಖ್ಯ ರಸ್ತೆ, ಚನ್ನಸಂದ್ರ, ಕಾಡುಗೋಡಿ ಅಂಚೆ, ಬೆಂಗಳೂರು - 560 067 ಇವರ ಪುತ್ರ',
    brideParents: 'ಶ್ರೀಮತಿ ವರಲಕ್ಷ್ಮಿ ಆರ್. ಮತ್ತು ಶ್ರೀ ನರಸಿಂಹ ಸಿ., # 129/2, ಕಾವೇರಿ ನಗರ, ಹಡಸಹಳ್ಳಿ ಕ್ರಾಸ್, ವರ್ತೂರು ಅಂಚೆ, ಬೆಂಗಳೂರು - 560087 ಇವರ ಪುತ್ರಿ',

    eventsEyebrow: 'ನಮ್ಮೊಂದಿಗೆ ಸಂಭ್ರಮಿಸಿ',
    rcDate: 'ಶನಿವಾರ, 12 ಡಿಸೆಂಬರ್ 2026', rcTime: 'ಸಂಜೆ 6:30ರಿಂದ',
    muDate: 'ಭಾನುವಾರ, 13 ಡಿಸೆಂಬರ್ 2026', muTime: 'ಬೆಳಿಗ್ಗೆ 5:00 ರಿಂದ 5:45 ರವರೆಗೆ', muLagna: 'ಲಗ್ನ: ಬ್ರಾಹ್ಮೀ',
    evVenue: 'ಶುಭ ಸಪ್ತಗಿರಿ ಕಲ್ಯಾಣ ಮಂಟಪ, ಬೆಂಗಳೂರು',

    venueEyebrow: 'ಮನಸುಗಳು ಒಂದಾಗುವ ತಾಣ',
    venueAddr: 'ಕಟಮನಲ್ಲೂರು ಗೇಟ್, ರಾಷ್ಟ್ರೀಯ ಹೆದ್ದಾರಿ, ಹೊಸಕೋಟೆ - ಬೆಂಗಳೂರು ರಸ್ತೆ, ಬೆಂಗಳೂರು - 560049',
    venueNote: 'ಆರತಕ್ಷತೆ ಮತ್ತು ಮುಹೂರ್ತ ಎರಡೂ ಇಲ್ಲಿಯೇ',
    mapsBtn: 'ಗೂಗಲ್ ಮ್ಯಾಪ್ಸ್‌ನಲ್ಲಿ ತೆರೆಯಿರಿ',
    calBtn: 'ಕ್ಯಾಲೆಂಡರ್‌ಗೆ ಸೇರಿಸಿ',

    galleryEyebrow: 'ಚಿತ್ರಗಳಲ್ಲಿ ನಮ್ಮ ಕಥೆ',
    galleryHint: 'ಸರಿಸಿ ಅಥವಾ ಚಿತ್ರ ಸ್ಪರ್ಶಿಸಿ',
    galPrev: 'ಹಿಂದಿನ ಚಿತ್ರ', galNext: 'ಮುಂದಿನ ಚಿತ್ರ', lbClose: 'ಮುಚ್ಚಿ',

    rsvpEyebrow: 'ನಿಮ್ಮ ಆಗಮನಕ್ಕಾಗಿ ಕಾಯುತ್ತಿದ್ದೇವೆ',
    rsvpText: 'ನಿಮ್ಮ ಉಪಸ್ಥಿತಿ ಮತ್ತು ಆಶೀರ್ವಾದಗಳು ನಮ್ಮ ಈ ಶುಭ ದಿನವನ್ನು ಇನ್ನಷ್ಟು ಸ್ಮರಣೀಯವಾಗಿಸುತ್ತವೆ. ಈ ಪ್ರೀತಿಯ ಸಂಭ್ರಮದಲ್ಲಿ ಭಾಗಿಯಾಗಲು ನಿಮಗೂ ಮತ್ತು ನಿಮ್ಮ ಕುಟುಂಬದವರಿಗೂ ಹೃತ್ಪೂರ್ವಕ ಆಹ್ವಾನ.',
    rsvpBtn: 'ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ಉತ್ತರಿಸಿ',
    rsvpMsg: 'ನಮಸ್ಕಾರ! ಕಾರ್ತಿಕ್ ಮತ್ತು ಪಾರ್ವತಿ ಅವರ ವಿವಾಹಕ್ಕೆ (12 ಡಿಸೆಂಬರ್ ಆರತಕ್ಷತೆ, 13 ಡಿಸೆಂಬರ್ 2026 ಮುಹೂರ್ತ) ಬರಲು ಸಂತೋಷಪಡುತ್ತೇನೆ.\nಹೆಸರು: \nಅತಿಥಿಗಳ ಸಂಖ್ಯೆ: ',

    familiesEyebrow: 'ಎರಡೂ ಕುಟುಂಬಗಳ ಪರವಾಗಿ',
    groomSide: 'ವರನ ಕಡೆಯಿಂದ',
    brideSide: 'ವಧುವಿನ ಕಡೆಯಿಂದ',
    wishersTitle: 'ತಮ್ಮ ಸುಖಾಗಮನವನ್ನು ಬಯಸುವವರು',

    footerNote: 'ತಮ್ಮ ಆಗಮನವನ್ನೇ ಉಡುಗೊರೆಯೆಂದು ಭಾವಿಸುತ್ತೇವೆ. ನಿಮ್ಮ ಉಪಸ್ಥಿತಿಯೇ ನಮ್ಮ ಸಂತೋಷ.',
    footerAddr: 'ಎ.ಕೆ.ಜಿ. ಕಾಲೋನಿ, 1ನೇ ಮುಖ್ಯ ರಸ್ತೆ, ಚನ್ನಸಂದ್ರ, ಕಾಡುಗೋಡಿ ಅಂಚೆ, ಬೆಂಗಳೂರು - 560 067',
    calEyebrow: 'ನಿಮ್ಮ ಕ್ಯಾಲೆಂಡರ್‌ನಲ್ಲಿ ಗುರುತಿಸಿ',
    calAria: 'ಡಿಸೆಂಬರ್ 2026 ಕ್ಯಾಲೆಂಡರ್; 12 ಮತ್ತು 13 ಡಿಸೆಂಬರ್ ಗುರುತಿಸಲಾಗಿದೆ',
    calNov: 'ಡಿಸೆಂಬರ್',
    calDow: 'ಭಾ,ಸೋ,ಮಂ,ಬು,ಗು,ಶು,ಶ',
    daysToGo: 'ಇನ್ನು {n} ದಿನ ಬಾಕಿ', daysToGoOne: 'ಇನ್ನು 1 ದಿನ ಬಾಕಿ',
    saveBtn: 'ದಿನಾಂಕ ಕಾಯ್ದಿರಿಸಿ',
    gcal: 'ಗೂಗಲ್ ಕ್ಯಾಲೆಂಡರ್',
    remindNote: 'ಎರಡೂ ಕಾರ್ಯಕ್ರಮಗಳು, ಜ್ಞಾಪನೆಯೊಂದಿಗೆ',
    icsHint: 'ಡೌನ್‌ಲೋಡ್ ಆದ ಫೈಲ್ ತೆರೆದು ಎರಡೂ ಕಾರ್ಯಕ್ರಮಗಳನ್ನು ಕ್ಯಾಲೆಂಡರ್‌ಗೆ ಸೇರಿಸಿ',

    musicPrompt: 'ಸಂಗೀತ ಕೇಳಲು ಸ್ಪರ್ಶಿಸಿ',
    musicPlay: 'ಸಂಗೀತ ಆರಂಭಿಸಿ', musicPause: 'ಸಂಗೀತ ನಿಲ್ಲಿಸಿ'
  }
};
