/*
  Speedy PawZ landing page: the ONE file to edit for facts and switches.

  Rules
  - null means "not confirmed yet". The page shows an honest fallback, never a guess.
  - Visit the page with ?review=1 to see a gold CONFIRM note on every open item.
  - Visit with ?review=0 to turn review mode off again.
  - No em dashes and no emojis in any text you type here.
  - The lick opener is switched on the <html> tag in index.html: data-intro="on" or "off".
*/
window.SPZ_CONFIG = {
  business: {
    name: "Speedy PawZ Mobile Dog Gym",
    phoneDisplay: "(530) 808-5782",
    phoneE164: "+15308085782",
    email: "info@speedypawz.com",
    serviceArea: "Woodland, Davis, West Sac, Winters, Sacramento & Yolo County",
    instagramHandle: "speedypawz_mobiledoggym" // used on the thank-you page only
  },

  // Shown as a hidden field on every request so you can A/B test later.
  pageVariant: "A",

  // "What are you interested in?" checkboxes on the booking form. [CONFIRM final list]
  // confirmed: false adds a review-mode note next to that option.
  services: [
    { label: "30-minute fitness session", confirmed: true },
    { label: "Weekly sessions", confirmed: true },
    { label: "Two dogs, same home", confirmed: true },
    // Black Friday packs (from Emelyn's Nov 2026 post). Each drops off the form after its "until" day.
    { label: "Black Friday pack: Kickstart (2 sessions)", confirmed: true, until: "2026-11-30" },
    { label: "Black Friday pack: Foundation (4 sessions)", confirmed: true, until: "2026-11-30" },
    { label: "Black Friday pack: Ultimate PawZ (8 sessions)", confirmed: true, until: "2026-11-30" },
    // Regular packs ($65 a session). They join the form the day after the sale ends.
    { label: "Kickstart pack (2 sessions)", confirmed: true, after: "2026-11-30" },
    { label: "Foundation pack (4 sessions)", confirmed: true, after: "2026-11-30" },
    { label: "Ultimate PawZ pack (8 sessions)", confirmed: true, after: "2026-11-30" },
    { label: "Meet-and-greet", confirmed: false },
    { label: "Not sure yet, help me choose", confirmed: true }
  ],

  // Time-window chips. Add real hours as hint when Emelyn confirms, e.g. hint: "8 to 11 am". [CONFIRM]
  timeWindows: [
    { label: "Morning", hint: null },
    { label: "Midday", hint: null },
    { label: "Afternoon", hint: null },
    { label: "Evening", hint: null }
  ],

  // Days Emelyn works, 0 = Sunday ... 6 = Saturday. null = any day can be requested. [CONFIRM]
  serviceDays: null,

  // How many days out people can request (min is always tomorrow).
  bookingWindowDays: 7,

  // Prices as display text, e.g. "$45". null hides the price and shows the fallback line. [CONFIRM]
  prices: {
    firstSession: null,
    weekly: null
  },

  // Black Friday special. Shows only while active is true AND endDate (YYYY-MM-DD, California time) has not passed.
  promo: {
    active: false,
    label: "Black Friday special",
    details: null, // e.g. "Special pricing is live. Request below to lock it in." [CONFIRM]
    endDate: null // e.g. "2026-11-30" [CONFIRM]
  },

  // true renames the call tab to "Free meet-and-greet". null or false keeps "Quick call with Emelyn". [CONFIRM]
  freeMeetAndGreet: null,

  // e.g. "within 30 minutes during business hours". Only set if Emelyn commits to it. [CONFIRM]
  responseTimePromise: null,

  // A full sentence, e.g. "We travel up to 25 miles from Woodland." [CONFIRM]
  travelRadius: null,

  // A full sentence: what happens if a dog is not ready on the mill that day. [CONFIRM]
  notReadyPolicy: null,

  // Answers for FAQ questions we cannot answer yet. null shows the friendly fallback. [CONFIRM each]
  faq: {
    cost: null,
    beHome: null,
    sizeAge: null,
    vaccines: "Yes. Every pup needs current vaccinations and a quick registration before their first session.",
    meetAndGreet: null
  },

  // Video slot (VSL under the hero). Use a new file name for every new cut, since /assets is cached for a year.
  vsl: {
    src: "assets/video/intro2-720.mp4",     // placeholder cut from Emelyn's reels (v2: end card says Book); assets/video/intro2.mp4 is the 1080 master
    captions: "assets/video/intro2.vtt",
    poster: "assets/video/intro2-poster.jpg"
  },

  // Credentials for the "Why you can trust me" list, once Emelyn confirms them. Example: ["Pet first aid and CPR certified", "Fully insured"]
  credentials: null,

  // Go High Level booking calendar. Copy the values out of GHL's embed code:
  //   <iframe src="SRC" ... id="ID"></iframe><script src="SCRIPT"></script>
  // Example: { src: "https://api.leadconnectorhq.com/widget/booking/XXXX", id: "XXXX_1700000000000", script: "https://link.msgsndr.com/js/form_embed.js", height: 900 }
  // When set, the calendar replaces the request form at the bottom of the booking section. null = the request form stands in.
  calendarEmbed: null,

  // Answers from Emelyn that unlock hidden lines. Each line stays off the live page until its key is true. [CONFIRM each]
  confirmed: {
    ownerCanWatch: null,      // "and you're welcome to watch" (Lap 2) and "with you watching" (Kickstart)
    cleaningRoutine: null,    // "Cleaned between every pup" in the trust list
    sizeAgeLimits: null,      // FAQ: "Is my dog too old, too small or not a runner?"
    homeAndIntake: null,      // FAQ: "Do I need to be home, and what do you need from me?"
    nervousDogPromise: null   // not built yet: "Not comfy yet after Kickstart? One more intro session is on us." Needs Zach's OK first
  },

  // Older dogs photo for the "Who it's for" card. null shows the illustrated card.
  olderDogPhoto: null,

  // Meta pixel ID. null = off. Add the cookie notice to the footer before turning this on (see START-HERE.md).
  metaPixelId: null,

  // false turns off every animation for everyone. Visitors with reduce-motion on never see motion either way.
  motion: true
};
