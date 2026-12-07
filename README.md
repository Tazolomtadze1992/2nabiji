# 2 Nabiji: clickable prototype

A close recreation of the 2 Nabiji iOS app (Phase 1) plus four small, realistic UX improvements and one visual polish pass (Phase 2), each switchable **before / after** live.

```bash
npm run dev        # http://localhost:5173 (works offline: fonts and images are local)
```

- `http://localhost:5173/#before`: everything as the app works today
- `http://localhost:5173/#after`: all improvements on
- `http://localhost:5173/#decisions`: decision log (what was tried, dropped and why); `#system`: tokens and components behind Visual polish. Both also open from DialKit.
- The DialKit panel (top-left, collapsible) flips each improvement on its own (on = After), replays the launch, switches how the address mismatch shows (A in the header, the default; B a quiet card; or the first-try strip), switches the free-delivery progress (A docked to the tab bar, the default; B a ring on the cart tab; C docked minimal; or the first-try floating bar), switches the tab bar when Visual polish is on (1 flat iOS bar, the default, or 2 Claude-style bubble with a scroll-edge fade instead of a line; plus a labels on/off toggle), switches the section header link (A the whole row with "ყველა ›", the default; B "Title ›"), and tunes the cards (Grey / Shadow, tile radius, gap, badge). The problem / idea / effort for each improvement is in the table below.

Type is SF Georgian, Apple's Georgian system font, as on an iPhone (Georgian, digits and ₾); Latin letters use SF Pro. Noto Sans Georgian is the fallback on machines without SF Georgian.

The phone renders the iPhone 16 screen (393×852 pt) and is scaled to at most real iPhone size; it shrinks to fit small windows.

> Product photos, promo tiles, category icons and illustrations are cropped from a screen recording of the real app and are **local placeholders only**. Don't publish or deploy this build.

## Phase 1: what's recreated
Splash → loading skeleton → "მისამართი არ ემთხვევა" modal → "გაიაქტიურე ლოიალური 2x2 ბარათი" popup; home (header, promo tiles, product rows, banner carousel, categories grid, recipes); tab bar with cart total; search (recent searches with swipe-to-delete, popular products, categories, "პროდუქტი არ მოიძებნა"); category page (sub-tabs, grid, out-of-stock cards, category switcher sheet); address sheet (მიტანა / ჩემით წაღება); profile; Zoge+ screen. Cart is new (the recording has no cart screen) and is designed in the app's style.

Three fixes are applied in both states, so "Before" differs from the recording here: prices always show two decimals (1.10₾, matching the 7.90₾ cart badge), a space separates the price from ₾ (1.10 ₾, as in Bolt Food), and small text that failed WCAG AA contrast is darker (discount badge #d93300, old price and grey labels #6e7277). Sizes for yogurt, butter and sour cream are invented.

## Phase 2: improvements

| # | Problem (today) | Idea | Effort |
|---|---|---|---|
| 1 | Launch: splash → skeleton → **blocking** address-mismatch modal → loyalty popup. Two decisions before seeing a product. | Mismatch becomes an inline banner under the header. Loyalty ask moves to the first add-to-cart: "ამ შეკვეთით დააგროვებდი X ქულას". | **Low.** Client only, same endpoints, different placement. ~2–3 days |
| 2 | Search dead-ends: "dd" or "puri" → empty "not found". Many people type Georgian in Latin letters. | Latin → Georgian transliteration (banani → ბანანი), "did you mean" for typos, and a no-results state with popular items + categories. | **Low** for transliteration (client), **Medium** for fuzzy search (backend). |
| 3 | The delivery fee only appears at checkout; Zoge+ (free delivery) lives on a separate screen under Profile. | While shopping, a bar counts down to free delivery ("კიდევ 42.10₾ და მიტანა უფასოა"). In the cart, next to the fee: "ზოგე+-ით ეს მიტანა უფასო იქნებოდა → სცადე უფასოდ". | **Low–Medium.** Cart UI + existing subscription flow; delivery rule and fee must be in the cart API. ~4–6 days. |
| 4 | "+" is a full-width bar under every card and adds silently; produce only by the kilo. | "+" on the photo opens − qty +, then folds back into a quantity badge; bananas and potatoes step 0.5 kg; the cart badge bumps. Pattern borrowed from Bolt Food. | **Low.** Client only plus a per-product step. ~3–4 days. |
| 5 | About nine type sizes, all 2–3 pt smaller than Bolt Food and Wolt; a border on every card; a filled "ყველა" button on every section; solid green on the 2x2 pill as well as the cart. Nothing leads. | Four sizes (title 17, price 15, name 13, labels 12); titles, price and "ყველა" bold, so price leads each card, as in Bolt Food. Borderless cards: photo on a light background, then price, then name. Solid green only for the cart, "ყველა" as a text link, 32px between sections. Category icons lose their lime frame, recipe dishes sit on the same grey tile, and the banner becomes a card with the next one peeking. The address sheet has a left title and close button, green for the ✓ only, and a search field on both tabs: delivery leads with the current location (one tap from the header warning), pickup lists stores nearest first and finds one by street in Georgian or Latin; the header shows the choice. | **Low.** Styles only, plus stores from the API for pickup. ~2–3 days. |

### Demo script (about 3 minutes)
1. Open `#before`. Let it launch: modal over the skeleton, then the loyalty popup. "Two interruptions before a single product."
2. Flip **1 → After**, Replay launch: content first, a quiet banner under the address. Tap "+" on bananas: the points card appears where the loyalty ask finally makes sense.
3. **2 → Before**: search `dd`, then `banani`: dead end. **After**: `banani`, `kvercxi`, `rdze`, a typo like `kvrcxi`, and `dd` now lands on popular items and categories.
4. **3**: add something on home: the free-delivery bar appears above the tab bar and fills as you add. Tap it: the cart shows the Zoge+ offer next to the 3.99₾ fee.
5. **4**: tap "+" on bananas: − 0.5 კგ + opens on the photo, then folds into a badge after 2.5 s. Compare with the full-width bar today.
6. **5**: on home, flip Before/After and scroll: price first, bigger type, one green for the cart, clear gaps between sections.

## Code map
- `src/App.jsx`: navigation, launch sequence, overlays, cart state, flags
- `src/dials.js`: the DialKit panel (before/after toggles, replay, card tuning), kept in sync with the flags
- `src/DemoPanel.jsx`: flags + `#before` / `#after` routes (flags persist in localStorage); the old side panel is no longer shown
- `src/improvements.jsx`: location banner, points nudge (improvement 1)
- `src/translit.js` + `src/screens/Search.jsx`: improvement 2
- `src/screens/Cart.jsx`: cart + Zoge+ upsell (improvement 3)
- `src/components.jsx`: `ProductCard` stepper (improvement 4), header, tab bar
- `src/visual.css`: improvement 5, every rule scoped under `.v2` on the screen root
- `src/data.js`: mock catalogue (prices for items hidden in the recording are invented)
