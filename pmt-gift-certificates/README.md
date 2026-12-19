# PMT Gift Certificates landing page

One-page landing page for Meta ad traffic selling PMT gift certificates.
Two ads point here: one for gift buyers in general, one for parents of riders under 21.
Plain HTML, CSS and one small JavaScript file. No build step.

## Files

| File | What it is |
|---|---|
| `index.html` | The page. All copy lives here. |
| `config.js` | **The one file you edit**: checkout links, tracking IDs, phone, holiday bar date, on/off switches. |
| `styles.css` | Design and motion. |
| `main.js` | Checkout links, tracking, the "Who are you buying for?" picker, FAQ, motion. |
| `assets/` | Photos and logos (WebP for speed, JPG as fallback), plus `og-image.jpg` for link previews. |
| `netlify.toml` | Hosting rules: every other path redirects to `/`, caching. |

## The two versions (one page)

| Ad | Link to | What changes |
|---|---|---|
| Gift buyers | `/` | Hero: "THE GIFT THAT GETS THEM RIDING", button jumps to the certificates. |
| Parents of riders under 21 | `/?for=parent` | Hero: "THEY WANT TO RIDE. START THEM RIGHT.", button buys the Basic course gift certificate, and the parents section moves up to right after the ratings strip. On phones the sticky bar buys the Basic course. |

`?for=parents` and `?for=teen` work too. Everything else on the page is the same, so every course and package is on both versions.

## Common changes (all in `config.js`)

**Add the checkout links.** Each "Buy Certificate" button opens a SwipeSimple checkout page. Paste each link between the quotes:

```js
links: {
  basic:                 "https://swipesimple.com/links/...", // Basic Course (MTC) · $425
  intermediate:          "", // Intermediate Course (IRC) · $425
  ...
}
```

To get a link: on pacificmotorcycletraining.com's gift certificate page, long-press (phone) or right-click (computer) the "Buy Certificate" button for that course and copy the link. While a link is empty, its buttons call the office at (925) 373-4802 instead, so the page never dead-ends. Open the page with `?debug=1` to see a red note listing any links still missing.

**Turn on tracking.** Paste the IDs:

```js
tracking: {
  metaPixelId: "1234567890",
  ga4Id: "G-XXXXXXX"
},
```

Leave either one as `""` to keep it off. The page works with both off.

**Before turning tracking on, add a cookie notice.** Meta's terms require a page that uses its pixel to tell visitors. Add this as the last paragraph of the footer in `index.html`, after PMT has OK'd the wording:

> This page uses cookies and similar tools from Meta and Google to count visits and button taps and to show PMT ads to people who've visited. We don't collect your name, email or payment details on this page. Payment happens on our secure checkout page at swipesimple.com. You can block cookies in your browser settings and manage ad preferences in your Facebook or Instagram settings. Questions? (925) 373-4802 or info@pmtinc.co.

**The holiday bar** (gold bar at the very top: "Giving it for Christmas? Nothing to ship...") shows until the date in `holidayBarUntil`, California time, then hides on its own. Set it to `""` to hide it now, or to a new date for another holiday (change the wording in `index.html`, look for `HOLIDAY BAR`). Test it with `/?debug=1&today=2026-12-26`.

**Other switches**

| Setting | What it does |
|---|---|
| `passUtmsToCheckout` | `true` adds the visitor's `utm_*` values to the checkout links. Test a SwipeSimple link with them first. |
| `stickyMobileCta` | `true` shows a bar at the bottom of phone screens whenever no buy button is on screen. |
| `motion` | `false` turns off every animation. Visitors with "reduce motion" on their device never see motion. |
| `phoneDisplay`, `phoneTel`, `privacyUrl` | Phone number and privacy link. |

Prices, course names and policies are written in `index.html`, not in `config.js`. If a price changes, change it on the card, in the button's `data-price`, and anywhere the copy mentions it (search the file for the old number).

## Checking tracking

Open the page with `?debug=1` on the end (for example `/?utm_source=test&debug=1`) and open the browser console. Every event prints as `[PMT event]` with its parameters, even when the pixel IDs are empty.

| Action | Meta event | GA4 event |
|---|---|---|
| Page load | `PageView`, `ViewContent` | `page_view` (automatic) |
| Buy button with a checkout link | `InitiateCheckout` | `begin_checkout` |
| Buy button with no link yet (calls the office) | `Contact` | `phone_tap` (with `reason: no_checkout_link`) |
| Phone tap | `Contact` | `phone_tap` |
| Email tap | `Contact` | `email_tap` |
| "Who are you buying for?" choice | none | `gift_picker` |
| Jump buttons ("See the gift certificates" etc.) | none | `jump_click` |
| Certificate grid scrolled into view | none | `view_gift_certificates` |
| FAQ opened | none | `faq_open` |
| Scroll 50% / 90% | none | `scroll_depth` |

Buy clicks carry `product` (`basic`, `intermediate`, `advanced`, `basic_intermediate`, `intermediate_advanced`, `triple`, `mastery`), `content_name`, `value` (the certificate price), `currency` USD and `position` (`hero`, `card`, `parents`, `bottom`, `sticky`). Every event carries `variant` (`gift` or `parent`) plus the saved `utm_*` values and `fbclid`.

## Meta setup

- **Ad destination URLs:**
  - Gift ad: the page URL plus `?utm_source=meta&utm_medium=paid_social&utm_campaign={{campaign.name}}&utm_term={{adset.name}}&utm_content={{ad.name}}&utm_id={{campaign.id}}`
  - Parents ad: the same, starting with `?for=parent&utm_source=meta...`
- **Events Manager:** `InitiateCheckout` is the click to checkout. Make custom conversions by `variant` (gift / parent) to compare the two ads, and by `product` if you want to see which certificates people go for.
- **Purchases** happen on SwipeSimple, so this page can't see them. Match them from PMT's SwipeSimple sales each week.

## Photos

- Real PMT range photos only. Never stock or AI-generated.
- To swap a photo, replace the files with the same names in `assets/` (each photo has a `.jpg` plus `-480`, `-720` and larger `.webp` sizes).
- Don't recolor or filter the CMSP seal or the PMT logo.

## Deploy

Netlify, static site: no build command, publish directory is this folder. Suggested site name `pmt-gift-certificates`. If the site name or domain changes, update the two `og:` URLs near the top of `index.html`.

## Open items before launch

Items marked `VERIFY` in `index.html` comments are things the page states that PMT should confirm.

1. **The 7 SwipeSimple checkout links** (see above).
2. **Elite Rider vs. Ride to Mastery.** On PMT's site the card says "Elite Rider (Intermediate through Advanced, Level 2)", but its button opens "Ride to Mastery (From Basic through Advanced, Level 2)" at $1,575. This page follows the checkout. Which is right?
3. **Advanced Level 2 price**, to show a "Save $" badge on Ride to Mastery (it shows "4 courses" for now).
4. **How a recipient redeems the certificate.** The page says they call the office to book the course, date and location.
5. **Expiration.** The page says certificates don't expire. California law generally bars expiration dates on gift certificates; PMT should confirm.
6. **Locations:** the full list, and whether every certificate works at every location.
7. **Advanced course bike:** own bike only, or can they rent?
8. **Basic course gear list** (eye protection, gloves, long sleeves, long pants, over-the-ankle boots).
9. **Holiday timing:** office hours around Dec 24–25 and the last day to order for a certificate before Christmas. The page promises no Christmas delivery date, only "usually within 24 hours".
10. **Under 21 / under 18 wording.** The page says riders under 21 must complete a CMSP course to get a license, and that under-18 buyers should call first. Check against the current California DMV rules.
11. **Reviews.** The four quotes are from experienced riders. Reviews from new riders, or from someone who received a PMT gift, would fit this page better.
12. **1,250+ Google reviews / 4.9 stars:** confirm the numbers at launch.
13. Meta pixel ID and GA4 ID (or launch without them), plus the cookie notice above.
