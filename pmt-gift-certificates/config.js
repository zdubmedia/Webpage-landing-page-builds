/*
  PMT Gift Certificates landing page settings.
  This is the one file Zach edits. See README.md for plain-English steps.
*/
window.PMT_GIFT_CONFIG = {
  // Checkout links (the SwipeSimple page each "Buy Certificate" button opens on pacificmotorcycletraining.com).
  // [CONFIRM] Paste each link between the quotes. While a link is empty, its buttons call the office instead,
  // so the page never dead-ends. Add ?debug=1 to the page URL to see which links are still missing.
  links: {
    basic:              "", // "Basic" on PMT's gift page · Basic Course (MTC) · $425
    intermediate:       "", // "Intermediate" · Intermediate Course (IRC) · $425
    advanced:           "", // "Advanced courses" · Advanced Course (ARC), Level 1 · $450
    rider_essentials:   "", // "Basic & intermediate" · Rider Essentials · $765
    control_confidence: "", // "Intermediate & advanced" · Control and Confidence · $805
    throttle_up:        "", // "Triple pack (basic thru advanced level 1)" · Throttle Up · $1,170
    elite_rider:        ""  // "Elite rider (intermediate thru advanced level 2)" · Elite Rider · $1,190
  },

  // Off by default. If true, append the visitor's utm_* params to the checkout links.
  // Turn on only after confirming the SwipeSimple page still loads correctly with extra params.
  passUtmsToCheckout: false,

  tracking: {
    metaPixelId: "",   // [CONFIRM] PMT's Meta pixel / dataset ID. "" = off.
    ga4Id: ""          // [CONFIRM] PMT's GA4 measurement ID (G-XXXXXXX). "" = off.
  },

  phoneDisplay: "(925) 373-4802",
  phoneTel: "+19253734802",

  // The gold holiday bar at the top of the page. It hides on its own after this date (California time).
  // Set to "" to turn it off. The wording lives in index.html (search for "HOLIDAY BAR").
  holidayBarUntil: "2026-12-25",

  // A two-part bar at the bottom of phone screens ("Gift certificates from $425 · Choose one").
  // It shows only while no buy buttons are on screen.
  stickyMobileCta: true,

  privacyUrl: "https://www.pacificmotorcycletraining.com/legal/sms",

  // Turns off every animation (also off automatically for prefers-reduced-motion users).
  motion: true
};
