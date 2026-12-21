'use strict';
/* Every word and setting on the invitation lives here. Kannada is the default language.
   Names, dates and family details are taken from the printed card. */

const CONFIG = {
  weddingStart: '2027-02-08T12:53:00+05:30', /* Muhurtham, IST */
  googleCalendarHours: 1,                    /* length of the Google Calendar entry */
  whatsapp: '',                              /* optional RSVP number: country code + number, digits only */
  calendarTitle: 'Krishna & Bhavani — Muhurtham',
  calendarPlace: 'New Jayatirtha Kalyana Mantapa, Udanoor Road, Kalaburagi',
  muhurthaDetails: 'Muhurtham (Abhijit Lagna) begins at 12:53 PM IST.',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=New+Jayatirtha+Kalyana+Mantapa%2C+Udanoor+Road%2C+Kalaburagi',
  musicUrl: 'Mangalyam-Tantunanena.mp3'      /* leave empty to use the built-in synthesised instrumental */
};

const I18N = {
  kn: {
    title: 'ಕೃಷ್ಣ ಮತ್ತು ಭವಾನಿ — ಶುಭ ವಿವಾಹ',
    krishna: 'ಕೃಷ್ಣ', bhavani: 'ಭವಾನಿ',

    gateEyebrow: 'ನಿಮಗೆ ಆದರದ ಆಹ್ವಾನ',
    gateOpen: 'ಅಂತರಪಟ ಸರಿಸಿ',
    gateHint: 'ಎಲ್ಲಿಯಾದರೂ ಸ್ಪರ್ಶಿಸಿ · ಸಂಗೀತದೊಂದಿಗೆ',
    skip: 'ನೇರವಾಗಿ ಆಹ್ವಾನಕ್ಕೆ',

    heroEyebrow: 'ಕುಲಕರ್ಣಿ ಪರಿವಾರದ ಮದುವೆಯ ಮಮತೆಯ ಕರೆಯೋಲೆ',
    heroDate: 'ಸೋಮವಾರ · 8 ಫೆಬ್ರವರಿ 2027',
    heroPlace: 'ಕಲಬುರಗಿ',
    scrollHint: 'ಪಯಣ ಆರಂಭಿಸಲು ಮೇಲೆ ಸರಿಸಿ',

    invEyebrow: 'ಮಂಗಳಾಚರಣೆ',
    prasanna1: '॥ ಶ್ರೀ ಲಕ್ಷ್ಮೀ ವೆಂಕಟೇಶ್ವರ ಸ್ವಾಮಿ ಪ್ರಸನ್ನ ॥',
    prasanna2: '॥ ಶ್ರೀ ಭಾಗ್ಯವಂತಿ ದೇವಿ ಪ್ರಸನ್ನ ॥',
    shloka: 'ಕಲ್ಯಾಣಾದ್ಭುತಗಾತ್ರಾಯ ಕಾಮಿತಾರ್ಥ ಪ್ರದಾಯಿಣೇ ।\nಶ್ರೀ ಮದ್ವೆಂಕಟನಾಥಾಯ ಶ್ರೀನಿವಾಸಾಯ ಮಂಗಳಂ ॥',
    shlokaMeaning: '',

    coupleEyebrow: 'ವರ ಮತ್ತು ವಧು',
    coupleTitle: 'ಎರಡು ಮನೆತನಗಳ ಶುಭ ಸಂಗಮ',
    groomRole: 'ವರ',
    groomName: 'ಚಿ॥ ರಾ॥ ಕೃಷ್ಣ ಎಸ್. ಕುಲಕರ್ಣಿ',
    groomParents: 'ಶ್ರೀಮತಿ ಸರೋಜಿನಿ ಮತ್ತು ಶ್ರೀ ಸುಧೀಂದ್ರ ಕೆ. ಕುಲಕರ್ಣಿ ಇವರ ದ್ವಿತೀಯ ಪುತ್ರ',
    brideRole: 'ವಧು',
    brideName: 'ಚಿ॥ ಕುಂ॥ ಸೌ॥ ಕಾಂ॥ ಭವಾನಿ ಆರ್. ದೇಶಪಾಂಡೆ',
    brideParents: 'ಆಳಂದದ ಶ್ರೀಮತಿ ರೇಷ್ಮಾ ಮತ್ತು ಶ್ರೀ ರಾಜಕುಮಾರ ದತ್ತಾತ್ರೇಯ ದೇಶಪಾಂಡೆ ಇವರ ಸುಪುತ್ರಿ',

    unionEyebrow: 'ದೈವ ಸಂಕಲ್ಪ',
    unionTitle: 'ಎರಡು ಜೀವ, ಒಂದು ಪಯಣ',
    unionText: 'ಎರಡು ಹೃದಯಗಳು ಒಂದಾಗುವ ಶುಭ ಘಳಿಗೆ.',

    muEyebrow: 'ಶುಭ ಮುಹೂರ್ತ',
    muTitle: 'ಅಭಿಜಿತ್ ಲಗ್ನ',
    muTime: 'ಮಧ್ಯಾಹ್ನ 12:53',
    muDate: 'ಸೋಮವಾರ, 8 ಫೆಬ್ರವರಿ 2027',
    muPanchanga: 'ಶಾಲಿವಾಹನ ಶಕೆ 1948 · ಶ್ರೀ ಪರಾಭವನಾಮ ಸಂವತ್ಸರ · ಮಾಘ ಶುದ್ಧ ದ್ವಿತೀಯಾ',
    muSun: 'ಸೂರ್ಯ ನೆತ್ತಿಗೇರುವ ಮಂಗಳ ಘಳಿಗೆ',
    cdDays: 'ದಿನ', cdHours: 'ಗಂಟೆ', cdMins: 'ನಿಮಿಷ', cdSecs: 'ಸೆಕೆಂಡು',
    cdDone: 'ನಮ್ಮೊಂದಿಗೆ ಸಂಭ್ರಮಿಸಿದ್ದಕ್ಕೆ ಧನ್ಯವಾದಗಳು',
    saveBtn: 'ದಿನಾಂಕ ಕಾಯ್ದಿರಿಸಿ',
    gcalBtn: 'ಗೂಗಲ್ ಕ್ಯಾಲೆಂಡರ್',
    icsHint: 'ಡೌನ್‌ಲೋಡ್ ಆದ ಫೈಲ್ ತೆರೆದು ಕ್ಯಾಲೆಂಡರ್‌ಗೆ ಸೇರಿಸಿ',
    blessBtn: 'ಅಕ್ಷತೆ ಹಾಕಿ ಆಶೀರ್ವದಿಸಿ',
    blessDone: 'ನಿಮ್ಮ ಆಶೀರ್ವಾದ ತಲುಪಿತು 🙏',

    veEyebrow: 'ವಿವಾಹ ಸ್ಥಳ',
    veName: 'ನ್ಯೂಜಯತೀರ್ಥ\nಕಲ್ಯಾಣ ಮಂಟಪ',
    veAddr: 'ಉದನೂರ ರಸ್ತೆ, ಕಲಬುರಗಿ',
    veInvite: 'ಗುರು-ಹಿರಿಯರು ನಿಶ್ಚಯಿಸಿರುವುದರಿಂದ ತಾವುಗಳು ಸಹಕುಟುಂಬ ಸಮೇತರಾಗಿ ಆಗಮಿಸಿ ವಧು-ವರರನ್ನು ಆಶೀರ್ವದಿಸಿ ಶುಭ ಹಾರೈಸಬೇಕಾಗಿ ಕೋರುತ್ತೇವೆ.',
    mapsBtn: 'ಗೂಗಲ್ ಮ್ಯಾಪ್ಸ್‌ನಲ್ಲಿ ತೆರೆಯಿರಿ',
    dragHint: '⟷ ಮಂಟಪವನ್ನು ಎಳೆದು ತಿರುಗಿಸಿ',

    faEyebrow: 'ತಮ್ಮ ಆಗಮನಾಭಿಲಾಷಿಗಳು',
    faTitle: 'ಕುಲಕರ್ಣಿ ಪರಿವಾರ',
    host1: 'ಶ್ರೀಮತಿ ವಿಮಲಾ ಬಾಯಿ ಮತ್ತು ಶ್ರೀ ಪ್ರಭಾಕರ ಕೆ. ಕುಲಕರ್ಣಿ, ವಕೀಲರು',
    host2: 'ಶ್ರೀಮತಿ ಸರೋಜಿನಿ ಮತ್ತು ಶ್ರೀ ಸುಧೀಂದ್ರ ಕೆ. ಕುಲಕರ್ಣಿ',
    hostAddr: 'ನಂ. 42, 1ನೇ ‘ಎ’ ಅಡ್ಡರಸ್ತೆ, ಮುನೇಶ್ವರ ಬಡಾವಣೆ, ಅಯ್ಯಪ್ಪನಗರ, ಕೆ.ಆರ್. ಪುರಂ, ಬೆಂಗಳೂರು – 560036',

    fiEyebrow: 'ಮಂಗಳಾರತಿ',
    fiVerse: 'ಲಕ್ಷ್ಮೀ ನಾರಾಯಣರ ಚರಣಕ್ಕೆ ಶರಣೆಂಬೆ ।\nಪಕ್ಷಿವಾಹನ್ನಗೆರಗುವೆ ॥\nಪಕ್ಷಿವಾಹನ್ನಗೆರಗುವೆ ಅನುದಿನ\nರಕ್ಷಿಸಲಿ ನಮ್ಮ ವಧುವರರ',
    fiMeaning: '',
    fiTitle: 'ನಿಮ್ಮ ಉಪಸ್ಥಿತಿಯೇ\nನಮ್ಮ ಸಂತೋಷ',
    fiSign: 'ಪ್ರೀತಿಯಿಂದ, ಕುಲಕರ್ಣಿ ಪರಿವಾರ',
    shareBtn: 'ಆಮಂತ್ರಣ ಹಂಚಿಕೊಳ್ಳಿ',
    cardBtn: 'ಮುದ್ರಿತ ಆಮಂತ್ರಣ',
    rsvpBtn: 'ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ಉತ್ತರಿಸಿ',
    rsvpMsg: 'ನಮಸ್ಕಾರ! 8 ಫೆಬ್ರವರಿ 2027 ರಂದು ನಡೆಯುವ ಕೃಷ್ಣ ಮತ್ತು ಭವಾನಿ ಅವರ ವಿವಾಹಕ್ಕೆ ಬರಲು ಸಂತೋಷಪಡುತ್ತೇನೆ.\nಹೆಸರು: \nಅತಿಥಿಗಳ ಸಂಖ್ಯೆ: ',
    replayBtn: 'ಮತ್ತೆ ನೋಡಿ',
    shareTitle: 'ಕೃಷ್ಣ ಮತ್ತು ಭವಾನಿ — ಶುಭ ವಿವಾಹ',
    shareText: 'ಕೃಷ್ಣ ಮತ್ತು ಭವಾನಿ ಅವರ ಶುಭ ವಿವಾಹಕ್ಕೆ (8 ಫೆಬ್ರವರಿ 2027) ನಿಮಗೆ ಪ್ರೀತಿಯ ಆಹ್ವಾನ.',
    copied: 'ಆಮಂತ್ರಣದ ಲಿಂಕ್ ನಕಲಿಸಲಾಗಿದೆ',

    musicPlay: 'ಸಂಗೀತ ಆರಂಭಿಸಿ', musicPause: 'ಸಂಗೀತ ನಿಲ್ಲಿಸಿ',
    tourStart: 'ಚಿತ್ರದಂತೆ ನೋಡಿ', tourStop: 'ನಿಲ್ಲಿಸಿ',
    navCalendar: 'ಮುಹೂರ್ತ', navMap: 'ಮಂಟಪದ ನಕ್ಷೆ', navLang: 'ಭಾಷೆ', navDock: 'ಆಮಂತ್ರಣದ ನಿಯಂತ್ರಣಗಳು',
    close: 'ಮುಚ್ಚಿ', previous: 'ಹಿಂದಿನ ಪುಟ', next: 'ಮುಂದಿನ ಪುಟ',
    cardCoverAlt: 'ಮುದ್ರಿತ ಆಮಂತ್ರಣದ ಮುಖಪುಟ',
    cardDetailsAlt: 'ವಧು-ವರ ಮತ್ತು ಕುಟುಂಬದ ವಿವರಗಳಿರುವ ಮುದ್ರಿತ ಆಮಂತ್ರಣ'
  },

  en: {
    title: 'Krishna & Bhavani — The Wedding',
    krishna: 'Krishna', bhavani: 'Bhavani',

    gateEyebrow: 'You are lovingly invited',
    gateOpen: 'Lower the Antarpata',
    gateHint: 'Tap anywhere to open · with music',
    skip: 'Skip to the invitation',

    heroEyebrow: 'The Kulkarni family lovingly invites you to the wedding of',
    heroDate: 'Monday · 8 February 2027',
    heroPlace: 'Kalaburagi',
    scrollHint: 'Swipe up to begin the journey',

    invEyebrow: 'With divine blessings',
    prasanna1: '॥ Sri Lakshmi Venkateshwara Swami Prasanna ॥',
    prasanna2: '॥ Sri Bhagyavanti Devi Prasanna ॥',
    shloka: 'Kalyāṇādbhuta-gātrāya kāmitārtha-pradāyine\nŚrīmad-Veṅkaṭa-nāthāya Śrīnivāsāya maṅgalam',
    shlokaMeaning: 'Auspiciousness to Srinivasa, Lord of Venkata, of wondrous blessed form, who grants every heartfelt wish.',

    coupleEyebrow: 'The couple',
    coupleTitle: 'Two families, one celebration',
    groomRole: 'The Groom',
    groomName: 'Chi. Krishna S. Kulkarni',
    groomParents: 'Second son of Smt. Sarojini and Sri Sudhindra K. Kulkarni',
    brideRole: 'The Bride',
    brideName: 'Chi. Sou. Bhavani R. Deshpande',
    brideParents: 'Daughter of Smt. Reshma and Sri Rajakumar Dattatreya Deshpande of Aland',

    unionEyebrow: 'Written in the stars',
    unionTitle: 'Two lives, one journey',
    unionText: 'The blessed moment when two hearts become one.',

    muEyebrow: 'The auspicious moment',
    muTitle: 'Abhijit Lagna',
    muTime: '12:53 PM',
    muDate: 'Monday, 8 February 2027',
    muPanchanga: 'Shalivahana Shaka 1948 · Parabhava Samvatsara · Magha Shuddha Dwitiya',
    muSun: 'The blessed hour when the sun stands highest',
    cdDays: 'Days', cdHours: 'Hours', cdMins: 'Mins', cdSecs: 'Secs',
    cdDone: 'Thank you for celebrating with us',
    saveBtn: 'Save the Date',
    gcalBtn: 'Google Calendar',
    icsHint: 'Open the downloaded file to add it to your calendar',
    blessBtn: 'Shower akshata to bless them',
    blessDone: 'Your blessing has reached them 🙏',

    veEyebrow: 'The venue',
    veName: 'New Jayatirtha\nKalyana Mantapa',
    veAddr: 'Udanoor Road, Kalaburagi',
    veInvite: 'As blessed by our Gurus and elders, we request you to join us with your family, bless the bride and groom, and grace the celebration.',
    mapsBtn: 'Open in Google Maps',
    dragHint: '⟷ Drag to look around the mantapa',

    faEyebrow: 'Awaiting your arrival',
    faTitle: 'The Kulkarni family',
    host1: 'Smt. Vimala Bai and Sri Prabhakar K. Kulkarni, Advocate',
    host2: 'Smt. Sarojini and Sri Sudhindra K. Kulkarni',
    hostAddr: 'No. 42, 1st ‘A’ Cross, Muneshwara Layout, Ayyappa Nagar, K.R. Puram, Bengaluru – 560036',

    fiEyebrow: 'A blessing',
    fiVerse: 'Lakṣmī Nārāyaṇara caraṇakke śaraṇembe\nPakṣivāhannageraguve\nPakṣivāhannageraguve anudina\nrakṣisali namma vadhuvarara',
    fiMeaning: 'We bow at the feet of Lakshmi and Narayana, who rides the great bird. May they watch over our bride and groom every day.',
    fiTitle: 'Your presence is\nour greatest joy',
    fiSign: 'With love, the Kulkarni family',
    shareBtn: 'Share the invitation',
    cardBtn: 'Printed card',
    rsvpBtn: 'RSVP on WhatsApp',
    rsvpMsg: "Namaste! I'd be delighted to attend Krishna & Bhavani's wedding on 8 February 2027.\nName: \nNumber of guests: ",
    replayBtn: 'Watch again',
    shareTitle: 'Krishna & Bhavani — The Wedding',
    shareText: "You are warmly invited to Krishna & Bhavani's wedding on 8 February 2027.",
    copied: 'Invitation link copied',

    musicPlay: 'Play music', musicPause: 'Pause music',
    tourStart: 'Play as a film', tourStop: 'Stop',
    navCalendar: 'Muhurtham', navMap: 'Venue map', navLang: 'Language', navDock: 'Invitation controls',
    close: 'Close', previous: 'Previous page', next: 'Next page',
    cardCoverAlt: 'Cover of the printed wedding invitation',
    cardDetailsAlt: 'Printed invitation with the couple and family details'
  }
};
