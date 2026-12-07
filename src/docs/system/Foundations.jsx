import * as I from '../../icons'
import { ProductCard, ProductRow, SectionHead, Header } from '../../components'
import { products, sale } from '../../data'
import { VALUES, COLOR_ROLES, TYPE_ROLES, SCALE, SPACE_ROLES, SHAPE_ROLES, SHADOW_ROLES, MOTION, CURVES, hexOf, contrast, space } from './tokens'
import { components } from './registry'
import { PageHead, Section, Tag, Live, Sandbox, Practices, Shot } from './ui'
import { TabBarPreview, DeliveryBarPreview } from './previews'

const noop = () => {}
const font = (r) => ({ fontSize: r.size, fontWeight: r.weight, lineHeight: r.line ? `${r.line}px` : undefined, color: hexOf(r.color) })

// A cubic-bezier drawn in a 0..1 box.
function Curve({ points, className = '' }) {
  const [x1, y1, x2, y2] = points
  const p = (x, y) => `${8 + x * 104} ${88 - y * 80}`
  // Four numbers: a cubic-bezier. More: evenly spaced linear() samples.
  const d = points.length === 4
    ? `M${p(0, 0)} C${p(x1, y1)} ${p(x2, y2)} ${p(1, 1)}`
    : 'M' + points.map((y, i) => p(i / (points.length - 1), y)).join(' L')
  return (
    <svg className={`ds-curve ${className}`} viewBox="0 0 120 96" aria-hidden="true">
      <path className="ds-curve-axis" d="M8 88H112M8 88V8" />
      <path className="ds-curve-line" d={d} />
    </svg>
  )
}

/* ---------- Overview ---------- */
const TILES = [
  { href: '#system/typography', title: 'Typography', text: 'Four sizes, two weights, eight roles.', preview: (
    <div className="ds-o-type">
      {[TYPE_ROLES[0], TYPE_ROLES[1], TYPE_ROLES[3], TYPE_ROLES[5]].map((r) => <span key={r.role} style={font(r)}>{r.sample}</span>)}
    </div>
  ) },
  { href: '#system/colors', title: 'Colours', text: 'Values, the roles that point at them, and contrast.', preview: (
    <div className="ds-o-colors">
      {['--green', '--text', '--muted', '--price-red', '--price-red-tint', '--fill', '--icon-idle', '--warning'].map((t) => <span key={t} style={{ background: hexOf(t) }} />)}
    </div>
  ) },
  { href: '#system/spacing', title: 'Spacing', text: 'A 4 and 8 scale and the roles built on it.', preview: (
    <div className="ds-o-space">{SCALE.map((n) => <span key={n} style={{ width: n * 4 }} />)}</div>
  ) },
  { href: '#system/icons', title: 'Icons', text: 'One line set, plus solid tab icons.', preview: (
    <div className="ds-o-icons"><I.Home /><I.Search /><I.Cart /><I.Heart /><I.User /><I.HomeSolid /><I.SearchSolid /><I.CartSolid /><I.HeartSolid /><I.UserSolid /></div>
  ) },
  { href: '#system/motion', title: 'Motion', text: 'Two easing curves and a handful of durations.', preview: <Curve points={CURVES['--ease-out']} className="ds-o-curve" /> },
  { href: '#system/components', title: 'Components', text: `${components.length} components with their states.`, preview: (
    <Sandbox cart={{ milk: 2 }} className="ds-o-cards">
      <ProductCard p={products.banana} />
      <ProductCard p={products.milk} />
    </Sandbox>
  ) },
]

export function Overview() {
  return (
    <>
      <PageHead title="Design system">
        The foundations and components behind Visual polish. Everything is read from <code>index.css</code> and <code>visual.css</code>. Nothing here is new.
      </PageHead>
      <ul className="ds-tiles">
        {TILES.map((t) => (
          <li className="ds-tile" key={t.href}>
            <span className="ds-tile-prev" aria-hidden="true" inert>{t.preview}</span>
            <span className="ds-tile-copy"><a href={t.href}>{t.title}</a><span>{t.text}</span></span>
          </li>
        ))}
      </ul>
      <Section title="Rules and exceptions">
        <Practices items={[
          ['decided', 'Solid green is only for the cart. Everywhere else green is text.'],
          ['decided', 'Four sizes, two weights. 400 for text, 700 for titles, prices, links and badges.'],
          ['decided', 'One radius for every photo tile: 20. Borders are gone, so space and the grey tile do the grouping.'],
          ['decided', 'Controls are pills, surfaces are 20. Anything you tap (buttons, steppers, badges, tabs, search fields) is a full pill or a circle; anything that holds content (tiles, banners, sheets) has 20 corners.'],
          ['used', 'Two exceptions follow iOS, not the app: the status bar clock (16) and tab labels (11).'],
          ['used', 'One odd value: −6px on the green promo tile trims a ring baked into the image.'],
          ['used', 'Shape is tokens: --card-r, --row-gap, --badge-in, --badge-r. DialKit overrides them live.'],
          ['proposed', 'Tokens sit on .v2 so "Before" stays the live app. In production they move to :root.'],
        ]} />
      </Section>
    </>
  )
}

/* ---------- Typography ---------- */
export function Typography() {
  return (
    <>
      <PageHead title="Typography">
        Four sizes and two weights, used as eight roles. SF Georgian on iPhone, Noto Sans Georgian elsewhere; Latin falls to SF Pro.
      </PageHead>
      <Section title="In context">
        <div className="ds-specimens">
          <Shot label="title/section and link/all in the header. price, name/product, meta (old price) and badge on the card.">
            <Sandbox phone className="ds-pad-b">
              <div className="home"><SectionHead title="საქციო შეთავაზებები" onAll={noop} /></div>
              <ProductRow items={sale} />
            </Sandbox>
          </Shot>
          <Shot label="label/strong for the address, meta under it, link/all style for 2x2.">
            <Sandbox phone><Header onAddress={noop} /></Sandbox>
          </Shot>
        </div>
      </Section>
      <Section title="Roles" note="Components use roles. Roles point at a size token. Size / weight in px.">
        <div className="ds-rows">
          {TYPE_ROLES.map((r) => (
            <div className="ds-row ds-type-row" key={r.role}>
              <span className="ds-type-sample" style={font(r)}>{r.sample}</span>
              <strong>{r.role}</strong>
              <span className="ds-num">{r.size}/{r.weight}{r.line && `, line ${r.line}`}</span>
              <code>{r.token}</code>
              <small>{r.use}</small>
            </div>
          ))}
        </div>
      </Section>
      <Section title="Rules">
        <Practices items={[
          ['decided', 'Titles are 17, not 20. Georgian letters read larger than Latin at the same size, and long titles would wrap at 20.'],
          ['decided', 'Price is 15, one step above the 13 name, so the price leads the card.'],
          ['decided', '"ყველა" is a 15/700 text link, the same style as the price.'],
          ['decided', 'Never add a grey size or meta line under a product name.'],
          ['used', 'Two weights only: 400 and 700. The 500 and 600 of the live app are gone.'],
          ['used', 'Tab labels stay 11 and the status bar clock stays 16. Both copy iOS.'],
          ['proposed', 'The points nudge still uses 12.5 and 11.5. Fold it into 13 and 12.'],
        ]} />
      </Section>
    </>
  )
}

/* ---------- Colours ---------- */
function Check({ check }) {
  if (!check) return <span className="ds-check" />
  const [fg, bg, label, min] = check
  const ratio = contrast(fg, bg)
  return (
    <span className="ds-check" data-ok={ratio >= min}>
      <i style={{ color: hexOf(fg), background: hexOf(bg) }}>Aa</i>
      <span><b>{ratio.toFixed(2)}:1</b> {label}<br />{ratio >= min ? 'Passes' : 'Below'} {min}:1 for {min === 3 ? 'icons' : 'text'}</span>
    </span>
  )
}

export function Colours() {
  return (
    <>
      <PageHead title="Colours">
        Components use roles. Roles point at values. Change a value once and every role that points at it follows.
      </PageHead>
      <Section title="Tier 1: values" note={<>The tokens on <code>:root</code> in index.css and on <code>.v2</code> in visual.css, plus two colours that are still written as hex.</>}>
        <ul className="ds-values">
          {VALUES.map((v) => (
            <li key={v.token}>
              <span className="ds-chip" style={{ background: v.hex }} />
              <code>{v.token}</code>
              <span className="ds-hex">{v.hex}</span>
              <small>{v.from === 'literal' ? 'No token' : v.from}. {v.note}.</small>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="Tier 2: roles" note="Each role: what it points at, where it is used, and its contrast on the background it really sits on.">
        {COLOR_ROLES.map((g) => (
          <div className="ds-role-group" key={g.group}>
            <h3>{g.group}</h3>
            <div className="ds-rows">
              {g.items.map((r) => (
                <div className="ds-row ds-color-row" key={r.role}>
                  <span className="ds-swatch" style={{ background: hexOf(r.value) }} />
                  <strong>{r.role}</strong>
                  <code>{r.value}</code>
                  <small>{r.use}</small>
                  <Check check={r.check} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </Section>
      <Section title="Rules">
        <Practices items={[
          ['decided', 'Solid green is only for the cart: the total badge, the stepper once an item is in, the delivery progress.'],
          ['decided', 'Grey tile is #f2f2f4. #f6f7f8 was too light to register against white.'],
          ['decided', 'One red. The sale badge is price red on a light tint, not a second orange-red.'],
          ['used', 'Two text colours only: text/primary and text/secondary.'],
          ['used', 'icon/idle passes 3:1 for icons. It is never used for text.'],
          ['proposed', 'White tile with a thin layered shadow (--shadow-border) instead of grey. The DialKit alternative.'],
          ['proposed', 'Give white and the warning orange their own tokens.'],
          ['proposed', 'The points nudge has its own greens and a solid green button. Move it onto these roles.'],
        ]} />
      </Section>
    </>
  )
}

/* ---------- Spacing ---------- */
const Band = ({ h, label, status = 'decided' }) => <div className="ds-band" data-status={status} style={{ height: h }}><span>{label}</span></div>
const Gut = ({ w, label, status = 'decided' }) => <span className="ds-band ds-gut" data-status={status} style={{ width: w }}>{label && <span>{label}</span>}</span>

// One Home section at full size, drawn from the role values.
function Anatomy() {
  const inset = space('page/inset'), gap = space('row/gap'), r = space('tile/radius'), b = space('badge/inset')
  const card = (k) => (
    <span className="ds-an-card" key={k}>
      <span className="ds-an-tile" style={{ borderRadius: r }}>
        <i className="ds-an-badge" style={{ top: b, left: b, borderRadius: space('badge/radius') }} />
        <i className="ds-an-plus" style={{ right: b, bottom: b }} />
        {k === 0 && <em>radius {r}, inset {b}</em>}
      </span>
      <Band h={space('card/photo-gap')} label={k === 0 && `photo-gap ${space('card/photo-gap')}`} />
      <span className="ds-an-price" />
      <Band h={space('card/price-gap')} label={k === 0 && `price-gap ${space('card/price-gap')}`} />
      <span className="ds-an-name" /><span className="ds-an-name short" />
    </span>
  )
  return (
    <figure className="ds-shot">
      <div className="ds-an" aria-hidden="true">
        <Band h={space('section/gap')} label={`section/gap ${space('section/gap')}`} />
        <div className="ds-an-row ds-an-head">
          <Gut w={inset} label={inset} status="used" /><b>სასმელი</b><i>ყველა ›</i><Gut w={inset} status="used" />
        </div>
        <Band h={space('section/header-gap')} label={`section/header-gap ${space('section/header-gap')}`} />
        <div className="ds-an-row">
          <Gut w={inset} label={inset} status="used" />{card(0)}<Gut w={gap} label={gap} />{card(1)}<Gut w={gap} label={gap} />{card(2)}
        </div>
      </div>
      <figcaption>Drawn from the roles below at phone width (393). Green bands are decided, grey are in use. Tiles are 140.</figcaption>
    </figure>
  )
}

function RoleTable({ items, unit = 'px' }) {
  return (
    <table className="ds-table">
      <thead><tr><th>Role</th><th>Value</th><th>Use</th><th>Source</th><th>Status</th></tr></thead>
      <tbody>
        {items.map((r) => (
          <tr key={r.role}>
            <td><strong>{r.role}</strong></td>
            <td className="ds-num">{r.px}{unit}</td>
            <td>{r.use}{r.note && <small>{r.note}</small>}</td>
            <td><code>{r.source}</code></td>
            <td><Tag status={r.status} /></td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export function Spacing() {
  return (
    <>
      <PageHead title="Spacing">
        An 8px grid with 4px half-steps. Layout uses roles, and roles point at the scale.
      </PageHead>
      <Section title="Section anatomy"><Anatomy /></Section>
      <Section title="Scale" tag="decided" note="Steps of 4 and 8. These six sizes cover the layout of Home.">
        <ul className="ds-scale">
          {SCALE.map((n) => <li key={n}><span className="ds-num">{n}px</span><span className="ds-scale-bar" style={{ width: n * 4 }} /></li>)}
        </ul>
      </Section>
      <Section title="Space roles"><RoleTable items={SPACE_ROLES} /></Section>
      <Section title="Shape roles"><RoleTable items={SHAPE_ROLES} /></Section>
      <Section title="Shadow roles">
        <table className="ds-table">
          <thead><tr><th>Role</th><th>Token</th><th>Value</th><th>Use</th></tr></thead>
          <tbody>
            {SHADOW_ROLES.map((r) => (
              <tr key={r.role}><td><strong>{r.role}</strong></td><td><code>{r.token}</code></td><td>{r.value}</td><td>{r.use}</td></tr>
            ))}
          </tbody>
        </table>
      </Section>
      <Section title="Rules">
        <Practices items={[
          ['decided', 'Tile radius 20, row gap 12, 32 between sections.'],
          ['decided', 'The badge and the + share one 8px inset. Both are full pills.'],
          ['decided', 'Controls are pills, surfaces are 20. A pill inside a pill keeps the corners concentric: inner radius = outer radius − inset.'],
          ['used', 'Four values are tokens (--card-r, --row-gap, --badge-in, --badge-r). The rest are numbers in rules.'],
          ['used', 'Off-scale by intent: 2px side padding on names, a −3px optical nudge on "ყველა", −6px on the green promo tile.'],
          ['decided', 'Price to name is 4, with or without + on the photo.'],
          ['proposed', 'Turn every role into a token when they move to :root.'],
        ]} />
      </Section>
    </>
  )
}

/* ---------- Icons ---------- */
const TAB_ICONS = [['Home', I.Home, I.HomeSolid], ['Search', I.Search, I.SearchSolid], ['Cart', I.Cart, I.CartSolid], ['Heart', I.Heart, I.HeartSolid], ['User', I.User, I.UserSolid]]
const ICONS = [
  ['Plus', 18, 'Add stepper'], ['Minus', 18, 'Add stepper'], ['ChevronRight', 18, '16 in "ყველა"'], ['ChevronDown', 16, 'Header address'],
  ['Chat', 22, 'Header'], ['Scooter', 22, 'Cart and the address sheet'], ['Alert', 24, '13 in the mismatch line'], ['Check', 24, '15 in the delivery bar'],
  ['Clock', 20, '16 on a recipe'], ['Close', 20, 'Search field. 14 on the nudge'], ['Back', 20, 'Page header'], ['Trash', 20, 'Recent searches. 17 in the cart'], ['Pin', 24, 'Address list'], ['Store', 22, 'Pickup tab in the address sheet'],
]

export function Icons() {
  return (
    <>
      <PageHead title="Icons">
        Hand-drawn SVGs in <code>src/icons.jsx</code> on a 24 grid. Round caps and joins. They take the text colour.
      </PageHead>
      <Section title="Tab icons" note="Line is the flat bar: the active tab gets a heavier stroke or a fill. Solid is the bubble bar: state is colour only.">
        <table className="ds-table ds-icon-table">
          <thead><tr><th>Icon</th><th>Line</th><th>Line, active</th><th>Solid</th><th>Solid, idle</th></tr></thead>
          <tbody>
            {TAB_ICONS.map(([name, Line, Solid]) => (
              <tr key={name}>
                <td><strong>{name}</strong></td>
                <td><Line /></td>
                <td style={{ color: hexOf('--green') }}><Line active /></td>
                <td><Solid width="26" height="26" /></td>
                <td style={{ color: hexOf('--icon-idle') }}><Solid width="26" height="26" /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>
      <Section title="Interface icons" note="Shown at their default size.">
        <ul className="ds-icons">
          {ICONS.map(([name, size, where]) => {
            const Icon = I[name]
            return <li key={name}><span><Icon /></span><strong>{name}</strong><small>{size}px. {where}.</small></li>
          })}
        </ul>
      </Section>
      <Section title="Sizes in use">
        <div className="ds-rows">
          {[[26, 'Tab bar, line and solid.'], [22, 'Header buttons.'], [18, 'Plus and minus in the stepper.'], [16, 'Chevrons and the recipe clock, next to 13 and 15 text.'], [13, 'The alert in the 12px mismatch line.']].map(([n, use]) => (
            <div className="ds-row ds-size-row" key={n}><span className="ds-num">{n}px</span><small>{use}</small></div>
          ))}
        </div>
      </Section>
      <Section title="Rules">
        <Practices items={[
          ['decided', 'Category icons lose their lime frame. They are images, not part of this set.'],
          ['used', 'Stroke width is 1.6 to 2.4, heavier on small icons so they hold up at 18.'],
          ['used', 'An icon next to text is sized to the text, not to a fixed tier.'],
          ['proposed', 'Line or solid tab icons follows the open flat or bubble choice.'],
        ]} />
      </Section>
    </>
  )
}

/* ---------- Motion ---------- */
export function Motion() {
  return (
    <>
      <PageHead title="Motion">
        One easing curve for almost everything, and short durations. Things you tap answer in under 300 ms.
      </PageHead>
      <Section title="Curves">
        <div className="ds-curves">
          <Shot label={<><code>--ease-out</code> cubic-bezier(0.23, 1, 0.32, 1). Everything that enters or answers a tap.</>}><Curve points={CURVES['--ease-out']} /></Shot>
          <Shot label={<><code>--ease-ios</code> cubic-bezier(0.32, 0.72, 0, 1). The iOS sheet curve: the sheet, its height and content, the tab-switch thumb and the tab bubble. Quick off the mark, long settle, no overshoot.</>}><Curve points={CURVES['--ease-ios']} /></Shot>
        </div>
      </Section>
      <Section title="Durations" note="Read from the CSS and from FOLD_MS in components.jsx.">
        <table className="ds-table">
          <thead><tr><th>Motion</th><th>Time</th><th>Easing</th><th>What moves</th></tr></thead>
          <tbody>
            {MOTION.map((m) => (
              <tr key={m.name}>
                <td><strong>{m.name}</strong><small><code>{m.source}</code></small></td>
                <td className="ds-num">{m.ms >= 1000 ? `${m.ms / 1000} s` : `${m.ms} ms`}</td>
                <td><code>{m.ease}</code></td>
                <td>{m.what}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>
      <Section title="Try it">
        <h3>Stepper: open, count, fold</h3>
        <p className="ds-note">Tap +, then wait 2.5 s.</p>
        <Sandbox className="ds-states"><ProductCard p={products.borjomi} /><ProductCard p={products.potato} /></Sandbox>
        <h3>Tab bubble</h3>
        <p className="ds-note">Tap a tab. The pill slides in 420 ms.</p>
        <TabBarPreview initial="bubble" />
        <h3>Delivery bar and cart badge</h3>
        <p className="ds-note">Change the basket. The bar slides in, the track grows and the total bumps.</p>
        <DeliveryBarPreview />
      </Section>
      <Section title="Rules">
        <Practices items={[
          ['decided', 'The stepper folds into a quantity badge 2.5 s after the last tap.'],
          ['decided', 'Reduced motion is gentler, not zero. Movement goes: the sheet fades in place instead of rising, new sheet content and the ✓ fade without sliding, the quantity fades without rising, the tab bubble and thumb jump. Short fades that explain a change stay (150–200). The cart pop and the skeleton shimmer go entirely. Dragging still follows the finger. Before keeps the old rule: everything instant.'],
          ['proposed', 'Name the durations as tokens. Today only the curve is one.'],
        ]} />
      </Section>
    </>
  )
}
