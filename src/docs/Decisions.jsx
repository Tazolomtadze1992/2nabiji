import './decisions.css'

/* Decision log, told with screenshots: what it looks like today, what it looks like now, what else was tried.
   Shots come from scripts/shots.mjs (headless Chrome against the running prototype). Local only: their brand. */
const img = (n) => `/img/decisions/${n}.jpg`

// kind: 'full' = whole phone screen, 'crop' = part of it. status of a tried option: dialkit | dropped | open | extra
const CASES = [
  {
    id: 'launch', area: 'Launch', kind: 'full',
    title: 'Let people shop before asking anything',
    problem: 'Today the app opens with a blocking "address doesn\'t match" modal, then a loyalty popup. Two decisions before a single product.',
    today: { img: 'launch-today', cap: 'A modal blocks the loading screen' },
    now: [{ img: 'launch-pick', cap: 'One orange line under the address' }],
    tried: [
      { img: 'launch-strip', cap: 'Strip under the header', note: 'First try. A full-width alert for a soft warning.', status: 'dialkit' },
      { img: 'launch-card', cap: 'Quiet card', note: 'Better, but still adds a block to the page.', status: 'dialkit' },
      { cap: 'Ask card', note: 'Asked a question nobody had.', status: 'dropped' },
    ],
    why: 'The warning sits on the address it\'s about, and nothing new is added to the screen.',
    principle: 'Say it where it applies', effort: '2–3 days',
  },
  {
    id: 'loyalty', area: 'Launch', kind: 'full',
    title: 'Ask about loyalty when there\'s an order',
    problem: 'The 2x2 card popup arrives at launch, before anyone has shown intent.',
    today: { img: 'loyalty-today', cap: 'Popup right after the address modal' },
    now: [{ img: 'loyalty-pick', cap: 'After the first add: "you\'d earn X points"' }],
    why: 'Points mean something once there is an order to earn them on.',
    principle: 'Ask when it means something', effort: 'Same endpoint, new place',
  },
  {
    id: 'address', area: 'Launch', kind: 'crop',
    title: 'One tap from the warning to the fix',
    problem: 'The header says you\'re somewhere else, but the sheet behind it only lists the saved address. Pickup opens on an empty list, though 2 Nabiji has dozens of stores. Green is on the pin, the name and the line under it.',
    today: { img: 'addr-today', cap: 'Saved address only, all green' },
    now: [
      { img: 'addr-pick', cap: 'Search, then current location, then saved addresses' },
      { img: 'addr-pickup', cap: 'Pickup: stores you used, then the nearest, under headings' },
      { img: 'addr-search', cap: 'Find a store by street, in Georgian or Latin' },
      { img: 'addr-edit', cap: 'Edit a saved address: entrance, floor, apartment, a note' },
    ],
    tried: [
      { cap: '"Add address" row', note: 'Removed. Like Bolt, adding an address is searching for one.', status: 'dropped' },
      { cap: 'Centred title', note: 'Now left with a close button. Everything starts on the same edge.', status: 'dropped' },
    ],
    why: 'The sheet answers the question the header raised. Both tabs are the same: tabs, search, then a list that fits its rows and scrolls past three and a half. Bolt and Wolt have no pickup; for 2 Nabiji it is a real advantage, so it gets the same care.',
    principle: 'Say it where it applies', effort: '3–4 days, address search and stores from the API',
  },
  {
    id: 'search', area: 'Search', kind: 'full',
    title: 'Search never dead-ends',
    problem: 'Many people type Georgian in Latin letters. "banani" finds nothing today.',
    today: { img: 'search-today', cap: '"banani": not found' },
    now: [
      { img: 'search-pick', cap: '"banani" becomes ბანანი' },
      { img: 'search-empty', cap: 'No match still lands somewhere' },
    ],
    why: 'Transliteration and "did you mean" run on the phone; fuzzy search belongs in the backend later.',
    principle: 'No dead ends', effort: 'Low now, medium for fuzzy',
  },
  {
    id: 'delivery', area: 'Cart', kind: 'crop',
    title: 'Show free delivery while shopping',
    problem: 'The delivery fee only appears at checkout. Zoge+ (free delivery) is hidden under Profile.',
    today: { img: 'dbar-today', cap: 'No sign of the fee' },
    now: [{ img: 'dbar-pick', cap: 'Docked to the tab bar, with the 50 ₾ goal' }],
    tried: [
      { img: 'dbar-float', cap: 'Floating bar', note: 'First try. Floated over products like a toast.', status: 'dialkit' },
      { img: 'dbar-ring', cap: 'Ring on the cart', note: 'Too small to read, fights the price badge.', status: 'dialkit' },
      { img: 'dbar-mini', cap: 'Docked, minimal', note: 'Cleaner, but loses the goal.', status: 'dialkit' },
      { img: 'cart-pick', cap: 'In the cart', note: 'Zoge+ next to the fee it would remove.', status: 'extra' },
    ],
    why: 'Attached to the tab bar it reads as part of the cart, not a popup.',
    principle: 'Attach status to what it\'s about', effort: '4–6 days, fee in the cart API',
  },
  {
    id: 'add', area: 'Cart', kind: 'crop',
    title: 'Add to cart on the photo',
    problem: 'A full-width "+" bar under every card adds silently. Bananas only by the kilo.',
    today: { img: 'add-today', cap: 'A bar under every card' },
    now: [{ img: 'add-pick', cap: '− qty + on the photo, 0.5 kg steps' }],
    why: 'Feedback where you tapped; it folds into a quantity badge. Pattern from Bolt Food.',
    principle: 'Answer every tap', effort: '3–4 days',
  },
  {
    id: 'visual', area: 'Look', kind: 'full',
    title: 'Let the price lead',
    problem: 'Nine type sizes, a border on every card, solid green everywhere. Nothing leads.',
    today: { img: 'visual-today', cap: 'Borders, green buttons, small type' },
    now: [{ img: 'visual-pick', cap: 'Price first, one green, more air' }],
    changes: [
      ['Four sizes, two weights', '17 / 15 / 13 / 12. Price is one step above the name.'],
      ['No borders', 'Photo on a grey tile, then price, then name.'],
      ['One green', 'Solid only for the cart. "ყველა" becomes a text link.'],
      ['One rhythm', '20 px corners, 12 px gaps, 32 px between sections.'],
    ],
    why: 'People compare prices across a row, so price comes first and carries the weight.',
    principle: 'Fewer sizes, clearer order', effort: '2–3 days, styles only',
  },
  {
    id: 'tabs', area: 'Look', kind: 'crop', open: true,
    title: 'A tab bar that follows iOS',
    problem: 'Today\'s rounded sheet with its own shadow is neither iOS 18 nor iOS 26.',
    today: { img: 'tabs-today', cap: 'Rounded sheet' },
    options: [
      { img: 'tabs-flat', cap: 'Flat, like iOS 18' },
      { img: 'tabs-bubble', cap: 'Bubble, with labels' },
      { img: 'tabs-bubble-nolabels', cap: 'Bubble, icons only' },
    ],
    why: 'Both follow the platform. Flat is the safe choice, bubble is the current one. Labels stay for screen readers either way.',
    principle: 'Follow the platform', effort: 'One component',
  },
  {
    id: 'home', area: 'Look', kind: 'pairs',
    title: 'One tile, one rhythm on home',
    problem: 'Category icons had a frame inside a tile, recipe tiles showed unreadable ingredients, and the banner was the loudest thing on the page.',
    pairs: [
      { today: 'cats-today', now: 'cats-pick', cap: 'Categories: six, no lime frame' },
      { today: 'recipes-today', now: 'recipes-pick', cap: 'Recipes: the dish only, moved to the end' },
      { today: 'banner-today', now: 'banner-pick', cap: 'Banner: a card with the next one peeking' },
    ],
    why: 'Every photo sits on the same grey tile and every row scrolls the same way. Recipes inspire, they don\'t sell, so they close the page.',
    principle: 'One tile, one rhythm', effort: 'Order and assets',
  },
]

const BOTH = [
  ['1.1 ₾ → 1.10 ₾', 'Two decimals, like the cart badge'],
  ['1.10₾ → 1.10 ₾', 'A space before the currency'],
  ['3.3:1 → 4.8:1', 'Grey labels and the sale badge pass WCAG AA'],
]

const PARKED = [
  ['"Buy again" row on top', 'Needs real order data. A fake "for you" row is worse than none.'],
  ['Hide the warning once seen', 'Today it stays until the address changes.'],
]

const STATUS = { dialkit: 'In DialKit', dropped: 'Dropped', open: 'Open', extra: 'Also new' }
const jump = (id) => document.getElementById(`d-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

function Shot({ name, kind, label, tone, cap }) {
  return (
    <figure className={`d-shot ${kind} ${tone || ''}`}>
      {label && <span className="d-label">{label}</span>}
      <img src={img(name)} alt={cap || ''} loading="lazy" draggable="false" />
      {cap && <figcaption>{cap}</figcaption>}
    </figure>
  )
}

function Case({ c, n }) {
  return (
    <section className="d-case" id={`d-${c.id}`}>
      <div className="d-text">
        <header className="d-head">
          <span className="d-num">{String(n).padStart(2, '0')}</span>
          <span className="d-area">{c.area}</span>
          {c.open && <span className="d-chip open">Open</span>}
        </header>
        <h2>{c.title}</h2>
        <p className="d-problem">{c.problem}</p>
        <p className="d-why">{c.why}</p>
        <div className="d-meta">
          <span className="d-chip principle">{c.principle}</span>
          <span className="d-effort">Effort · {c.effort}</span>
        </div>
        {c.changes && (
          <ol className="d-changes">
            {c.changes.map(([t, d]) => <li key={t}><b>{t}</b><span>{d}</span></li>)}
          </ol>
        )}
      </div>

      <div className="d-visual">
        {c.pairs ? (
          <div className="d-pairs">
            {c.pairs.map((p) => (
              <div className="d-pair" key={p.now}>
                <p className="d-paircap">{p.cap}</p>
                <div className="d-compare">
                  <Shot name={p.today} kind="crop" label="Today" />
                  <span className="d-arrow" aria-hidden="true">→</span>
                  <Shot name={p.now} kind="crop" label="Now" tone="now" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="d-compare">
            <Shot name={c.today.img} kind={c.kind} label="Today" cap={c.today.cap} />
            <span className="d-arrow" aria-hidden="true">→</span>
            {c.options ? (
              <div className="d-options">
                {c.options.map((o) => <Shot key={o.img} name={o.img} kind={c.kind} label="Option" tone="option" cap={o.cap} />)}
              </div>
            ) : (
              c.now.map((s) => <Shot key={s.img} name={s.img} kind={c.kind} label="Now" tone="now" cap={s.cap} />)
            )}
          </div>
        )}

        {c.tried && (
          <div className="d-tried">
            <h3>Also tried</h3>
            <div className="d-tried-row">
              {c.tried.map((t) => (
                <div className={`d-try ${t.status}`} key={t.cap}>
                  {t.img
                    ? <img src={img(t.img)} alt="" loading="lazy" draggable="false" className={c.kind} />
                    : <div className={`d-try-empty ${c.kind}`}>No screenshot, removed</div>}
                  <span className={`d-chip ${t.status}`}>{STATUS[t.status]}</span>
                  <b>{t.cap}</b>
                  <span className="d-note">{t.note}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

export default function Decisions() {
  return (
    <div className="d-wide">
      <div className="d-intro">
        <h1>What changed, and why</h1>
        <p className="docs-lead">
          Nine decisions, each shown as the app looks today and how it looks now, with what else was tried on the way.
          Anything marked In DialKit can still be switched on in the prototype.
        </p>
      </div>

      <nav className="d-index" aria-label="Decisions">
        {CASES.map((c, i) => (
          <button key={c.id} onClick={() => jump(c.id)}>
            <span className="d-index-num">{String(i + 1).padStart(2, '0')}</span>
            <span className="d-index-title">{c.title}</span>
            <span className="d-index-area">{c.area}{c.open ? ' · open' : ''}</span>
          </button>
        ))}
      </nav>

      {CASES.map((c, i) => <Case key={c.id} c={c} n={i + 1} />)}

      <section className="d-case d-small">
        <h2>Fixed in both versions</h2>
        <p className="d-problem">Small enough that "Before" gets them too, so the comparison stays about the ideas.</p>
        <div className="d-both">
          {BOTH.map(([big, small]) => <div key={big}><b>{big}</b><span>{small}</span></div>)}
        </div>
      </section>

      <section className="d-case d-small">
        <h2>Parked</h2>
        <div className="d-both parked">
          {PARKED.map(([big, small]) => <div key={big}><b>{big}</b><span>{small}</span></div>)}
        </div>
      </section>
    </div>
  )
}
