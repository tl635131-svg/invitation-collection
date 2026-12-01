(() => {
  'use strict';

  const SPREADS = ['cover', 'ceremony', 'schedule', 'feast', 'directions', 'rsvp'];
  const MUHURTHAM_UTC_MS = Date.parse('2027-08-21T01:45:00Z'); // 09:45 AM SGT (UTC+8)

  const I18N = {
    en: {
      docTitle: 'The Orchid House — Meera Sivarajah & Arjun Kanagaratnam (Demo)',
      skipToContent: 'Skip to programme',
      studioMark: 'The Orchid House',
      brandTitle: 'The Orchid House',
      demoPill: 'DEMO',
      soundPreviewLabel: 'Ceremony chime',
      soundPreviewAria: 'Play two-note ceremony chime preview',
      langGroupAria: 'Language selection',
      chaptersAria: 'Programme chapters',
      spreadNavAria: 'Spread navigation',
      ceremonyTabsAria: 'Ceremony notes',
      menuTabsAria: 'Highlight menu courses',

      studioEyebrow: 'Demo Edition · Orchid Field Guide Programme',
      studioHeading: 'The Orchid House',
      coupleNamesInline: 'Meera Sivarajah & Arjun Kanagaratnam',
      studioMeta: 'Saturday, 21 August 2027 · Flower Field Hall, Gardens by the Bay, Singapore',
      studioNote: 'Prepared in English and Tamil as a local demonstration programme. No real venue booking, ticketing, or RSVP transmission is active.',
      openBtn: 'Open invitation',
      skipMotionBtn: 'Skip motion',
      openingVideoMsg: 'Unwrapping silk parcel…',
      openingFadeMsg: 'Unfolding cotton-paper programme…',

      replayBtn: 'Replay',
      indexHeading: 'Field Guide Folios',
      colophonDate: '21 Aug 2027 · SGT',
      colophonDemo: 'Demo Programme Only',

      chCover: 'Cover',
      chCeremony: 'Ceremony',
      chSchedule: 'Schedule',
      chFeast: 'At the Table',
      chDirections: 'Getting There',
      chRsvp: 'RSVP',

      navBack: 'Back',
      navNext: 'Next',
      navRsvp: 'RSVP',

      folio1: 'Folio I · Cover',
      plate1Caption: 'Plate I · Conservatory Portrait · Demo Sample',
      conceptTag: 'The Orchid House · Programme',
      demoNoticeShort: 'Demo Wedding Programme · Not a Confirmed Booking',
      coverNamesPrimary: 'Meera Sivarajah & Arjun Kanagaratnam',
      coverNamesCompanion: 'மீரா சிவராஜா & அர்ஜுன் கனகரட்ணம்',
      coverInvite: 'Together with our families, we invite you to our wedding.',
      labelDate: 'Date',
      valueDate: 'Saturday, 21 August 2027',
      labelVenue: 'Venue',
      valueVenue: 'Flower Field Hall, inside Flower Dome, Gardens by the Bay, 18 Marina Gardens Drive, Singapore 018953',
      labelFormat: 'Gathering',
      valueFormat: 'Ceremony (9:45 AM SGT muhurtham) & banana-leaf lunch (11:30 AM SGT) in the same hall',
      coverViewDay: 'View the day',
      coverRsvp: 'RSVP',

      folio2: 'Folio II · Ceremony',
      plate2Caption: 'Plate II · The Manavarai Canopy (மணவறை)',
      muhurthamKicker: 'Muhurtham · முகூர்த்தம்',
      muhurthamTime: '9:45 AM SGT (UTC+8)',
      muhurthamSl: '= 7:15 AM in Sri Lanka (UTC+5:30)',
      muhurthamClarity: 'This is the muhurtham (முகூர்த்தம்), not doors open. Please be seated by 9:15 AM SGT.',
      ceremonySubfolio: 'Family Tradition Notes',
      ceremonyHeading: 'Our family’s ceremony',
      ceremonyEtiquette: 'Please silence phones before entering the hall and follow the family cue during blessings.',
      tabRituals: 'Rituals',
      tabCues: 'Music & Cues',
      tabZones: 'Time Zones',
      ritualsIntro: 'Four moments observed by our two families in Flower Field Hall:',
      ritual1Title: 'Welcome to the Manavarai',
      ritual1Desc: 'Welcome to the manavarai canopy accompanied by nadaswaram and thavil.',
      ritual2Title: 'Tying of the Thaali',
      ritual2Desc: 'Tying of the thaali wedding pendant at the appointed muhurtham (9:45 AM SGT).',
      ritual3Title: 'Exchanging Jasmine Garlands',
      ritual3Desc: 'The couple exchange fresh jasmine garlands following the auspicious tie.',
      ritual4Title: 'Blessing with Rice & Petals',
      ritual4Desc: 'Guests are welcome to bless the couple with saffron rice and flower petals when invited by family.',
      cuesIntro: 'Practical cues for guests inside Flower Field Hall:',
      cue1: 'Nadaswaram & thavil prelude begins as guests settle from 8:45 AM; please take your seat by 9:15 AM SGT.',
      cue2: 'During தாலி கட்டுதல் (tying of the thaali), keep aisles clear so elders and photographers have an unobstructed view.',
      cue3: 'Wait for the family cue before stepping forward for அட்சதை (rice and petals blessing).',
      cue4: 'Both ceremony and lunch happen in the same hall—no room change required.',
      zonesIntro: 'Singapore & Sri Lanka time reference for our wider family:',
      zoneSgLabel: 'Singapore (SGT · UTC+8)',
      zoneSgVal: 'Doors 8:45 AM · Seated 9:15 AM · Muhurtham 9:45 AM',
      zoneLkLabel: 'Sri Lanka (UTC+5:30)',
      zoneLkVal: 'Doors 6:15 AM · Seated 6:45 AM · Muhurtham 7:15 AM',
      zonesDemoNote: 'This is a local demonstration programme for an in-person gathering; no live video stream is offered or claimed.',

      folio3: 'Folio III · Schedule',
      scheduleHeading: 'Order of the day',
      scheduleLead: 'Saturday, 21 August 2027 · All times Singapore Time (SGT, UTC+8).',
      scheduleSameHall: 'Both the morning ceremony and the vegetarian banana-leaf wedding lunch take place in Flower Field Hall inside Flower Dome.',
      icsKicker: 'Calendar Specimen (.ics · DEMO)',
      icsDesc: 'Save a local demo calendar reminder for 09:15–13:30 SGT (01:15Z–05:30Z), including the Flower Dome address, 09:45 AM muhurtham, and lunch details.',
      icsBtn: 'Download Calendar (.ics · DEMO)',
      icsSavedMsg: 'Demo calendar file prepared: orchid-house-wedding-demo.ics',
      scheduleSubfolio: 'Timetable (SGT)',
      sched1: 'Doors open · Nadaswaram welcome',
      sched2: 'Guests seated in Flower Field Hall',
      sched3: 'Muhurtham · Tying of the thaali (தாலி கட்டுதல்)',
      schedAfterTime: 'Afterward',
      sched4: 'Jasmine garlands & family blessings (மாலை மாற்றுதல், அட்சதை)',
      sched5: 'Couple & family portraits',
      sched6: 'Vegetarian banana-leaf wedding lunch',
      sched7: 'Farewell',

      folio4: 'Folio IV · At the Table',
      plate3Caption: 'Plate III · Banana-Leaf Wedding Lunch (11:30 AM SGT)',
      allergenKicker: 'Dietary & Allergen Note (Sample)',
      allergenNote: 'In this sample menu, payasam contains dairy. No guarantees are made regarding other allergens; please indicate any dietary needs in your RSVP.',
      feastSubfolio: '11:30 AM SGT · Vegetarian',
      feastHeading: 'At the table',
      feastLead: 'A vegetarian banana-leaf wedding lunch served in Flower Field Hall at 11:30 AM SGT.',
      menuTabAll: 'Full Menu',
      menuTabSavory: 'Savory',
      menuTabSweets: 'Sweets & Fruit',
      menuNoteAll: 'All six dishes of the sample banana-leaf service are shown below.',
      menuNoteSavory: 'Highlighting the savory courses: rice and sambar, Jaffna pumpkin curry, beetroot poriyal, green beans with coconut, and crisp appalam.',
      menuNoteSweet: 'Highlighting sweets & fruit: payasam (contains dairy in this sample) and ripe banana served to close the meal.',
      tagSavory: 'Savory',
      tagSweet: 'Sweet',
      tagFruit: 'Fruit',
      dish1: 'Steamed rice & sambar',
      dish1Note: 'Warm white rice served with lentil & drumstick sambar',
      dish2: 'Jaffna-style pumpkin curry',
      dish2Note: 'Slow-simmered pumpkin tempered with curry leaves and mustard seed',
      dish3: 'Beetroot poriyal & green beans with coconut',
      dish3Note: 'Finely cut beetroot and crisp green beans tossed with freshly grated coconut',
      dish4: 'Appalam',
      dish4Note: 'Crisp lentil wafers served alongside rice and curries',
      dish5: 'Payasam',
      dish5Note: 'Warm cardamom milk pudding with cashews and raisins (contains dairy in this sample)',
      dish6: 'Banana',
      dish6Note: 'Traditional ripe banana served at the close of the leaf',

      folio5: 'Folio V · Getting There',
      directionsHeading: 'Getting there & dress',
      venueKicker: 'Venue Address (Demo)',
      venueHall: 'Flower Field Hall, inside Flower Dome',
      venueAddr: 'Gardens by the Bay, 18 Marina Gardens Drive, Singapore 018953',
      mapLinkLabel: 'Search venue on Google Maps',
      routeLinkLabel: 'Official Gardens by the Bay guide',
      rideshareLabel: 'Rideshare / Drop-off',
      rideshareDesc: 'Enter Gardens by the Bay and follow signs to Flower Dome.',
      transitLabel: 'MRT Transit',
      transitDesc: 'Bayfront MRT Exit B; follow Gardens by the Bay pedestrian signs toward Flower Dome.',
      dressSubfolio: 'Dress & Demo Notes',
      dressHeading: 'What to wear',
      dressStyle: 'Festive Formal',
      dressCopy: 'Silk saree or veshti warmly welcome; formal alternatives welcome.',
      dressClimate: 'Flower Dome is cool and climate-controlled inside—bringing a light shawl or jacket is helpful.',
      demoCaveatKicker: 'Demo Arrangement Notice',
      demoCaveatCopy: 'Confirm conservatory opening and arrival arrangements with the hosts for real use. This demo programme makes no claim of confirmed venue bookings, ticket inclusion, reserved seating, or accessibility arrival arrangements.',

      folio6: 'Folio VI · RSVP',
      rsvpHeading: 'Kindly reply',
      rsvpDeadline: 'Please respond by 24 July 2027',
      rsvpDemoKicker: 'Local Demo Only',
      rsvpDemoNote: 'Submitting this form updates only the state on this page. Nothing is sent, emailed, or stored externally.',
      rsvpSummaryCoupleLabel: 'Couple',
      rsvpSummaryCoupleVal: 'Meera Sivarajah & Arjun Kanagaratnam',
      rsvpSummaryDateLabel: 'Date & Seating',
      rsvpSummaryDateVal: 'Saturday, 21 August 2027 · Seated by 9:15 AM SGT',
      rsvpSummaryVenueLabel: 'Location',
      rsvpSummaryVenueVal: 'Flower Field Hall, Flower Dome, Gardens by the Bay',
      rsvpSubfolio: 'Guest Response Card',
      formNameLabel: 'Your name',
      formNamePlaceholder: 'e.g. Kavitha Raman',
      formResponseLegend: 'Attendance',
      formAccept: 'Joyfully accept',
      formDecline: 'Regretfully decline',
      formGuestsLabel: 'Number of guests (1–4)',
      formDietaryLabel: 'Optional dietary or allergy note',
      formDietaryPlaceholder: 'e.g. No dairy (for payasam), nut allergy',
      formSubmitBtn: 'Record demo reply',
      formEditBtn: 'Update demo reply',
      errEmptyName: 'Please enter your name before recording your demo reply.',
      rsvpResultKicker: 'Demo Reply Recorded Locally'
    },

    ta: {
      docTitle: 'தி ஆர்க்கிட் ஹவுஸ் — மீரா சிவராஜா & அர்ஜுன் கனகரட்ணம் (மாதிரி)',
      skipToContent: 'நிகழ்ச்சி நிரலுக்குச் செல்லவும்',
      studioMark: 'தி ஆர்க்கிட் ஹவுஸ்',
      brandTitle: 'தி ஆர்க்கிட் ஹவுஸ்',
      demoPill: 'மாதிரி',
      soundPreviewLabel: 'மங்கல ஒலி',
      soundPreviewAria: 'இரண்டு சுர மங்கல ஒலி முன்னோட்டத்தை இயக்கவும்',
      langGroupAria: 'மொழித் தேர்வு',
      chaptersAria: 'நிகழ்ச்சிப் பக்கங்கள்',
      spreadNavAria: 'பக்க வழிசெலுத்தல்',
      ceremonyTabsAria: 'சடங்கு குறிப்புகள்',
      menuTabsAria: 'விருந்து வகைகளைச் சிறப்பித்துக் காட்டு',

      studioEyebrow: 'மாதிரிப் பதிப்பு · ஆர்க்கிட் களக் கையேடு',
      studioHeading: 'தி ஆர்க்கிட் ஹவுஸ்',
      coupleNamesInline: 'மீரா சிவராஜா & அர்ஜுன் கனகரட்ணம்',
      studioMeta: 'சனிக்கிழமை, 21 ஆகஸ்ட் 2027 · ஃபிளவர் ஃபீல்ட் ஹால், கார்டன்ஸ் பை தி பே, சிங்கப்பூர்',
      studioNote: 'தமிழ் மற்றும் ஆங்கிலத்தில் உள்ளூர் மாதிரியாகத் தயாரிக்கப்பட்ட திருமணக் கையேடு. இது உண்மையான அரங்கு முன்பதிவோ நுழைவுச்சீட்டோ அல்ல.',
      openBtn: 'அழைப்பிதழைத் திறக்கவும்',
      skipMotionBtn: 'அசைவைத் தவிர்க்கவும்',
      openingVideoMsg: 'பட்டுப் பொதி திறக்கப்படுகிறது…',
      openingFadeMsg: 'பருத்தித் தாள் அழைப்பிதழ் விரிகிறது…',

      replayBtn: 'மீண்டும் திறக்க',
      indexHeading: 'பக்க அட்டவணை',
      colophonDate: '21 ஆக 2027 · SGT',
      colophonDemo: 'மாதிரிப் பதிப்பு மட்டும்',

      chCover: 'முகப்பு',
      chCeremony: 'சடங்கு',
      chSchedule: 'நிரல்',
      chFeast: 'விருந்து',
      chDirections: 'வருகை',
      chRsvp: 'பதில்',

      navBack: 'முந்தைய',
      navNext: 'அடுத்த',
      navRsvp: 'RSVP',

      folio1: 'ஏடு I · முகப்பு',
      plate1Caption: 'படம் I · மலர் அரங்கப் புகைப்படம் · மாதிரி',
      conceptTag: 'தி ஆர்க்கிட் ஹவுஸ் · நிகழ்வுக் கையேடு',
      demoNoticeShort: 'மாதிரித் திருமணக் கையேடு · உறுதிசெய்யப்பட்ட முன்பதிவு அல்ல',
      coverNamesPrimary: 'மீரா சிவராஜா & அர்ஜுன் கனகரட்ணம்',
      coverNamesCompanion: 'Meera Sivarajah & Arjun Kanagaratnam',
      coverInvite: 'எங்கள் இரு குடும்பத்தினரின் அன்புடன், எங்கள் திருமண விழாவிற்கு உங்களை அழைக்கிறோம்.',
      labelDate: 'நாள்',
      valueDate: 'சனிக்கிழமை, 21 ஆகஸ்ட் 2027',
      labelVenue: 'இடம்',
      valueVenue: 'ஃபிளவர் ஃபீல்ட் ஹால், ஃபிளவர் டோம், கார்டன்ஸ் பை தி பே, 18 மெரினா கார்டன்ஸ் டிரைவ், சிங்கப்பூர் 018953',
      labelFormat: 'நிகழ்வு',
      valueFormat: 'திருமணச் சடங்கு (காலை 9:45 SGT முகூர்த்தம்) & வாழை இலை விருந்து (காலை 11:30 SGT) — ஒரே அரங்கில்',
      coverViewDay: 'நிகழ்வைப் பார்க்க',
      coverRsvp: 'RSVP',

      folio2: 'ஏடு II · சடங்கு',
      plate2Caption: 'படம் II · மணவறைப் பந்தல்',
      muhurthamKicker: 'முகூர்த்தம் · Muhurtham',
      muhurthamTime: 'காலை 9:45 SGT (UTC+8)',
      muhurthamSl: '= இலங்கை நேரம் காலை 7:15 (UTC+5:30)',
      muhurthamClarity: 'இது முகூர்த்த நேரம்; கதவு திறக்கும் நேரம் அல்ல. தயவுசெய்து காலை 9:15 SGT-க்குள் இருக்கையில் அமரவும்.',
      ceremonySubfolio: 'குடும்பச் சடங்கு குறிப்புகள்',
      ceremonyHeading: 'எங்கள் குடும்பத் திருமண சடங்கு',
      ceremonyEtiquette: 'அரங்கிற்குள் நுழையும் முன் கைப்பேசிகளை அமைதி நிலைக்கு மாற்றி, ஆசீர்வாதத்தின்போது குடும்பத்தினரின் வழிகாட்டலைப் பின்பற்றவும்.',
      tabRituals: 'சடங்குகள்',
      tabCues: 'இசை & வழிகாட்டுதல்',
      tabZones: 'நேர விளக்கம்',
      ritualsIntro: 'ஃபிளவர் ஃபீல்ட் ஹாலில் எங்கள் இரு குடும்பங்களும் கடைப்பிடிக்கும் நான்கு முக்கிய நிகழ்வுகள்:',
      ritual1Title: 'மணவறை வரவேற்பு',
      ritual1Desc: 'நாதஸ்வரம் மற்றும் தவில் மங்கல இசையுடன் மணமக்களை மணவறைக்கு வரவேற்றல்.',
      ritual2Title: 'தாலி கட்டுதல்',
      ritual2Desc: 'குறிக்கப்பட்ட முகூர்த்த நேரத்தில் (காலை 9:45 SGT) மங்கல நாண் அணிவித்தல்.',
      ritual3Title: 'மாலை மாற்றுதல்',
      ritual3Desc: 'தாலி கட்டிய பின் மணமக்கள் மல்லிகை மாலைகளை மாற்றிக்கொள்ளுதல்.',
      ritual4Title: 'அட்சதை வாழ்த்து',
      ritual4Desc: 'குடும்பத்தினர் அழைக்கும்போது மஞ்சள் அரிசி மற்றும் மலர் இதழ்களால் மணமக்களை ஆசீர்வதித்தல்.',
      cuesIntro: 'அரங்கிற்குள் விருந்தினர்களுக்கான எளிய குறிப்புகள்:',
      cue1: 'காலை 8:45 முதல் நாதஸ்வரம் & தவில் இசை தொடங்கும்; காலை 9:15 SGT-க்குள் இருக்கையில் அமரவும்.',
      cue2: 'தாலி கட்டுதல் நிகழ்வின்போது பெரியவர்களும் புகைப்படக் கலைஞர்களும் தெளிவாகக் காண நடைபாதைகளைத் தடையின்றி வைக்கவும்.',
      cue3: 'அட்சதை தூவி வாழ்த்த குடும்பத்தினரின் அழைப்பிற்குப் பிறகு முன்வரவும்.',
      cue4: 'சடங்கும் மதிய விருந்தும் ஒரே அரங்கில் நடைபெறுவதால் இடம் மாறத் தேவையில்லை.',
      zonesIntro: 'சிங்கப்பூர் மற்றும் இலங்கை குடும்பத்தினருக்கான நேர ஒப்பீடு:',
      zoneSgLabel: 'சிங்கப்பூர் (SGT · UTC+8)',
      zoneSgVal: 'வாயில் 8:45 AM · இருக்கை 9:15 AM · முகூர்த்தம் 9:45 AM',
      zoneLkLabel: 'இலங்கை (UTC+5:30)',
      zoneLkVal: 'வாயில் 6:15 AM · இருக்கை 6:45 AM · முகூர்த்தம் 7:15 AM',
      zonesDemoNote: 'இது நேரடி நிகழ்விற்கான உள்ளூர் மாதிரி அழைப்பிதழ்; நேரலை ஒளிபரப்பு (livestream) இதில் அறிவிக்கப்படவில்லை.',

      folio3: 'ஏடு III · நிகழ்வு நிரல்',
      scheduleHeading: 'நிகழ்வு நிரல்',
      scheduleLead: 'சனிக்கிழமை, 21 ஆகஸ்ட் 2027 · அனைத்து நேரங்களும் சிங்கப்பூர் நேரம் (SGT, UTC+8).',
      scheduleSameHall: 'காலைத் திருமணச் சடங்கும் வாழை இலை சைவ விருந்தும் ஃபிளவர் டோமில் உள்ள ஃபிளவர் ஃபீல்ட் ஹாலிலேயே நடைபெறும்.',
      icsKicker: 'நாட்காட்டி நினைவூட்டல் (.ics · மாதிரி)',
      icsDesc: '09:15–13:30 SGT (01:15Z–05:30Z) நேரத்திற்கான மாதிரி நாட்காட்டி கோப்பைப் பதிவிறக்கவும் (முகவரி, 09:45 முகூர்த்தம் மற்றும் விருந்து விவரங்களுடன்).',
      icsBtn: 'நாட்காட்டியில் சேர்க்க (.ics · மாதிரி)',
      icsSavedMsg: 'மாதிரி நாட்காட்டி கோப்பு உருவாக்கப்பட்டது: orchid-house-wedding-demo.ics',
      scheduleSubfolio: 'நேர அட்டவணை (SGT)',
      sched1: 'வாயில் திறப்பு · நாதஸ்வர வரவேற்பு',
      sched2: 'விருந்தினர்கள் இருக்கையில் அமர்தல்',
      sched3: 'முகூர்த்தம் · தாலி கட்டுதல்',
      schedAfterTime: 'தொடர்ந்து',
      sched4: 'மாலை மாற்றுதல் & அட்சதை குடும்ப வாழ்த்து',
      sched5: 'மணமக்கள் & குடும்பப் புகைப்படங்கள்',
      sched6: 'வாழை இலை சைவத் திருமண விருந்து',
      sched7: 'விடைபெறுதல்',

      folio4: 'ஏடு IV · விருந்து',
      plate3Caption: 'படம் III · வாழை இலைத் திருமண விருந்து (11:30 AM SGT)',
      allergenKicker: 'உணவு ஒவ்வாமை குறிப்பு (மாதிரி)',
      allergenNote: 'இந்த மாதிரிப் பட்டியலில் பாயாசத்தில் பால் (dairy) உள்ளது. பிற உணவுப் பொருட்களின் ஒவ்வாமைக்கு உத்தரவாதம் இல்லை; உங்கள் தேவைகளை RSVP-யில் குறிப்பிடவும்.',
      feastSubfolio: 'காலை 11:30 SGT · சைவம்',
      feastHeading: 'விருந்து உபசரிப்பு',
      feastLead: 'காலை 11:30 SGT மணிக்கு ஃபிளவர் ஃபீல்ட் ஹாலில் பரிமாறப்படும் வாழை இலை சைவ விருந்து.',
      menuTabAll: 'முழு விருந்து',
      menuTabSavory: 'கார உணவுகள்',
      menuTabSweets: 'இனிப்பு & பழம்',
      menuNoteAll: 'மாதிரி வாழை இலை விருந்தின் ஆறு உணவுகளும் கீழே காட்டப்பட்டுள்ளன.',
      menuNoteSavory: 'சிறப்பித்துக் காட்டப்படும் கார உணவுகள்: சாதம் & சாம்பார், யாழ்ப்பாணப் பூசணிக்காய் கறி, பீட்ரூட் பொரியல் & தேங்காய் பீன்ஸ், அப்பளம்.',
      menuNoteSweet: 'சிறப்பித்துக் காட்டப்படும் இனிப்பு & பழம்: பாயாசம் (பால் உள்ளது) மற்றும் வாழைப்பழம்.',
      tagSavory: 'காரம்',
      tagSweet: 'இனிப்பு',
      tagFruit: 'பழம்',
      dish1: 'சாதம் & சாம்பார்',
      dish1Note: 'சூடான வெள்ளை சாதத்துடன் பருப்பு மற்றும் முருங்கைக்காய் சாம்பார்',
      dish2: 'யாழ்ப்பாணப் பூசணிக்காய் கறி',
      dish2Note: 'கறிவேப்பிலை மற்றும் கடுகு தாளித்த மஞ்சள் பூசணிக்காய் கறி',
      dish3: 'பீட்ரூட் பொரியல் & தேங்காய் பீன்ஸ்',
      dish3Note: 'பொடியாக நறுக்கிய பீட்ரூட் மற்றும் துருவிய தேங்காய் சேர்த்த பீன்ஸ்',
      dish4: 'அப்பளம்',
      dish4Note: 'மொறுமொறுப்பான உளுந்து அப்பளம்',
      dish5: 'பாயாசம்',
      dish5Note: 'ஏலக்காய், முந்திரி, திராட்சை சேர்த்த பால் பாயாசம் (இந்த மாதிரியில் பால் உள்ளது)',
      dish6: 'வாழைப்பழம்',
      dish6Note: 'விருந்தின் நிறைவில் பரிமாறப்படும் கனிந்த வாழைப்பழம்',

      folio5: 'ஏடு V · வருகை & உடை',
      directionsHeading: 'வருகை வழிகாட்டுதல் & உடை',
      venueKicker: 'நிகழ்விடம் (மாதிரி)',
      venueHall: 'ஃபிளவர் ஃபீல்ட் ஹால், ஃபிளவர் டோம் உள்ளே',
      venueAddr: 'கார்டன்ஸ் பை தி பே, 18 மெரினா கார்டன்ஸ் டிரைவ், சிங்கப்பூர் 018953',
      mapLinkLabel: 'Google Maps-இல் இடத்தைத் தேடவும்',
      routeLinkLabel: 'அதிகாரப்பூர்வ Gardens by the Bay வழிகாட்டி',
      rideshareLabel: 'வாகனம் / டாக்ஸி',
      rideshareDesc: 'கார்டன்ஸ் பை தி பே உள்ளே நுழைந்து Flower Dome வழிகாட்டிப் பலகைகளைப் பின்பற்றவும்.',
      transitLabel: 'மெட்ரோ (MRT)',
      transitDesc: 'Bayfront MRT Exit B வழியாக வெளியேறி, Flower Dome நோக்கிய பாதசாரி வழிகாட்டிகளைப் பின்பற்றவும்.',
      dressSubfolio: 'உடை & மாதிரி குறிப்புகள்',
      dressHeading: 'உடை வழிகாட்டுதல்',
      dressStyle: 'விழாக்கோல உடை',
      dressCopy: 'பட்டுப் புடவை அல்லது வேட்டி அன்புடன் வரவேற்கப்படுகின்றன; முறையான விழா ஆடைகளும் ஏற்கத்தக்கவை.',
      dressClimate: 'ஃபிளவர் டோம் உள்ளே குளிரூட்டப்பட்டிருப்பதால், மெல்லிய சால்வை அல்லது மேலாடை கொண்டுவருவது வசதியாக இருக்கும்.',
      demoCaveatKicker: 'மாதிரி ஏற்பாட்டு அறிவிப்பு',
      demoCaveatCopy: 'உண்மையான பயன்பாட்டிற்கு முன் அரங்கு திறப்பு மற்றும் வருகை ஏற்பாடுகளை விழா ஏற்பாட்டாளர்களிடம் உறுதிசெய்யவும். இது ஒரு மாதிரி மட்டுமே; நுழைவுச்சீட்டு, இருக்கை ஒதுக்கீடு அல்லது சிறப்பு அணுகல் ஏற்பாடுகள் இதில் உறுதிசெய்யப்படவில்லை.',

      folio6: 'ஏடு VI · வருகை உறுதிப்படுத்தல்',
      rsvpHeading: 'அன்புடன் பதிலளிக்கவும்',
      rsvpDeadline: 'தயவுசெய்து 24 ஜூலை 2027-க்குள் பதிலளிக்கவும்',
      rsvpDemoKicker: 'உள்ளூர் மாதிரி மட்டும்',
      rsvpDemoNote: 'இந்தப் படிவம் இந்தப் பக்கத்தின் நிலையை மட்டுமே புதுப்பிக்கும். எதுவும் இணையத்தில் அனுப்பப்படவோ சேமிக்கப்படவோ மாட்டாது.',
      rsvpSummaryCoupleLabel: 'மணமக்கள்',
      rsvpSummaryCoupleVal: 'மீரா சிவராஜா & அர்ஜுன் கனகரட்ணம்',
      rsvpSummaryDateLabel: 'நாள் & நேரம்',
      rsvpSummaryDateVal: 'சனிக்கிழமை, 21 ஆகஸ்ட் 2027 · காலை 9:15 SGT-க்குள் இருக்கை',
      rsvpSummaryVenueLabel: 'இடம்',
      rsvpSummaryVenueVal: 'ஃபிளவர் ஃபீல்ட் ஹால், ஃபிளவர் டோம், கார்டன்ஸ் பை தி பே',
      rsvpSubfolio: 'விருந்தினர் பதில் அட்டை',
      formNameLabel: 'உங்கள் பெயர்',
      formNamePlaceholder: 'எ.கா. கவிதா ராமன்',
      formResponseLegend: 'வருகை நிலை',
      formAccept: 'மகிழ்ச்சியுடன் வருகிறேன்',
      formDecline: 'வருத்தத்துடன் வர இயலாது',
      formGuestsLabel: 'வருபவர்களின் எண்ணிக்கை (1–4)',
      formDietaryLabel: 'உணவு அல்லது ஒவ்வாமை குறிப்பு (விருப்பம்)',
      formDietaryPlaceholder: 'எ.கா. பாயாசத்தில் பால் வேண்டாம், பாதாம் ஒவ்வாமை',
      formSubmitBtn: 'மாதிரிப் பதிலைப் பதிவு செய்க',
      formEditBtn: 'மாதிரிப் பதிலை மாற்றவும்',
      errEmptyName: 'மாதிரிப் பதிலைப் பதிவு செய்யும் முன் உங்கள் பெயரை உள்ளிடவும்.',
      rsvpResultKicker: 'மாதிரிப் பதில் உள்ளூரில் பதிவு செய்யப்பட்டது'
    }
  };

  const state = {
    lang: 'en',
    opened: false,
    spread: 'cover',
    ceremonyTab: 'rituals',
    menuFilter: 'all',
    rsvpData: null,
    rsvpNameError: false,
    openingTimers: [],
    videoCleanup: null
  };

  // DOM references
  const openingStudio = document.getElementById('opening-studio');
  const programmeShell = document.getElementById('programme-shell');
  const folioWorkspace = document.querySelector('.folio-workspace');
  const openBtn = document.getElementById('open-invitation-btn');
  const skipMotionBtn = document.getElementById('skip-motion-btn');
  const replayBtn = document.getElementById('replay-btn');
  const soundPreviewBtn = document.getElementById('sound-preview-btn');
  const parcelImage = document.getElementById('parcel-image');
  const openingVideo = document.getElementById('opening-video');
  const openingStatus = document.getElementById('opening-status');

  const navBackBtn = document.getElementById('nav-back-btn');
  const navNextBtn = document.getElementById('nav-next-btn');
  const navRsvpBtn = document.getElementById('nav-rsvp-btn');
  const navFolioIndicator = document.getElementById('nav-folio-indicator');

  const muhurthamSpan = document.getElementById('muhurtham-span');
  const downloadIcsBtn = document.getElementById('download-ics-btn');
  const icsStatus = document.getElementById('ics-status');

  const menuList = document.getElementById('menu-list');
  const menuFilterNote = document.getElementById('menu-filter-note');

  const rsvpForm = document.getElementById('rsvp-form');
  const rsvpNameInput = document.getElementById('rsvp-name');
  const rsvpNameError = document.getElementById('rsvp-name-error');
  const rsvpAcceptRadio = document.getElementById('rsvp-accept');
  const rsvpDeclineRadio = document.getElementById('rsvp-decline');
  const rsvpAcceptFields = document.getElementById('rsvp-accept-fields');
  const rsvpGuestsSelect = document.getElementById('rsvp-guests');
  const rsvpDietaryInput = document.getElementById('rsvp-dietary');
  const rsvpResult = document.getElementById('rsvp-result');
  const rsvpResultTitle = document.getElementById('rsvp-result-title');
  const rsvpResultBody = document.getElementById('rsvp-result-body');
  const rsvpResultMeta = document.getElementById('rsvp-result-meta');
  const rsvpEditBtn = document.getElementById('rsvp-edit-btn');
  const petalFlourish = document.getElementById('petal-flourish');

  function prefersReducedMotion() {
    return typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function t(key) {
    return (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || '';
  }

  function clearOpeningTimers() {
    while (state.openingTimers.length > 0) {
      clearTimeout(state.openingTimers.pop());
    }
    if (typeof state.videoCleanup === 'function') {
      state.videoCleanup();
      state.videoCleanup = null;
    }
  }

  function resetOpeningVisuals() {
    clearOpeningTimers();
    openingStudio.classList.remove('is-unfolding');
    openingVideo.pause();
    openingVideo.removeAttribute('src');
    openingVideo.load();
    openingVideo.hidden = true;
    parcelImage.hidden = false;
    openingStatus.textContent = '';
    openBtn.disabled = false;
  }

  /* ========================================================================
     LANGUAGE SWITCHING (EN / TA)
     ======================================================================== */

  function updateMuhurthamSpan() {
    if (!muhurthamSpan) return;
    const diffMs = MUHURTHAM_UTC_MS - Date.now();
    if (diffMs > 0) {
      const totalHours = Math.max(1, Math.floor(diffMs / (1000 * 60 * 60)));
      const days = Math.floor(totalHours / 24);
      const hours = totalHours % 24;
      if (state.lang === 'ta') {
        muhurthamSpan.textContent = days > 0
          ? `முகூர்த்தத்திற்கு இன்னும் ${days} நாட்கள் ${hours} மணி நேரம்`
          : `முகூர்த்தத்திற்கு இன்னும் ${hours} மணி நேரம்`;
      } else {
        muhurthamSpan.textContent = days > 0
          ? `${days} days, ${hours} hours until the 9:45 AM SGT muhurtham`
          : `${hours} hours until the 9:45 AM SGT muhurtham`;
      }
    } else {
      muhurthamSpan.textContent = state.lang === 'ta'
        ? 'முகூர்த்த நேரம் நிறைவடைந்தது (21 ஆகஸ்ட் 2027 · காலை 9:45 SGT)'
        : 'Muhurtham time has passed (21 August 2027 · 9:45 AM SGT)';
    }
  }

  function updateMenuFilterNote() {
    if (!menuFilterNote) return;
    const keyMap = {
      all: 'menuNoteAll',
      savory: 'menuNoteSavory',
      sweet: 'menuNoteSweet'
    };
    menuFilterNote.textContent = t(keyMap[state.menuFilter] || 'menuNoteAll');
  }

  function renderRsvpResultText() {
    if (!state.rsvpData) return;
    const { name, choice, guests, dietary } = state.rsvpData;
    const isAccept = choice === 'accept';

    if (state.lang === 'ta') {
      rsvpResultTitle.textContent = isAccept
        ? `நன்றி, ${name}`
        : `தகவலுக்கு நன்றி, ${name}`;
      rsvpResultBody.textContent = isAccept
        ? `உங்கள் மாதிரி வருகை உறுதிப்படுத்தல் (${guests} விருந்தினர்${guests === '1' ? '' : 'கள்'}) உள்ளூரில் பதிவு செய்யப்பட்டது.`
        : 'உங்களால் கலந்துகொள்ள இயலாது என்ற மாதிரிப் பதில் உள்ளூரில் பதிவு செய்யப்பட்டது.';
      const dietaryPart = isAccept && dietary
        ? ` உணவுக் குறிப்பு: ${dietary}.`
        : '';
      rsvpResultMeta.textContent = `இந்தப் பதில் இந்தப் பக்கத்தில் மட்டுமே உள்ளது — எங்கும் அனுப்பப்படவில்லை.${dietaryPart}`;
    } else {
      rsvpResultTitle.textContent = isAccept
        ? `Thank you, ${name}`
        : `Reply noted, ${name}`;
      rsvpResultBody.textContent = isAccept
        ? `Your demo attendance for ${guests} ${guests === '1' ? 'guest' : 'guests'} has been recorded on this page.`
        : 'Your demo decline has been recorded on this page. Thank you for letting us know.';
      const dietaryPart = isAccept && dietary
        ? ` Dietary note: ${dietary}.`
        : '';
      rsvpResultMeta.textContent = `Demo state only — no information was sent or stored externally.${dietaryPart}`;
    }

    petalFlourish.hidden = !isAccept;
  }

  function setLanguage(lang) {
    state.lang = lang === 'ta' ? 'ta' : 'en';
    document.documentElement.lang = state.lang;
    document.title = t('docTitle');

    document.querySelectorAll('.lang-btn').forEach((btn) => {
      const active = btn.dataset.lang === state.lang;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key) el.textContent = t(key);
    });

    document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      const key = el.getAttribute('data-i18n-aria');
      if (key) el.setAttribute('aria-label', t(key));
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (key) el.setAttribute('placeholder', t(key));
    });

    updateMuhurthamSpan();
    updateMenuFilterNote();

    if (state.rsvpNameError) {
      rsvpNameError.textContent = t('errEmptyName');
    }
    if (state.rsvpData) {
      renderRsvpResultText();
    }
  }

  /* ========================================================================
     OPTIONAL 2-NOTE CEREMONY CHIME (OFF BY DEFAULT, USER GESTURE ONLY)
     ======================================================================== */

  function playCeremonyChime() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    try {
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      const notes = [
        { freq: 587.33, start: 0, dur: 0.9 },     // D5
        { freq: 880.0, start: 0.28, dur: 1.15 }   // A5
      ];

      notes.forEach(({ freq, start, dur }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + start);

        gain.gain.setValueAtTime(0.0001, now + start);
        gain.gain.linearRampToValueAtTime(0.09, now + start + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + start + dur);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + start);
        osc.stop(now + start + dur + 0.05);
      });

      soundPreviewBtn.setAttribute('aria-pressed', 'true');
      setTimeout(() => {
        soundPreviewBtn.setAttribute('aria-pressed', 'false');
        if (typeof ctx.close === 'function') {
          ctx.close().catch(() => {});
        }
      }, 1550);
    } catch {
      soundPreviewBtn.setAttribute('aria-pressed', 'false');
    }
  }

  /* ========================================================================
     OPENING GALLERY STUDIO & PROGRAMME ENTRY
     ======================================================================== */

  function enterProgramme({ spread = 'cover', updateHistory = true, focusHeading = true, immediate = false } = {}) {
    clearOpeningTimers();
    state.opened = true;
    openingStudio.hidden = true;
    openingStudio.classList.remove('is-unfolding');
    programmeShell.hidden = false;
    goToSpread(spread, { updateHistory, focusHeading, immediate });
  }

  function returnToOpening({ updateHistory = true } = {}) {
    state.opened = false;
    resetOpeningVisuals();
    programmeShell.hidden = true;
    openingStudio.hidden = false;
    if (updateHistory) {
      history.pushState({ view: 'opening' }, '', '#opening');
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
    openBtn.focus({ preventScroll: true });
  }

  function startOpeningSequence() {
    if (prefersReducedMotion()) {
      enterProgramme({ spread: 'cover', updateHistory: true, focusHeading: true, immediate: true });
      return;
    }

    openBtn.disabled = true;
    const configuredVideo = typeof window.ORCHID_VIDEO === 'string' && window.ORCHID_VIDEO.trim()
      ? window.ORCHID_VIDEO.trim()
      : null;

    if (configuredVideo) {
      openingStatus.textContent = t('openingVideoMsg');
      parcelImage.hidden = true;
      openingVideo.hidden = false;
      openingVideo.src = configuredVideo;

      let finished = false;
      const finishVideoToProgramme = () => {
        if (finished) return;
        finished = true;
        clearOpeningTimers();
        openingStudio.classList.add('is-unfolding');
        const tId = setTimeout(() => {
          enterProgramme({ spread: 'cover', updateHistory: true, focusHeading: true });
        }, 320);
        state.openingTimers.push(tId);
      };

      const onEnded = () => finishVideoToProgramme();
      const onError = () => finishVideoToProgramme();

      openingVideo.addEventListener('ended', onEnded, { once: true });
      openingVideo.addEventListener('error', onError, { once: true });
      state.videoCleanup = () => {
        openingVideo.removeEventListener('ended', onEnded);
        openingVideo.removeEventListener('error', onError);
      };

      const safetyTimer = setTimeout(finishVideoToProgramme, 8500);
      state.openingTimers.push(safetyTimer);

      const playPromise = openingVideo.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => finishVideoToProgramme());
      }
      return;
    }

    // No video staged: brief, authentic cotton-paper fade/reveal (no fake CSS flap)
    openingStatus.textContent = t('openingFadeMsg');
    openingStudio.classList.add('is-unfolding');
    const timer = setTimeout(() => {
      enterProgramme({ spread: 'cover', updateHistory: true, focusHeading: true });
    }, 340);
    state.openingTimers.push(timer);
  }

  /* ========================================================================
     SPREAD NAVIGATION & ACCESSIBLE FOCUS MANAGEMENT
     ======================================================================== */

  function goToSpread(name, { updateHistory = true, focusHeading = true, immediate = false } = {}) {
    const targetName = SPREADS.includes(name) ? name : 'cover';
    const index = SPREADS.indexOf(targetName);
    state.spread = targetName;

    document.querySelectorAll('.spread').forEach((section) => {
      const active = section.dataset.spread === targetName;
      section.hidden = !active;
      section.classList.toggle('is-active', active);
      section.classList.remove('is-entering');

      if (active && !immediate && !prefersReducedMotion()) {
        // Trigger a fresh brief concertina unfold for the entering spread
        void section.offsetWidth;
        section.classList.add('is-entering');
        setTimeout(() => section.classList.remove('is-entering'), 460);
      }
    });

    // Update desktop side index & mobile chapter buttons
    document.querySelectorAll('[data-chapter]').forEach((btn) => {
      const active = btn.dataset.chapter === targetName;
      btn.classList.toggle('is-active', active);
      if (active) {
        btn.setAttribute('aria-current', 'page');
      } else {
        btn.removeAttribute('aria-current');
      }
    });

    if (navRsvpBtn) {
      if (targetName === 'rsvp') {
        navRsvpBtn.setAttribute('aria-current', 'page');
      } else {
        navRsvpBtn.removeAttribute('aria-current');
      }
    }

    // Update persistent Back / Next controls
    navBackBtn.disabled = index === 0;
    navNextBtn.disabled = index === SPREADS.length - 1;
    navFolioIndicator.textContent = `0${index + 1} / 0${SPREADS.length}`;

    if (updateHistory) {
      const nextHash = `#${targetName}`;
      if (window.location.hash !== nextHash) {
        history.pushState({ view: 'programme', spread: targetName }, '', nextHash);
      }
    }

    if (folioWorkspace) {
      folioWorkspace.scrollTop = 0;
    }

    const activeSpread = document.querySelector(`.spread[data-spread="${targetName}"]`);
    if (activeSpread && focusHeading) {
      const heading = activeSpread.querySelector('h2[tabindex="-1"]');
      if (heading) {
        heading.focus({ preventScroll: true });
      }
    }
  }

  function stepSpread(delta) {
    const currentIdx = SPREADS.indexOf(state.spread);
    const nextIdx = currentIdx + delta;
    if (nextIdx >= 0 && nextIdx < SPREADS.length) {
      goToSpread(SPREADS[nextIdx], { updateHistory: true, focusHeading: true });
    }
  }

  /* ========================================================================
     TABS (CEREMONY NOTES & MENU HIGHLIGHT)
     ======================================================================== */

  function activateCeremonyTab(tabKey) {
    state.ceremonyTab = tabKey;
    document.querySelectorAll('[data-ceremony-tab]').forEach((tabBtn) => {
      const active = tabBtn.dataset.ceremonyTab === tabKey;
      tabBtn.classList.toggle('is-active', active);
      tabBtn.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    ['rituals', 'cues', 'zones'].forEach((key) => {
      const panel = document.getElementById(`ceremony-panel-${key}`);
      if (!panel) return;
      const active = key === tabKey;
      panel.hidden = !active;
      panel.classList.toggle('is-active', active);
      panel.classList.remove('is-animating');
      if (active && !prefersReducedMotion()) {
        void panel.offsetWidth;
        panel.classList.add('is-animating');
      }
    });
  }

  function activateMenuFilter(filterKey) {
    state.menuFilter = filterKey;
    document.querySelectorAll('[data-menu-filter]').forEach((tabBtn) => {
      const active = tabBtn.dataset.menuFilter === filterKey;
      tabBtn.classList.toggle('is-active', active);
      tabBtn.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    menuList.setAttribute('data-highlight', filterKey);
    menuList.classList.remove('is-animating');
    if (!prefersReducedMotion()) {
      void menuList.offsetWidth;
      menuList.classList.add('is-animating');
    }
    updateMenuFilterNote();
  }

  function wireTablistKeyboard(tablistSelector, onSelect) {
    const tablist = document.querySelector(tablistSelector);
    if (!tablist) return;
    tablist.addEventListener('keydown', (e) => {
      const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
      const idx = tabs.indexOf(document.activeElement);
      if (idx === -1) return;

      let nextIdx = idx;
      if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = tabs.length - 1;
      else return;

      e.preventDefault();
      tabs[nextIdx].focus();
      onSelect(tabs[nextIdx]);
    });
  }

  /* ========================================================================
     LOCAL .ICS CALENDAR FILE GENERATION
     ======================================================================== */

  function downloadDemoIcs() {
    const icsLines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//The Orchid House Demo//Wedding Programme//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      'UID:orchid-house-demo-20270821@local.demo',
      'DTSTAMP:20261118T000000Z',
      'DTSTART:20270821T011500Z',
      'DTEND:20270821T053000Z',
      'SUMMARY:DEMO — Meera Sivarajah & Arjun Kanagaratnam Wedding (The Orchid House)',
      'LOCATION:Flower Field Hall\\, inside Flower Dome\\, Gardens by the Bay\\, 18 Marina Gardens Drive\\, Singapore 018953',
      'DESCRIPTION:DEMO ONLY (not a confirmed booking). Seated by 09:15 AM SGT. Muhurtham & tying of the thaali at 09:45 AM SGT. Vegetarian banana-leaf lunch at 11:30 AM SGT in the same hall. Address: Flower Field Hall\\, inside Flower Dome\\, Gardens by the Bay\\, 18 Marina Gardens Drive\\, Singapore 018953.',
      'STATUS:TENTATIVE',
      'END:VEVENT',
      'END:VCALENDAR'
    ];

    const blob = new Blob([icsLines.join('\r\n') + '\r\n'], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'orchid-house-wedding-demo.ics';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    icsStatus.textContent = t('icsSavedMsg');
  }

  /* ========================================================================
     RSVP FORM (LOCAL DEMO STATE ONLY, SAFE textContent RENDERING)
     ======================================================================== */

  function syncAcceptFields() {
    const isAccept = rsvpAcceptRadio.checked;
    rsvpAcceptFields.hidden = !isAccept;
    rsvpGuestsSelect.disabled = !isAccept;
    rsvpDietaryInput.disabled = !isAccept;
  }

  function handleRsvpSubmit(e) {
    e.preventDefault();
    const rawName = rsvpNameInput.value.trim();

    if (!rawName) {
      state.rsvpNameError = true;
      rsvpNameError.textContent = t('errEmptyName');
      rsvpNameError.hidden = false;
      rsvpNameInput.setAttribute('aria-invalid', 'true');
      rsvpNameInput.focus();
      return;
    }

    state.rsvpNameError = false;
    rsvpNameError.hidden = true;
    rsvpNameError.textContent = '';
    rsvpNameInput.removeAttribute('aria-invalid');

    const choice = rsvpDeclineRadio.checked ? 'decline' : 'accept';
    const guests = choice === 'accept' ? rsvpGuestsSelect.value : '0';
    const dietary = choice === 'accept' ? rsvpDietaryInput.value.trim() : '';

    state.rsvpData = {
      name: rawName,
      choice,
      guests,
      dietary
    };

    renderRsvpResultText();
    rsvpForm.hidden = true;
    rsvpResult.hidden = false;
    rsvpResultTitle.focus();
  }

  function editRsvpReply() {
    rsvpResult.hidden = true;
    rsvpForm.hidden = false;
    rsvpNameInput.focus();
  }

  /* ========================================================================
     ROUTING & EVENT WIRING
     ======================================================================== */

  function applyRouteFromHash({ focusHeading = false } = {}) {
    const rawHash = window.location.hash.replace(/^#/, '');
    if (!rawHash || rawHash === 'opening') {
      if (state.opened) {
        returnToOpening({ updateHistory: false });
      }
      return;
    }
    if (SPREADS.includes(rawHash)) {
      enterProgramme({
        spread: rawHash,
        updateHistory: false,
        focusHeading,
        immediate: true
      });
    }
  }

  function init() {
    setLanguage('en');
    syncAcceptFields();

    // Language switchers
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => setLanguage(btn.dataset.lang));
    });

    // Opening studio actions
    openBtn.addEventListener('click', startOpeningSequence);
    skipMotionBtn.addEventListener('click', () => {
      enterProgramme({ spread: 'cover', updateHistory: true, focusHeading: true, immediate: true });
    });
    replayBtn.addEventListener('click', () => returnToOpening({ updateHistory: true }));
    soundPreviewBtn.addEventListener('click', playCeremonyChime);

    // Chapter & spread buttons
    document.querySelectorAll('[data-chapter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        goToSpread(btn.dataset.chapter, { updateHistory: true, focusHeading: true });
      });
    });

    document.querySelectorAll('[data-goto]').forEach((btn) => {
      btn.addEventListener('click', () => {
        goToSpread(btn.dataset.goto, { updateHistory: true, focusHeading: true });
      });
    });

    navBackBtn.addEventListener('click', () => stepSpread(-1));
    navNextBtn.addEventListener('click', () => stepSpread(1));

    // Ceremony tabs
    document.querySelectorAll('[data-ceremony-tab]').forEach((btn) => {
      btn.addEventListener('click', () => activateCeremonyTab(btn.dataset.ceremonyTab));
    });
    wireTablistKeyboard('#spread-ceremony [role="tablist"]', (btn) => {
      activateCeremonyTab(btn.dataset.ceremonyTab);
    });

    // Menu highlight tabs
    document.querySelectorAll('[data-menu-filter]').forEach((btn) => {
      btn.addEventListener('click', () => activateMenuFilter(btn.dataset.menuFilter));
    });
    wireTablistKeyboard('#spread-feast [role="tablist"]', (btn) => {
      activateMenuFilter(btn.dataset.menuFilter);
    });

    // ICS download
    downloadIcsBtn.addEventListener('click', downloadDemoIcs);

    // RSVP interactions
    rsvpAcceptRadio.addEventListener('change', syncAcceptFields);
    rsvpDeclineRadio.addEventListener('change', syncAcceptFields);
    rsvpNameInput.addEventListener('input', () => {
      if (state.rsvpNameError && rsvpNameInput.value.trim()) {
        state.rsvpNameError = false;
        rsvpNameError.hidden = true;
        rsvpNameError.textContent = '';
        rsvpNameInput.removeAttribute('aria-invalid');
      }
    });
    rsvpForm.addEventListener('submit', handleRsvpSubmit);
    rsvpEditBtn.addEventListener('click', editRsvpReply);

    // History / deep-link support
    window.addEventListener('hashchange', () => applyRouteFromHash({ focusHeading: true }));
    window.addEventListener('popstate', () => applyRouteFromHash({ focusHeading: false }));

    // Initial deep-link resolution (leaves `/` at Opening Studio)
    const initialHash = window.location.hash.replace(/^#/, '');
    if (SPREADS.includes(initialHash)) {
      applyRouteFromHash({ focusHeading: false });
    }
  }

  init();
})();
