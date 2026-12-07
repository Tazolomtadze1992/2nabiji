/* The design system as data. Every value here is read from src/index.css (:root) or src/visual.css (.v2).
   Pages draw from this file, so a number is written once. */

// ---------- Colour: Tier 1 values ----------
export const VALUES = [
  { token: '--text', hex: '#1c1c1e', from: ':root', note: 'All dark text' },
  { token: '--muted', hex: '#686c71', from: '.v2', note: 'Secondary text. Passes on white and on the grey tile. :root keeps #6e7277 for Before' },
  { token: '--green', hex: '#0a7e37', from: ':root', note: 'Brand green' },
  { token: '--green-soft', hex: '#edf1f0', from: ':root', note: 'Green tint. Before only: polish stopped using it' },
  { token: '--price-red', hex: '#d32a2a', from: ':root', note: 'Sale red' },
  { token: '--price-red-tint', hex: '#fdeeee', from: '.v2', note: 'Light red behind the sale badge' },
  { token: '--red', hex: '#d93300', from: ':root', note: 'Old badge red. In polish it points at --price-red' },
  { token: '--fill', hex: '#f2f2f4', from: ':root', note: 'Grey tile' },
  { token: '--line', hex: '#e6e6e9', from: ':root', note: 'Hairlines' },
  { token: '--sk', hex: '#e2e8ee', from: ':root', note: 'Loading skeleton' },
  { token: '--icon-idle', hex: '#8a8a8f', from: '.v2', note: 'Inactive tab icons' },
  { token: '--surface', hex: '#ffffff', from: '.v2', note: 'Page, sheets, the white + and segment thumb' },
  { token: '--on-accent', hex: '#ffffff', from: '.v2', note: 'Text and icons on green or dark fills' },
  { token: '--control-off', hex: '#e6e6e9', from: '.v2', note: 'Switch track when off. Same value as --line, its own role' },
  { token: '#ffffff', hex: '#ffffff', from: 'literal', note: 'Header, bars (Before rules shared with polish)' },
  { token: '--warning', hex: '#b85604', from: ':root', note: 'Address mismatch line' },
]
const HEX = Object.fromEntries(VALUES.map((v) => [v.token, v.hex]))
export const hexOf = (token) => HEX[token] ?? token

// WCAG 2.x contrast ratio between two hex colours.
const lum = (hex) => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
export const contrast = (a, b) => {
  const [hi, lo] = [lum(hexOf(a)), lum(hexOf(b))].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

// ---------- Colour: Tier 2 roles ----------
// check: [foreground, background, what is measured, minimum]. 4.5 for text, 3 for icons and large shapes.
export const COLOR_ROLES = [
  { group: 'Text', items: [
    { role: 'text/primary', value: '--text', use: 'Names, titles, prices, the address.', check: ['--text', '#ffffff', 'on surface/page', 4.5] },
    { role: 'text/secondary', value: '--muted', use: 'Old price, delivery time, recipe time, the 50 ₾ goal, row details in the address sheet, the free-delivery sentence, the labels of the checkout summary (amounts stay --text).', check: ['--muted', '#ffffff', 'on surface/page', 4.5] },
    { role: 'text/secondary on tile', value: '--muted', use: 'The search placeholder on the grey field.', check: ['--muted', '--fill', 'on surface/tile', 4.5] },
  ] },
  { group: 'Accent', items: [
    { role: 'accent/cart', value: '--green', use: 'Solid green. Only the cart: total badge, stepper once an item is in, delivery progress, the checkout button.', check: ['#ffffff', '--green', 'white text on it', 4.5] },
    { role: 'accent/text', value: '--green', use: 'Green as text or icon: "ყველა", 2x2, the +, the done state.', check: ['--green', '#ffffff', 'on surface/page', 4.5] },
    { role: 'accent/on', value: '--on-accent', use: 'Text and icons on the green or dark fills: the checkout and pay buttons, the undo bar.', check: ['--on-accent', '--green', 'on accent/cart', 4.5] },
    { role: 'accent/text on tile', value: '--green', use: 'The same green on the grey 2x2 pill.', check: ['--green', '--fill', 'on surface/tile', 4.5] },
  ] },
  { group: 'Price', items: [
    { role: 'price/sale', value: '--price-red', use: 'The sale price and the badge text. The only red.', check: ['--price-red', '#ffffff', 'on surface/page', 4.5] },
    { role: 'price/sale-tint', value: '--price-red-tint', use: 'Behind the sale badge.', check: ['--price-red', '--price-red-tint', 'price/sale on it', 4.5] },
  ] },
  { group: 'Surface', items: [
    { role: 'surface/page', value: '--surface', use: 'Screen, header, tab bar, delivery bar.' },
    { role: 'surface/tile', value: '--fill', use: 'Photo tiles, header buttons, the tab bubble, the progress track.', check: ['--text', '--fill', 'text/primary on it', 4.5] },
    { role: 'surface/skeleton', value: '--sk', use: 'Loading blocks.' },
  ] },
  { group: 'Border and icon', items: [
    { role: 'border/hairline', value: '--line', use: 'List separators and the ring on the old + button.' },
    { role: 'control/off', value: '--control-off', use: 'A switch track when off (leave at the door, Zoge+). Pale like iOS; the knob\'s raised shadow gives the edge, not the track.' },
    { role: 'icon/idle', value: '--icon-idle', use: 'Inactive tab icons in the bubble bar. Never text.', check: ['--icon-idle', '#ffffff', 'on surface/page', 3] },
  ] },
  { group: 'Feedback', items: [
    { role: 'warning/text', value: '--warning', use: 'The one orange line under the address when you are somewhere else. Hue 50, kept 23° from the sale red.', check: ['--warning', '#ffffff', 'on surface/page', 4.5] },
  ] },
]

// ---------- Type roles ----------
export const TYPE_ROLES = [
  { role: 'title/page', size: 20, weight: 700, token: '--fs-page', color: '--text', line: 28, sample: 'კალათა', use: 'The title of a screen you reach from the tab bar, on the left (iOS tab roots). One step above section titles so the two never read as equals. 24 read huge, since Georgian runs large; 20 is the Bolt Food title size. Pushed pages keep a centred 17 title with a back button.' },
  { role: 'title/section', size: 17, weight: 700, token: '--fs-title', color: '--text', sample: 'პოპულარული პროდუქტები', use: 'Section titles. One line, cut with an ellipsis.' },
  { role: 'price', size: 15, weight: 700, token: '--fs-lead', color: '--text', sample: '3.85 ₾', use: 'Price on a card. Red when on sale.' },
  { role: 'link/all', size: 15, weight: 700, token: '--fs-lead', color: '--green', sample: 'ყველა', use: 'The "ყველა" text link and the 2x2 pill.' },
  { role: 'name/product', size: 13, weight: 500, token: '--fs-body', color: '--text', line: 17, sample: 'კარტოფილი ქართული 1 კგ', use: 'Product and recipe names. Two lines, 17px line height. 500 like every other name: 400 read thin under the photo.' },
  { role: 'message/delivery', size: 13, weight: 500, token: '--fs-body', color: '--muted', sample: 'კიდევ 42.10 ₾ და მიტანა უფასოა', use: 'The free-delivery line above the tab bar. The amount inside it is 700 in --text, spaced like any other word. The 50 ₾ goal at the end matches the sentence. The grey is what lets the amount lead: at 500 in --text the line went muddy.' },
  { role: 'name/tile', size: 13, weight: 500, token: '--fs-body', color: '--text', line: 16, sample: 'ხილ-ბოსტნეული', use: 'Category names under the home tiles. Two lines at most. Was meta (12, 400) and read as fine print under the pictures.' },
  { role: 'label/strong', size: 13, weight: 700, token: '--fs-body', color: '--text', sample: '8 Zurab Avalishvili St', use: 'Header address, stepper quantity.' },
  { role: 'meta', size: 12, weight: 400, token: '--fs-meta', color: '--muted', sample: 'მიტანა - 34 წუთი', use: 'Old price, delivery time, recipe time.' },
  { role: 'badge', size: 12, weight: 700, token: '--fs-meta', color: '--price-red', sample: '-6%', use: 'Sale badge and the cart total badge.' },
  { role: 'name/row', size: 15, weight: 500, token: '--fs-lead', color: '--text', sample: '5 Rustaveli Ave', use: 'The name in every list row: addresses and stores (the ✓ marks the chosen one; the weight never changes), categories, recent searches. 500 because Georgian has no capitals, so 400 read thin next to the row picture. Field text and the save button use the same size.' },
  { role: 'label/group', size: 12, weight: 700, token: '--fs-meta', color: '--muted', line: 16, sample: 'ბოლოს გამოყენებული', use: 'Group headings in a list: they say why the list is ordered the way it is.' },
  { role: 'tab/label', size: 11, weight: 400, token: 'none', color: '--text', sample: 'მთავარი', use: 'Tab labels, 700 when active. iOS exception: at 12 the five labels touch.' },
]

// ---------- Spacing ----------
export const SCALE = [4, 8, 12, 16, 24, 32]

// status: decided = the user decided it, used = it is in the CSS but was never a decision of its own.
export const SPACE_ROLES = [
  { role: 'page/inset', px: 16, use: 'Left and right edge of every row, header and grid.', source: '.hrow, .sec-head, .cat-grid', status: 'used' },
  { role: 'section/gap', px: 32, use: 'Between two sections on Home.', source: '.v2 .home .sec-head', status: 'decided' },
  { role: 'section/header-gap', px: 12, use: 'Section header to its content.', source: '.v2 .home .sec-head', status: 'decided' },
  { role: 'row/gap', px: 12, use: 'Between cards in a row.', source: '--row-gap', status: 'decided' },
  { role: 'card/photo-gap', px: 8, use: 'Photo tile to price.', source: '.v2 .pimg', status: 'decided' },
  { role: 'card/price-gap', px: 4, use: 'Price to name.', source: '.v2 .pprice', status: 'decided', note: 'Renders 6 while + is on the photo: .pcard.corner .pprice still wins.' },
  { role: 'badge/inset', px: 8, use: 'Sale badge from the top left, + from the bottom right.', source: '--badge-in, .v2 .cs', status: 'decided' },
  { role: 'grid/column-gap', px: 8, use: 'Between category tiles, side to side.', source: '.cat-grid', status: 'used' },
  { role: 'grid/row-gap', px: 16, use: 'Between category rows.', source: '.v2 .cat-grid', status: 'used' },
  { role: 'tile/label-gap', px: 8, use: 'Category tile to its label.', source: '.v2 .cat-card', status: 'used' },
  { role: 'sheet/stack', px: 8, use: 'Between the title row, the tab switcher, the search field and the list.', source: '.v2 .as-head, .as-seg, .as-search', status: 'decided' },
  { role: 'list/row', px: 64, use: 'Height of a row in the address sheet: 40 icon slot, 12 to the text.', source: '.v2 .as-row', status: 'decided' },
  { role: 'row/icon-gap', px: 12, use: 'Icon slot to the row text.', source: '.v2 .as-row', status: 'decided' },
  { role: 'row/line-gap', px: 4, use: 'Name to the line under it.', source: '.v2 .as-txt', status: 'decided' },
  { role: 'group/above', px: 24, use: 'Space above a group heading, measured on the letters.', source: '.v2 .as-group', status: 'decided' },
  { role: 'group/below', px: 12, use: 'Group heading to its first row, measured on the letters. 8 crowded the row; 12 keeps 2:1 with the 24 above, so the heading still belongs to its rows.', source: '.v2 .as-group', status: 'decided' },
  { role: 'field/inset', px: 12, use: 'Inside a pill field, before the icon or text.', source: '.v2 .as-search, .as-field input', status: 'decided' },
]
export const SHAPE_ROLES = [
  { role: 'tile/radius', px: 20, use: 'Every photo tile: product, category, recipe, promo, banner.', source: '--card-r', status: 'decided' },
  { role: 'badge/radius', px: 9, use: 'Full pill: the badge is 18 high.', source: '--badge-r', status: 'decided' },
  { role: 'stepper/radius', px: 17, use: 'Full pill: the + is 34 high.', source: '.v2 .cs', status: 'used' },
  { role: 'control/radius', px: 18, use: 'Full pill: the 36-high segmented control. Its thumb is 14 (18 − 4 inset). Checkout uses the same control.', source: '.v2 .as-seg', status: 'decided' },
  { role: 'field/radius', px: 20, use: 'Full pill: the 40-high search field.', source: '.v2 .as-search', status: 'decided' },
  { role: 'button/radius', px: 24, use: 'Full pill: the 48-high save button.', source: '.v2 .as-save', status: 'decided' },
  { role: 'choice-card/radius', px: 16, use: 'Checkout choice cards (when, how to pay): 64 high on the control fill; picked is white with a 2px green ring and a ✓. The add-a-card action is white with a dashed --icon-idle edge.', source: '.v2 .ck-card', status: 'decided' },
  { role: 'row-tile/radius', px: 16, use: 'The 64 photo tile in a cart row. The 48 tiles in category and place rows use 12.', source: '.v2 .vc-tile, .cl-ic', status: 'decided' },
  { role: 'icon-slot', px: 40, use: 'Grey circle behind a row icon. The close button is a 32 circle in a 48 tap area.', source: '.v2 .as-ic, .as-close', status: 'decided' },
]
// ---------- Shadow roles ----------
export const SHADOW_ROLES = [
  { role: 'shadow/raised', token: '--shadow-raised', value: '0 1px 2px / 8% + 0.5px ring / 4%', use: 'A white thumb lifted off a grey track: the segment thumb, the switch knob.' },
  { role: 'shadow/header', token: '--shadow-header', value: '0 2px 6px / 5%', use: 'A header once content scrolls under it: Search, cart.' },
  { role: 'shadow/border', token: '--shadow-border', value: '1px ring 6% + two soft layers', use: 'White product and category tiles, when the Cards control is set to shadow.' },
]

export const space = (role) => [...SPACE_ROLES, ...SHAPE_ROLES].find((r) => r.role === role).px

// ---------- Motion ----------
export const CURVES = {
  '--ease-out': [0.23, 1, 0.32, 1],
  '--ease-ios': [0.32, 0.72, 0, 1],
}
export const MOTION = [
  { name: 'Tab bubble slide', ms: 420, ease: '--ease-ios', what: 'The grey pill moves to the active tab. Quick start, long settle, no overshoot.', source: '.tb-bubble .tab-bubble' },
  { name: 'Delivery bar slide-in', ms: 300, ease: '--ease-out', what: 'The docked bar rises from behind the tab bar.', source: '.dbar.dock' },
  { name: 'Delivery progress', ms: 400, ease: '--ease-out', what: 'The green track grows with the basket.', source: '.dock-track span' },
  { name: 'Stepper open and fold', ms: 260, ease: '--ease-out', what: 'Width grows from the + to the full control and back. Colour changes in 180.', source: '.cs' },
  { name: 'Stepper fold delay', ms: 2500, ease: 'timer', what: 'After the last tap the control folds into a quantity badge.', source: 'FOLD_MS in components.jsx' },
  { name: 'Quantity change', ms: 180, ease: '--ease-out', what: 'The new number fades in with 5px of travel in the direction it moved: + rises from below, − drops from above.', source: '@keyframes qtyIn, qtyDown' },
  { name: 'Cart badge bump', ms: 300, ease: '--ease-out', what: 'The total pulses to 1.12 and back when it changes: a pulse, not a jump.', source: '@keyframes bump-v2' },
  { name: 'Row settle', ms: 0, ease: 'native', what: 'Product rows come to rest on a card edge, 16 from the side (proximity snap). A mouse drag glides to the nearest edge, or to the end of the row.', source: '.v2 .hrow, useDragScroll' },
  { name: 'Press', ms: 150, ease: '--ease-out', what: 'One value on touch: 0.96 for header buttons, 2x2, "ყველა", category tiles, tab icons and the stepper. Eases back on release instead of snapping. Felt, not seen.', source: '.v2 :active rules' },
  { name: 'Points nudge', ms: 300, ease: '--ease-out', what: 'Rises 16px and fades in. Hides by itself after 7 s.', source: '.nudge, improvements.jsx' },
  { name: 'Page push', ms: 320, ease: '--ease-out', what: 'A page slides in from the right.', source: '.page-layer' },
  { name: 'Sheet open', ms: 350, ease: '--ease-ios', what: 'Vaul (Emil Kowalski\'s drawer) on its own iOS curve, shortened from 500: the sheet is under half the screen, and 500\'s long settle read as dramatic. Settles by about 250, in step with the 300 height and content changes. A keyframe that starts on mount, so every open plays the same. The overlay fades on the same timing and covers the status bar.', source: 'VaulSheet in overlays.jsx, .v2 [data-vaul-drawer]' },
  { name: 'Sheet close', ms: 300, ease: '--ease-ios', what: 'Exits are shorter: the user already decided. The overlay fades on the same timing.', source: '.v2 [data-vaul-drawer][data-state=closed]' },
  { name: 'Sheet drag', ms: 0, ease: 'finger, then --ease-ios', what: 'Vaul\'s drag: the sheet follows the finger exactly (pointer positions are converted to the phone\'s own pixels, since the phone is scaled on the laptop) and the overlay fades with it; up is damped. Released past 25% of its height or flicked, it closes; otherwise it snaps back in 500. A drag that ends on a row doesn\'t pick it.', source: 'VaulSheet in overlays.jsx' },
  { name: 'Sheet height', ms: 300, ease: '--ease-ios', what: 'The sheet grows or shrinks to its content when the tab or step changes. Typing in search resizes it instantly.', source: '.v2 .as-body.anim' },
  { name: 'Sheet content swap', ms: 300, ease: '--ease-ios', what: 'New content enters with 8px of travel, a 2px blur and a fade. From the right going forward (pickup tab, edit), from the left going back.', source: '@keyframes as-in' },
  { name: 'Picked ✓', ms: 200, ease: 'cubic-bezier(0.2, 0, 0, 1)', what: 'The ✓ you just picked scales from 0.25 with a 4px blur, then the sheet closes at 260. Only a new pick animates, not the ✓ already there on open.', source: '@keyframes as-check-in' },
  { name: 'Content fade-in', ms: 280, ease: '--ease-out', what: 'Home appears after the skeleton.', source: '.fade-in' },
  { name: 'Segment thumb', ms: 300, ease: '--ease-ios', what: 'The white thumb slides to the chosen tab in the address sheet, on the same curve as the tab-bar bubble.', source: '.v2 .as-thumb' },
  { name: 'Sheet title fade', ms: 200, ease: '--ease-out', what: 'The title fades in when the tab or step changes, so it does not jump.', source: '@keyframes as-fade' },
  { name: 'Sheet press and colour', ms: 150, ease: '--ease-out', what: 'Close, edit and save scale to 0.96; a row greys while pressed; segment labels change colour.', source: '.v2 .as-close, .as-edit, .as-save, .as-row' },
]
