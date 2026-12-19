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
| Gift buyers | `/` | Hero: "The gift that gets them riding", button jumps to the certificates. |
| Parents of riders under 21 | `/?for=parent` | Hero: "They want to ride. Start them right." For now its button calls the office to buy the Basic course at the under-21 price ($395), see open item 1. The parents section moves up to right after the ratings strip. On phones the sticky bar calls the office too. |

`?for=parents` and `?for=teen` work too. Everything else on the page is the same, so every course and package is on both versions.

## Common changes (all in `config.js`)

**Checkout links.** All 7 are in (from PMT's gift certificate page, Dec 19, 2026). Each "Buy Certificate" button opens its SwipeSimple checkout page:

| Card on this page | Name on PMT's gift page | Price | Link |
|---|---|---|---|
| Basic Course | Basic | $425 | `lnk_59acad0f` |
| Intermediate Course | Intermediate | $425 | `lnk_2ee6ed62` |
| Advanced Course (Level 1) | Advanced courses | $450 | `lnk_4b5ab4eb` |
| Rider Essentials | Basic & intermediate | $765 | `lnk_ae0fc74e` |
| Control and Confidence | Intermediate & advanced | $805 | `lnk_fc019123` |
| Throttle Up | Triple pack | $1,170 | `lnk_717c07df` |
| Ride to Mastery | Elite rider (its button opens Ride to Mastery) | $1,575 | `lnk_ba86023e` |

To change one, paste the new link between its quotes in `config.js`. To get a link from PMT's gift certificate page: long-press (phone) or right-click (computer) its "Buy Certificate" button and copy the link. If a link is ever emptied, its buttons call the office at (925) 373-4802 instead, so the page never dead-ends. Open the page with `?debug=1` to see a red note listing any missing links.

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

Buy clicks carry `product` (`basic`, `intermediate`, `advanced`, `rider_essentials`, `control_confidence`, `throttle_up`, `ride_to_mastery`), `content_name`, `value` (the certificate price), `currency` USD and `position` (`hero`, `card`, `parents`, `bottom`, `sticky`). Every event carries `variant` (`gift` or `parent`) plus the saved `utm_*` values and `fbclid`.

## Meta setup

- **Ad destination URLs:**
  - Gift ad: the page URL plus `?utm_source=meta&utm_medium=paid_social&utm_campaign={{campaign.name}}&utm_term={{adset.name}}&utm_content={{ad.name}}&utm_id={{campaign.id}}`
  - Parents ad: the same, starting with `?for=parent&utm_source=meta...`
- **Events Manager:** `InitiateCheckout` is the click to checkout. Make custom conversions by `variant` (gift / parent) to compare the two ads, and by `product` if you want to see which certificates people go for.
- **Purchases** happen on SwipeSimple, so this page can't see them. Match them from PMT's SwipeSimple sales each week.

## Look and feel (matches PMT's own site)

Styled to read as an official PMT page, using what PMT's homepage and gift certificate page already use:

- **Type:** Open Sans everywhere. Light body text, bold title-case headings ("Individual Courses", "Frequently Asked Questions"), mixed-case buttons ("Buy Certificate").
- **Colors:** PMT navy header and footer, gold announcement bar under the header, orange buttons, orange-red section headings, PMT's light yellow for "Get Our Course Combos and Save!" on navy.
- **Sections that mirror PMT's site:** the navy course combos band, the gray "4.9" Google reviews band with a faded range photo behind it, and the 7 locations as orange buttons (labels only, not links, so the page has no exits).
- **Gift cards:** dashed outline and rounded corners, an echo of the dashed certificate cards on PMT's gift page.

The colors live as variables at the top of `styles.css` (`--navy`, `--orange`, `--gold`, `--red`, `--gray`, `--sun`).

## Photos

- Real PMT range photos only. Never stock or AI-generated.
- To swap a photo, replace the files with the same names in `assets/` (each photo has a `.jpg` plus `-480`, `-720` and larger `.webp` sizes).
- Don't recolor or filter the CMSP seal or the PMT logo.

## Deploy

Netlify, static site: no build command, publish directory is this folder. Suggested site name `pmt-gift-certificates`. If the site name or domain changes, update the two `og:` URLs near the top of `index.html`.

## Open items before launch

Items marked `VERIFY` in `index.html` comments are things the page states that PMT should confirm.

1. **Basic course price for riders under 21.** PMT's course page lists the Basic course at $425 for 21 and over and $395 under 21, and the gift certificate checkout is $425. Zach is checking with Jill how an under-21 certificate is bought. **For now** (Dec 19, 2026), the parent version's hero button, the parents section button and the parent sticky bar call the office ("Call to Buy · $395"), and the Basic card tells under-21 buyers to call. If PMT has a $395 checkout link, those buttons can become buy buttons again; if it's $425 for everyone, the under-21 notes come out. Search `index.html` for `FOR NOW`.
2. **Checkout pages.** All 7 links are in. Open each one once before launch to confirm the course name and price match its card. PMT's gift page labels one card "Elite rider", but its link opens Ride to Mastery ($1,575), so this page sells Ride to Mastery and not Elite Rider.
3. **Throttle Up or Triple Pack.** PMT's course page says Throttle Up, its gift certificate page says Triple Pack. This page uses Throttle Up. Use whatever name the checkout shows.
4. **Advanced Level 1 and Level 2.** The $450 Advanced certificate is shown as Level 1, because that's the only way the package prices add up. The Advanced Level 2 price would let Ride to Mastery show a "Save $" badge (it shows the number of courses for now).
5. **How a recipient redeems the certificate.** The page says they call the office to book the course, date and location.
6. **Expiration.** The page says certificates don't expire. California law generally bars expiration dates on gift certificates; PMT should confirm.
7. **Locations:** the 7 locations come from PMT's homepage. Confirm every certificate (Intermediate and Advanced too) can be used at every location.
8. **Advanced course bike:** own bike only, or can they rent?
9. **Holiday timing:** office hours around Dec 24 and 25 (regular hours are Monday to Friday, 9 AM to 5 PM) and the last day to order for a certificate before Christmas. The page promises no Christmas delivery date, only "usually within 24 hours".
10. **Reviews.** The four quotes are from experienced riders. Reviews from new riders, or from someone who received a PMT gift, would fit this page better.
11. **Google rating:** PMT's homepage showed 4.9 stars and 1,306 Google reviews on Dec 19, 2026. The page says "1,300+". Update it as the count grows.
12. Meta pixel ID and GA4 ID (or launch without them), plus the cookie notice above.

Taken from PMT's Basic course and eRider pages (no longer open): the under-21 requirement, the under-18 photo ID and parent waiver rule, the bicycle requirement, course length (online class plus 10 hours of riding over two days), how the online class works and what it needs, the rule that it must be finished before the first riding session, graduation requirements, what happens if a rider doesn't pass, the DL389 arriving by mail within 10 business days, the M1 license steps, English-only classes and translators, rain or shine, office hours, training bike sizes, helmet sizes, the gear list, the own-motorcycle rules, the insurance discount wording.

The FAQ has three groups: the gift, the Basic course, and parents of riders under 21. On the parents version (`?for=parent`) the parents group shows first.
