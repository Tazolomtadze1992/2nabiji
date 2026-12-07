import * as P from './previews'

/* One entry per component. The component page is a single template that reads this.
   practices: [status, text]. decided = the user decided it. proposed = still open. used = in the code, never a decision of its own. */
const HOME = 'Home', SEARCH = 'Search', CATEGORY = 'Category', CART = 'Cart'

export const components = [
  {
    slug: 'product-card', title: 'Product card', Preview: P.ProductCardPreview,
    line: 'A photo tile, then the price, then the name. No border: the grey tile is the card.',
    spec: [
      ['Size', '140 wide in a row, a third of the screen in a grid. Photo tile 140 high.'],
      ['Shape', 'tile/radius 20. badge/inset 8 for the badge and the +.'],
      ['Space', 'Photo to price 8. Price to name 4.'],
      ['Type', 'price 15/700, name/product 13/500 on two lines, old price meta 12, badge 12/700.'],
      ['Colour', 'surface/tile, text/primary, price/sale on a sale, price/sale-tint behind the badge.'],
    ],
    practices: [
      ['decided', 'Price before name. Price is what people compare across a row.'],
      ['decided', 'Grey tile #f2f2f4. #f6f7f8 was too light to register on white.'],
      ['decided', 'Never add a grey size or meta line under the name. The size is part of the name.'],
      ['decided', 'The sale badge is price red on a light tint, a full pill, 8 from the corner.'],
      ['decided', 'One radius for every tile: 20.'],
      ['proposed', 'White tile with a thin shadow instead of grey. It is the DialKit alternative, not the default.'],
    ],
    usedIn: [HOME, SEARCH, CATEGORY, CART],
  },
  {
    slug: 'add-stepper', title: 'Add stepper', Preview: P.StepperPreview,
    line: 'The + on the photo. It opens into − quantity +, then folds into a badge that shows the quantity.',
    spec: [
      ['Size', '34 by 34. Open: the tile width minus 16. Folded by weight: 56 wide.'],
      ['Shape', 'Full pill, radius 17. 8 from the right and bottom of the tile.'],
      ['Type', 'label/strong 13/700 for the quantity. Icons 18.'],
      ['Colour', 'White with a soft shadow and accent/text when empty. accent/cart with white once in the cart.'],
      ['Motion', 'Width 260 ms on --ease-out. Folds 2.5 s after the last tap.'],
    ],
    practices: [
      ['decided', 'The + sits on the photo, bottom right, not in a full-width button under the card.'],
      ['decided', 'It folds into a quantity badge after 2.5 s, so the row goes quiet again.'],
      ['decided', 'Produce sold by weight steps 0.5 kg and shows "1.5 კგ".'],
      ['decided', 'Solid green is allowed here because this is the cart.'],
      ['decided', 'The badge and the + share one 8px inset from opposite corners.'],
    ],
    usedIn: [HOME, SEARCH, CATEGORY, CART],
  },
  {
    slug: 'section-header', title: 'Section header', Preview: P.SectionHeaderPreview,
    line: 'A title and a "ყველა ›" link, the whole row one tap target.',
    spec: [
      ['Size', 'The whole row is a 44 high button, edge to edge, page/inset 16 inside. 16 chevron.'],
      ['Space', 'section/gap 32 above, section/header-gap 12 below, measured to the text (the 44 row takes 6 from each).'],
      ['Type', 'title/section 17/700 on one line with an ellipsis. link/all 15/700.'],
      ['Colour', 'text/primary and accent/text. No fill behind the link.'],
    ],
    practices: [
      ['decided', 'Titles are 17, not 20. Georgian reads larger than Latin and long titles would wrap at 20.'],
      ['decided', '"ყველა" is a 15/700 text link, the same style as the price. No green pill behind it.'],
      ['decided', '32 between sections, 12 from header to content.'],
      ['used', 'Long titles are cut with an ellipsis. They never wrap or push the link.'],
      ['decided', 'The whole row opens the list, title included. Press dims the row to 55%.'],
      ['decided', 'No destination, no link: a section without a list (recipes) shows the title only.'],
      ['proposed', 'Option B in DialKit drops "ყველა" for a chevron after the title, as in Apple Music.'],
    ],
    usedIn: [HOME, SEARCH],
  },
  {
    slug: 'category-tile', title: 'Category tile', Preview: P.CategoryTilePreview,
    line: 'An icon on the same grey tile as a product, with a label under it. Three to a row.',
    spec: [
      ['Size', 'A third of the row wide, tile 104 high with 12 padding.'],
      ['Shape', 'tile/radius 20.'],
      ['Space', 'Tile to label 8. Columns 8 apart, rows 16.'],
      ['Type', 'meta 12/400, 16 line height, centred, up to two lines.'],
      ['Colour', 'surface/tile. Label in text/primary.'],
    ],
    practices: [
      ['decided', 'Home shows 6 categories and a "ყველა" link to the full list.'],
      ['decided', 'Icons lose their lime frame, so the tile is the only box.'],
      ['decided', 'Same tile colour and radius as the product card.'],
    ],
    usedIn: [HOME],
  },
  {
    slug: 'recipe-card', title: 'Recipe card', Preview: P.RecipeCardPreview,
    line: 'The dish on a grey tile, its name and the cooking time.',
    spec: [
      ['Size', '166 wide. Tile ratio 100 by 64 with 8 by 16 padding.'],
      ['Shape', 'tile/radius 20.'],
      ['Space', 'Tile to name 8, name to time 8.'],
      ['Type', 'name/product 13/400, time in meta 12 with a 16 clock.'],
      ['Colour', 'surface/tile, text/primary, text/secondary for the time.'],
    ],
    practices: [
      ['decided', 'Recipes come last on Home. They are inspiration, not sales.'],
      ['decided', 'Dish only. The ingredient strip and coloured background are unreadable at card size.'],
      ['used', 'No grey category line above the name.'],
    ],
    usedIn: [HOME],
  },
  {
    slug: 'promo-tile', title: 'Promo tile', Preview: P.PromoTilePreview,
    line: 'A square colour tile for a campaign. It opens the Home screen.',
    spec: [
      ['Size', '129 by 129.'],
      ['Shape', 'tile/radius 20. No outline.'],
      ['Space', 'row/gap 12, page/inset 16, 12 above the row.'],
      ['Colour', 'The artwork is the colour. Nothing is added.'],
    ],
    practices: [
      ['used', 'Same radius and gap as every other row.'],
      ['used', 'No outline. A solid colour tile on white is already the strongest edge on the screen.'],
      ['proposed', 'Ask for artwork without the baked-in ring. Today the image is zoomed 1.11 to crop it off.'],
    ],
    usedIn: [HOME],
  },
  {
    slug: 'banner-card', title: 'Banner card', Preview: P.BannerCardPreview,
    line: 'A campaign banner as a card in a row, with the next one peeking in.',
    spec: [
      ['Size', '88% of the screen wide. Ratio 1076 by 479.'],
      ['Shape', 'tile/radius 20.'],
      ['Space', 'row/gap 12, page/inset 16, section/gap 32 above.'],
      ['Motion', 'Scroll snap to the start of each card.'],
    ],
    practices: [
      ['decided', 'An 88% card, so the next banner peeks in like every other row.'],
      ['decided', 'No dots. The peek already says there is more.'],
    ],
    usedIn: [HOME],
  },
  {
    slug: 'app-header', title: 'App header', Preview: P.AppHeaderPreview,
    line: 'Chat on the left, the street name in the centre, 2x2 on the right.',
    spec: [
      ['Size', '63 high. Columns 64, flexible, 64. Buttons 33 high.'],
      ['Space', 'Padding 8 top, 16 sides, 12 bottom.'],
      ['Type', 'label/strong 13/700 for the address, meta 12 for the line under it, 2x2 in 15/700.'],
      ['Colour', 'surface/tile behind both buttons, accent/text for 2x2, warning/text for the mismatch line.'],
    ],
    practices: [
      ['decided', 'Chat, centred street name, 2x2. Both side slots are 64 wide so the address sits on the centre line.'],
      ['decided', 'An address mismatch is one orange line under the address. No modal, no banner.'],
      ['used', 'The delivery time is information, so it is not green.'],
      ['decided', 'The orange is a token, --warning. Its hue sits 23° from the sale red, so the warning never reads as a price.'],
    ],
    usedIn: [HOME],
  },
  {
    slug: 'address-sheet', title: 'Address sheet', Preview: P.AddressSheetPreview,
    line: 'Opens from the address in the header. Where the order goes: delivery to an address, or pickup from a store.',
    spec: [
      ['Size', 'All on the 4 grid. Title row 48 high. Close: a 32 circle in a 48 tap area. Segmented control 36, a pill (18) with a 4 inset and a 14 thumb. Search field 40, a pill (20), 12 inside. Rows 64, icon slot 40, text starts at 68, 4 between name and the line under it. Edit: 48 tap area under the close button. Save 48, a pill (24). The list fits its rows, up to 224 (3.5 rows; 256 on pickup, which has headings), then scrolls.'],
      ['Space', '16 at the sides: the title, the field, the icons and the close circle all sit on the 16 edges. 8 between title row, control, field and list. Group headings: 24 above, 12 below. 24 above the save button.'],
      ['Type', 'Only the four sizes. Title 17/700 (--fs-title), left. Segment labels 13/700, the unselected one in text/secondary. Field and row 15 (--fs-lead), the row 700 when chosen. Line under it 13 in text/secondary. Group headings 12/700 in text/secondary.'],
      ['Colour', 'surface/tile icon slots, close circle, control track and field; white thumb; no lines between rows. accent/text only on the ✓, plus the focus ring and caret of the field.'],
      ['Motion', 'The sheet moves on --ease-ios, the iOS sheet curve: rises 500 ms, closes 300, backdrop on the same timing. Switching tab or step animates the height (300) and brings the new content in with 8px of travel, a 2px blur and a fade: from the right going forward, from the left going back. The thumb slides 300 on the same curve as the tab-bar bubble. A new pick fades its ✓ in (200), then the sheet closes at 260. Search resizes instantly. Presses and colour 150 on --ease-out.'],
    ],
    practices: [
      ['decided', 'Title on the left, a grey close button on the right. Everything in the sheet starts on the same edge.'],
      ['decided', 'The grabber stays with the close button: the sheet still drags down to close, and the grabber says so.'],
      ['decided', 'Built on Vaul, Emil Kowalski\'s drawer, so every open plays the same. It drags from anywhere on the sheet except the search and detail fields (so text can be selected), and from the list once it is at its top, following the finger exactly; the overlay fades as it goes. Past 25% or a flick closes it, otherwise it snaps back. A press that turns into a drag never also taps the row under it. Escape and a tap on the dim close it.'],
      ['decided', 'One green: the ✓. Icons sit in grey slots, so the chosen row is told by the ✓ and the bold name.'],
      ['decided', 'State sits by the name, actions sit on the right. The ✓ follows the name; the right-hand slot holds only the edit button.'],
      ['decided', 'Saved addresses and the current location can be edited (pencil, 48 tap area). Stores can\'t. Edit opens address details in the same sheet: entrance, floor, apartment, a courier note. The X steps back; the details then show under the address.'],
      ['decided', 'The save button is the one filled action on that step. It is green like every "do it" button (cart, checkout); only Apple Pay is black, as Apple requires.'],
      ['decided', 'Both tabs: tabs, then a search field, then the list. Adding an address is searching for one (Bolt), so there is no "add" row.'],
      ['decided', 'Delivery starts with the current location, which answers the header\'s "you\'re somewhere else" line in one tap. Saved addresses follow; a found address joins them.'],
      ['decided', 'Pickup has two headed groups: ბოლოს გამოყენებული (up to two stores used, yours with its ✓), then ახლოს (the rest, nearest first), with distance and hours. The headings explain why a farther store sits on top; without them the order looked broken. Searching drops the headings for one list by distance. The order is set when the sheet opens, so a tap never reshuffles the list. The search finds a store by street in Georgian or Latin.'],
      ['decided', 'The list fits its rows, so there is no blank space under them. Past 3.5 rows it scrolls inside, and the half row at the bottom says there is more.'],
      ['used', 'The header shows the choice: street, then "მიტანა - 34 წუთი" or "ჩემით წაღება - 200 მ".'],
      ['proposed', 'Address search and the store list from the API, with a map for pickup later. Today they are mock rows.'],
    ],
    usedIn: [HOME],
  },
  {
    slug: 'delivery-bar', title: 'Delivery bar', Preview: P.DeliveryBarPreview,
    line: 'Docked to the tab bar. It turns the delivery fee into a goal: 50 ₾ and delivery is free.',
    spec: [
      ['Size', 'Full width. Padding 12 by 16. Track 4 high.'],
      ['Space', 'Text to track 8.'],
      ['Type', '13/400 with the amount in 700. Goal in meta 12. Done state 13/700.'],
      ['Colour', 'surface/page, surface/tile track, accent/cart fill, accent/text when done.'],
      ['Motion', 'Slides up 300 ms from behind the tab bar. The track grows in 400 ms.'],
    ],
    practices: [
      ['decided', 'Docked to the tab bar, so the bottom of the screen is one surface.'],
      ['decided', 'It always names the goal: 50 ₾.'],
      ['decided', 'At 50 ₾ it switches to a done state: a check and "მიტანა უფასოა".'],
      ['used', 'It only shows once the basket has something in it.'],
    ],
    usedIn: [HOME, SEARCH],
  },
  {
    slug: 'tab-bar', title: 'Tab bar', Preview: P.TabBarPreview,
    line: 'Five tabs. The cart tab carries the basket total.',
    spec: [
      ['Size', '88 high with the home indicator. Icons 26. Bubble pill 56 by 36.'],
      ['Type', 'tab/label 11, 700 when active. Cart total in badge 12/700.'],
      ['Colour', 'Flat: accent/text when active. Bubble: text/primary on a surface/tile pill, icon/idle for the rest. Total on accent/cart.'],
      ['Motion', 'The bubble slides 420 ms. The total bumps to 1.28 when it changes.'],
    ],
    practices: [
      ['decided', 'The cart total is the only solid green in the bar.'],
      ['used', 'Labels are 11. At 12 the five labels touch.'],
      ['proposed', 'Flat or bubble. Flat is the iOS convention. Bubble marks the active tab with a grey pill and solid icons.'],
      ['proposed', 'Labels on or off. Off keeps them for screen readers and centres the icons.'],
    ],
    usedIn: [HOME, SEARCH, CATEGORY, CART],
  },
  {
    slug: 'points-nudge', title: 'Points nudge', Preview: P.PointsNudgePreview,
    line: 'After the first add it says what this order would earn and offers the 2x2 card.',
    spec: [
      ['Size', '10 from each side. Image 42. Button 32 high.'],
      ['Shape', 'Radius 16, button a full pill.'],
      ['Type', '12.5/600 title, 11.5 line under it, 12/500 button.'],
      ['Colour', 'Its own light green (#e4f6ea with a #bfe6cb border) and a solid green button.'],
      ['Motion', 'Rises 16px in 300 ms. Hides after 7 s.'],
    ],
    practices: [
      ['decided', 'The loyalty ask comes after the first add, not as a modal at launch.'],
      ['used', 'It never blocks. It hides by itself and can be closed.'],
      ['proposed', 'Move it onto the system: 13 and 12 type, surface/tile, a text button. Today it keeps its first-version sizes and a solid green button.'],
    ],
    usedIn: [HOME, SEARCH, CATEGORY],
  },
]

export const componentBySlug = (slug) => components.find((c) => c.slug === slug)
