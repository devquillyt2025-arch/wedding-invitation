'use strict';
/* Invitation copy + settings. Edit text here; Kannada is the default language. */

/* ══════════════════════════════════════════════════════════════
   CONFIG
   ══════════════════════════════════════════════════════════════ */
const CONFIG = {
  weddingStart: '2027-02-08T12:53:00+05:30', /* Muhurtham in IST */
  googleCalendarHours: 1,                   /* Suggested time block for the Google Calendar editor */
  whatsapp: '',                              /* optional: country code + number, digits only (e.g. '9198XXXXXXXX') */
  calendarTitle: 'Krishna & Bhavani — Muhurtham',
  calendarPlace: 'New Jayatirtha Kalyana Mantapa, Udanoor Road, Kalaburagi',
  muhurthaDetails: 'Muhurtham (Abhijit Lagna) begins at 12:53 PM IST.',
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
    heroPre: 'With the blessings of Sri Bhagyavanti Devi',
    heroPost: 'The Kulkarni family warmly invites you and your family to celebrate with us',
    heroMonth: 'February',
    heroVenue: 'New Jayatirtha Kalyana Mantapa, Kalaburagi',
    cdDays: 'Days', cdHours: 'Hours', cdMins: 'Mins', cdSecs: 'Secs',
    cdDone: 'Thank you for celebrating with us',
    scrollCue: 'Scroll',

    verseText: 'A whole human lifetime is one auspicious moment.\nMarriage is a path to walk together, not a house to arrive at.\nWhat keeps husband and wife living as one is love alone —\nlove is the bond.',
    verseBy: '— Rashtrakavi Kuvempu',

    coupleEyebrow: 'Two souls, one journey',
    couplePoem: 'Please join us in wishing the beginning of our new life together.\nYour presence and blessings will make our special day even more memorable.',
    groomRole: 'The Groom',
    brideRole: 'The Bride',
    groomParents: 'Second son of Smt. Sarojini and Sri Sudhindra K. Kulkarni',
    brideParents: 'Daughter of Smt. Renuka and Sri Rajakumar Dattatreya Deshpande of Aland',

    eventsEyebrow: 'Join us for',
    muDate: 'Monday, 8 February 2027', muTime: 'From 12:53 PM IST', muLagna: 'Abhijit Lagna',

    venueEyebrow: 'Where hearts unite',
    venueAddr: 'Udanoor Road, Kalaburagi',
    mapsBtn: 'Open in Google Maps',
    calBtn: 'Add to Calendar',

    cardCoverAlt: 'Open the cover of the printed wedding invitation',
    cardDetailsAlt: 'Open the full wedding invitation with the couple and family details',

    rsvpEyebrow: 'Warmly awaiting your presence',
    rsvpText: 'Your presence and blessings will make our special day even more memorable. We warmly invite you and your family to share in this celebration of love.',
    rsvpBtn: 'RSVP on WhatsApp',
    rsvpMsg: "Namaste! I'd be delighted to attend Krishna & Bhavani's wedding on 8 February 2027.\nName: \nNumber of guests: ",

    familiesEyebrow: 'With love from both families',
    groomSide: "Groom's family",
    brideSide: "Bride's family",
    wishersTitle: 'Wishing for your joyful arrival',

    footerNote: 'Your arrival is the only gift we wish for. Your presence is our joy.',
    footerAddr: 'No. 42, 1st A Cross, Muneshwara Layout, Ayyappa Nagar, K.R. Puram, Bengaluru 560036',
    calEyebrow: 'Mark your calendar',
    calAria: 'Calendar for February 2027 with 8 February marked',
    calDow: 'S,M,T,W,T,F,S',
    daysToGo: '{n} days to go', daysToGoOne: '1 day to go',
    saveBtn: 'Save the Date',
    gcal: 'Google Calendar',
    remindNote: 'Adds the Muhurtham with reminders',
    icsHint: 'Open the downloaded file to add the Muhurtham to your calendar',

    musicPrompt: 'Tap to play music',
    musicPlay: 'Play music', musicPause: 'Pause music'
  },
  kn: {
    skipLink: 'ಆಹ್ವಾನಕ್ಕೆ ನೇರವಾಗಿ ಹೋಗಿ',
    envInvited: 'ನಿಮಗೆ ಆದರದ ಆಹ್ವಾನ',
    envTap: 'ತೆರೆಯಲು ಮುದ್ರೆಯನ್ನು ಸ್ಪರ್ಶಿಸಿ',
    heroPre: 'ಶ್ರೀ ಭಾಗ್ಯವಂತಿ ದೇವಿಯ ಕೃಪಾಶೀರ್ವಾದಗಳೊಂದಿಗೆ',
    heroPost: 'ಕುಲಕರ್ಣಿ ಪರಿವಾರದಿಂದ ನಿಮಗೂ ಮತ್ತು ನಿಮ್ಮ ಕುಟುಂಬದವರಿಗೂ ಪ್ರೀತಿಯ ಆಮಂತ್ರಣ',
    heroMonth: 'ಫೆಬ್ರವರಿ',
    heroVenue: 'ನ್ಯೂಜಯತೀರ್ಥ ಕಲ್ಯಾಣ ಮಂಟಪ, ಕಲಬುರಗಿ',
    cdDays: 'ದಿನ', cdHours: 'ಗಂಟೆ', cdMins: 'ನಿಮಿಷ', cdSecs: 'ಸೆಕೆಂಡು',
    cdDone: 'ನಮ್ಮೊಂದಿಗೆ ಸಂಭ್ರಮಿಸಿದ್ದಕ್ಕೆ ಧನ್ಯವಾದಗಳು',
    scrollCue: 'ಮುಂದೆ',

    verseText: 'ಮನುಷ್ಯನ ಜೀವಿತ ಕಾಲವೇ ಒಂದು ಸುಮುಹೂರ್ತ\nವಿವಾಹವು ನಡೆಯುವ ಹಾದಿಯೇ ಹೊರತು ಸೇರುವ ಮನೆಯಲ್ಲ\nಗಂಡ ಹೆಂಡಿರನ್ನು ಒಟ್ಟಿಗೆ ಬದುಕುವಂತೆ ಮಾಡುವ ಸಾಧನ ಪ್ರೀತಿಯೊಂದೇ\n(ಪ್ರೀತಿಯೇ ಬಂಧನ)',
    verseBy: '— ರಾಷ್ಟ್ರಕವಿ ಕುವೆಂಪು',

    coupleEyebrow: 'ಎರಡು ಮನಸ್ಸು, ಒಂದೇ ಪಯಣ',
    couplePoem: 'ನಮ್ಮ ಹೊಸ ಜೀವನದ ಶುಭಾರಂಭಕ್ಕೆ ಹಾರೈಸಲು ದಯವಿಟ್ಟು ನಮ್ಮೊಂದಿಗೆ ಸೇರಿ.\nನಿಮ್ಮ ಉಪಸ್ಥಿತಿ ಮತ್ತು ಆಶೀರ್ವಾದಗಳು ನಮ್ಮ ಈ ವಿಶೇಷ ದಿನವನ್ನು ಇನ್ನಷ್ಟು ಸ್ಮರಣೀಯವಾಗಿಸುತ್ತವೆ.',
    groomRole: 'ವರ',
    brideRole: 'ವಧು',
    groomParents: 'ಶ್ರೀಮತಿ ಸರೋಜಿನಿ ಮತ್ತು ಶ್ರೀ ಸುಧೀಂದ್ರ ಕೆ. ಕುಲಕರ್ಣಿ ಇವರ ದ್ವಿತೀಯ ಪುತ್ರ',
    brideParents: 'ಆಳಂದದ ಶ್ರೀಮತಿ ರೇಣುಕಾ ಮತ್ತು ಶ್ರೀ ರಾಜಕುಮಾರ ದತ್ತಾತ್ರೇಯ ದೇಶಪಾಂಡೆ ಇವರ ಸುಪುತ್ರಿ',

    eventsEyebrow: 'ನಮ್ಮೊಂದಿಗೆ ಸಂಭ್ರಮಿಸಿ',
    muDate: 'ಸೋಮವಾರ, 8 ಫೆಬ್ರವರಿ 2027', muTime: 'ಮಧ್ಯಾಹ್ನ 12:53 ರಿಂದ', muLagna: 'ಅಭಿಜಿತ್ ಲಗ್ನ',

    venueEyebrow: 'ಮನಸುಗಳು ಒಂದಾಗುವ ತಾಣ',
    venueAddr: 'ಉದನೂರ ರಸ್ತೆ, ಕಲಬುರಗಿ',
    mapsBtn: 'ಗೂಗಲ್ ಮ್ಯಾಪ್ಸ್‌ನಲ್ಲಿ ತೆರೆಯಿರಿ',
    calBtn: 'ಕ್ಯಾಲೆಂಡರ್‌ಗೆ ಸೇರಿಸಿ',

    cardCoverAlt: 'ಮುದ್ರಿತ ಮದುವೆಯ ಆಮಂತ್ರಣದ ಮುಖಪುಟವನ್ನು ತೆರೆಯಿರಿ',
    cardDetailsAlt: 'ವಧು-ವರ ಮತ್ತು ಕುಟುಂಬದ ವಿವರಗಳಿರುವ ಪೂರ್ಣ ಆಮಂತ್ರಣವನ್ನು ತೆರೆಯಿರಿ',

    rsvpEyebrow: 'ನಿಮ್ಮ ಆಗಮನಕ್ಕಾಗಿ ಕಾಯುತ್ತಿದ್ದೇವೆ',
    rsvpText: 'ನಿಮ್ಮ ಉಪಸ್ಥಿತಿ ಮತ್ತು ಆಶೀರ್ವಾದಗಳು ನಮ್ಮ ಈ ಶುಭ ದಿನವನ್ನು ಇನ್ನಷ್ಟು ಸ್ಮರಣೀಯವಾಗಿಸುತ್ತವೆ. ಈ ಪ್ರೀತಿಯ ಸಂಭ್ರಮದಲ್ಲಿ ಭಾಗಿಯಾಗಲು ನಿಮಗೂ ಮತ್ತು ನಿಮ್ಮ ಕುಟುಂಬದವರಿಗೂ ಹೃತ್ಪೂರ್ವಕ ಆಹ್ವಾನ.',
    rsvpBtn: 'ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ಉತ್ತರಿಸಿ',
    rsvpMsg: 'ನಮಸ್ಕಾರ! 8 ಫೆಬ್ರವರಿ 2027 ರಂದು ನಡೆಯುವ ಕೃಷ್ಣ ಮತ್ತು ಭವಾನಿ ಅವರ ವಿವಾಹಕ್ಕೆ ಬರಲು ಸಂತೋಷಪಡುತ್ತೇನೆ.\nಹೆಸರು: \nಅತಿಥಿಗಳ ಸಂಖ್ಯೆ: ',

    familiesEyebrow: 'ಎರಡೂ ಕುಟುಂಬಗಳ ಪರವಾಗಿ',
    groomSide: 'ವರನ ಕಡೆಯಿಂದ',
    brideSide: 'ವಧುವಿನ ಕಡೆಯಿಂದ',
    wishersTitle: 'ತಮ್ಮ ಸುಖಾಗಮನವನ್ನು ಬಯಸುವವರು',

    footerNote: 'ತಮ್ಮ ಆಗಮನವನ್ನೇ ಉಡುಗೊರೆಯೆಂದು ಭಾವಿಸುತ್ತೇವೆ. ನಿಮ್ಮ ಉಪಸ್ಥಿತಿಯೇ ನಮ್ಮ ಸಂತೋಷ.',
    footerAddr: 'ನಂ. 42, 1ನೇ ಎ ಅಡ್ಡರಸ್ತೆ, ಮುನೇಶ್ವರ ಬಡಾವಣೆ, ಅಯ್ಯಪ್ಪನಗರ, ಕೆ.ಆರ್. ಪುರಂ, ಬೆಂಗಳೂರು 560036',
    calEyebrow: 'ನಿಮ್ಮ ಕ್ಯಾಲೆಂಡರ್‌ನಲ್ಲಿ ಗುರುತಿಸಿ',
    calAria: 'ಫೆಬ್ರವರಿ 2027ರ ಕ್ಯಾಲೆಂಡರ್, ಫೆಬ್ರವರಿ 8 ಅನ್ನು ಗುರುತಿಸಲಾಗಿದೆ',
    calDow: 'ಭಾ,ಸೋ,ಮಂ,ಬು,ಗು,ಶು,ಶ',
    daysToGo: 'ಇನ್ನು {n} ದಿನ ಬಾಕಿ', daysToGoOne: 'ಇನ್ನು 1 ದಿನ ಬಾಕಿ',
    saveBtn: 'ದಿನಾಂಕ ಕಾಯ್ದಿರಿಸಿ',
    gcal: 'ಗೂಗಲ್ ಕ್ಯಾಲೆಂಡರ್',
    remindNote: 'ಮುಹೂರ್ತವನ್ನು ಜ್ಞಾಪನೆಯೊಂದಿಗೆ ಸೇರಿಸುತ್ತದೆ',
    icsHint: 'ಡೌನ್‌ಲೋಡ್ ಆದ ಫೈಲ್ ತೆರೆದು ಮುಹೂರ್ತವನ್ನು ಕ್ಯಾಲೆಂಡರ್‌ಗೆ ಸೇರಿಸಿ',

    musicPrompt: 'ಸಂಗೀತ ಕೇಳಲು ಸ್ಪರ್ಶಿಸಿ',
    musicPlay: 'ಸಂಗೀತ ಆರಂಭಿಸಿ', musicPause: 'ಸಂಗೀತ ನಿಲ್ಲಿಸಿ'
  }
};
