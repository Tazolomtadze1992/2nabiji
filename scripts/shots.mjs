// Captures the decision-log screenshots from the running prototype (npm run dev) with headless Chrome over CDP.
// Local placeholders only: the shots contain their brand. Usage: node scripts/shots.mjs [name ...]
import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const APP = 'http://localhost:5173/'
const OUT = new URL('../public/img/decisions/', import.meta.url).pathname
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const PORT = 9333
mkdirSync(OUT, { recursive: true })

const ALL = (v) => ({ launch: v, search: v, zoge: v, stepper: v, visual: v })
const BEFORE = ALL(false)
const AFTER = ALL(true)
const AFTER_NOLAUNCH = { ...AFTER, launch: false } // after, but without the mismatch line, for visual comparisons
const BASE = { loc: 'header', dbar: 'dock', tabbar: 'bubble', tablabels: 'off', cards: 'grey' }

// Page-side steps
const click = (sel, i = 0) => `document.querySelectorAll(${JSON.stringify(sel)})[${i}].click()`
const dismiss = [[click('.btn-outline'), 900], [click('.ly-close'), 700]] // today's two launch popups
const hideBar = [[`document.querySelectorAll('.dbar').forEach((e) => { e.style.display = 'none' })`, 200]] // tab bar shots: no delivery bar edge
const tab = (i) => [[click('.tab', i), 700]]
const type = (v, sel = '.screen input') => [[`(() => { const i = document.querySelector(${JSON.stringify(sel)}); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; i.focus(); set.call(i, ${JSON.stringify(v)}); i.dispatchEvent(new Event('input', { bubbles: true })) })()`, 900]]
const scrollTo = (sel) => [[`(() => { const s = document.querySelector('.screen .scroll'); const e = document.querySelector(${JSON.stringify(sel)}); s.scrollTop += e.getBoundingClientRect().top - s.getBoundingClientRect().top - 60 })()`, 500]]

const SHEET = { el: '.addr-sheet', above: 0, below: 0 }

// crop: 'full' | [y0, y1] in screen points | { el, above, below, max }
const SHOTS = {
  // 1 Launch
  'launch-today': { flags: BEFORE, wait: 2450, crop: 'full' },
  'launch-strip': { flags: AFTER, ls: { loc: 'now' }, wait: 3400, crop: 'full' },
  'launch-card': { flags: AFTER, ls: { loc: 'card' }, wait: 3400, crop: 'full' },
  'launch-pick': { flags: AFTER, wait: 3400, crop: 'full' },
  // 2 Loyalty
  'loyalty-today': { flags: BEFORE, wait: 3000, steps: [[click('.btn-outline'), 1500]], crop: 'full' },
  'loyalty-pick': { flags: AFTER, wait: 3400, steps: [[click('.cs-hit:not(.cs-num)'), 1100]], crop: 'full' },
  // 3 Search
  'search-today': { flags: BEFORE, wait: 3000, steps: [...dismiss, ...tab(1), ...type('banani')], crop: [0, 520] },
  'search-pick': { flags: AFTER, wait: 3400, steps: [...tab(1), ...type('banani')], crop: [0, 520] },
  'search-empty': { flags: AFTER, wait: 3400, steps: [...tab(1), ...type('dd')], crop: [0, 520] },
  // 4 Delivery
  'dbar-today': { flags: BEFORE, wait: 3000, steps: dismiss, crop: [560, 852] },
  'dbar-float': { flags: AFTER_NOLAUNCH, ls: { dbar: 'float' }, wait: 3000, steps: dismiss, crop: [560, 852] },
  'dbar-ring': { flags: AFTER_NOLAUNCH, ls: { dbar: 'ring' }, wait: 3000, steps: dismiss, crop: [560, 852] },
  'dbar-mini': { flags: AFTER_NOLAUNCH, ls: { dbar: 'mini' }, wait: 3000, steps: dismiss, crop: [560, 852] },
  'dbar-pick': { flags: AFTER_NOLAUNCH, wait: 3000, steps: dismiss, crop: [560, 852] },
  'cart-pick': { flags: AFTER_NOLAUNCH, wait: 3000, steps: [...dismiss, ...tab(2), [`void 0`, 900]], crop: [0, 852] },
  // 5 Add on the photo
  'add-today': { flags: BEFORE, wait: 3000, steps: dismiss, crop: { el: '.pcard', above: 56, below: 20 } },
  'add-pick': { flags: AFTER_NOLAUNCH, wait: 3000, steps: [...dismiss, [click('.cs-hit:not(.cs-num)'), 450]], crop: { el: '.pcard', above: 56, below: 20 } },
  // 6 Visual polish
  'visual-today': { flags: BEFORE, wait: 3000, steps: dismiss, crop: 'full' },
  'visual-pick': { flags: AFTER_NOLAUNCH, wait: 3000, steps: dismiss, crop: 'full' },
  // 7 Tab bar
  'tabs-today': { flags: BEFORE, wait: 3000, steps: [...dismiss, ...hideBar], crop: [766, 852] },
  'tabs-flat': { flags: AFTER_NOLAUNCH, ls: { tabbar: 'flat', tablabels: 'on' }, wait: 3000, steps: [...dismiss, ...hideBar], crop: [766, 852] },
  'tabs-bubble': { flags: AFTER_NOLAUNCH, ls: { tablabels: 'on' }, wait: 3000, steps: [...dismiss, ...hideBar], crop: [766, 852] },
  'tabs-bubble-nolabels': { flags: AFTER_NOLAUNCH, wait: 3000, steps: [...dismiss, ...hideBar], crop: [766, 852] },
  // 8 Home content
  'cats-today': { flags: BEFORE, wait: 3000, steps: [...dismiss, ...scrollTo('.cat-grid')], crop: { el: '.cat-grid', above: 52, below: 12, max: 330 } },
  'cats-pick': { flags: AFTER_NOLAUNCH, wait: 3000, steps: [...dismiss, ...scrollTo('.cat-grid')], crop: { el: '.cat-grid', above: 52, below: 12, max: 330 } },
  'recipes-today': { flags: BEFORE, wait: 3000, steps: [...dismiss, ...scrollTo('.recipe')], crop: { el: '.recipe', above: 52, below: 12 } },
  'recipes-pick': { flags: AFTER_NOLAUNCH, wait: 3000, steps: [...dismiss, ...scrollTo('.recipe')], crop: { el: '.recipe', above: 52, below: 12 } },
  'banner-today': { flags: BEFORE, wait: 3000, steps: [...dismiss, ...scrollTo('.banner-wrap')], crop: { el: '.banner-wrap', above: 16, below: 16 } },
  'banner-pick': { flags: AFTER_NOLAUNCH, wait: 3000, steps: [...dismiss, ...scrollTo('.banner-wrap')], crop: { el: '.banner-wrap', above: 16, below: 16 } },
  // 9 Address sheet
  'addr-today': { flags: BEFORE, wait: 3000, steps: [...dismiss, [click('.addr'), 900]], crop: SHEET },
  'addr-pick': { flags: AFTER, wait: 3400, steps: [[click('.addr'), 900]], crop: SHEET },
  'addr-pickup': { flags: AFTER, wait: 3400, steps: [[click('.addr'), 900], [click('.as-seg button', 1), 600]], crop: SHEET },
  'addr-search': { flags: AFTER, wait: 3400, steps: [[click('.addr'), 900], [click('.as-seg button', 1), 600], ...type('ვაჟა', '.as-search input')], crop: SHEET },
  'addr-edit': { flags: AFTER, wait: 3400, steps: [[click('.addr'), 900], [click('.as-edit', 0), 500]], crop: SHEET },
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const chrome = spawn(CHROME, [
  '--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${join(tmpdir(), '2nabiji-shots')}`,
  '--hide-scrollbars', '--no-first-run', '--no-default-browser-check', 'about:blank',
], { stdio: 'ignore' })

let targets
for (let i = 0; i < 50 && !targets; i++) {
  await sleep(200)
  targets = await fetch(`http://127.0.0.1:${PORT}/json/list`).then((r) => r.json()).catch(() => null)
}
const page = targets.find((t) => t.type === 'page')
const ws = new WebSocket(page.webSocketDebuggerUrl)
await new Promise((r) => ws.addEventListener('open', r, { once: true }))
let id = 0
const pending = new Map()
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data)
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id) }
})
const send = (method, params = {}) => new Promise((res, rej) => {
  const i = ++id
  pending.set(i, (m) => (m.error ? rej(new Error(`${method}: ${m.error.message}`)) : res(m.result)))
  ws.send(JSON.stringify({ id: i, method, params }))
})
const evaluate = async (expr) => {
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || expr)
  return r.result.value
}

await send('Page.enable')
await send('Runtime.enable')
await send('Emulation.setDeviceMetricsOverride', { width: 1100, height: 1000, deviceScaleFactor: 2, mobile: false })

const want = process.argv.slice(2)
for (const [name, s] of Object.entries(SHOTS)) {
  if (want.length && !want.includes(name)) continue
  const ls = { ...BASE, ...s.ls }
  await send('Page.navigate', { url: APP + '?blank' })
  await sleep(400)
  await evaluate(`localStorage.clear();
    localStorage.setItem('2nabiji-flags', ${JSON.stringify(JSON.stringify(s.flags))});
    localStorage.setItem('2nabiji-loc', '${ls.loc}'); localStorage.setItem('2nabiji-dbar', '${ls.dbar}');
    localStorage.setItem('2nabiji-tabbar', '${ls.tabbar}'); localStorage.setItem('2nabiji-tablabels', '${ls.tablabels}');
    localStorage.setItem('2nabiji-cards', '${ls.cards}')`)
  await send('Page.navigate', { url: APP + '?shot=' + name })
  await sleep(s.wait)
  for (const [js, ms] of s.steps || []) { await evaluate(js); await sleep(ms) }
  await evaluate(`[...document.body.children].forEach((e) => { if (e.id !== 'root') e.style.visibility = 'hidden' })
    // square the screen so crops have no bezel in the corners; the page rounds them
    const st = document.createElement('style'); st.textContent = '.phone, .phone *:not(.screen-root *), .screen-root { border-radius: 0 !important; box-shadow: none !important }'; document.head.append(st)`)
  const box = await evaluate(`(() => {
    const r = document.querySelector('.screen-root').getBoundingClientRect()
    const k = r.width / 393
    const crop = ${JSON.stringify(s.crop)}
    let y0 = 0, y1 = 852
    if (Array.isArray(crop)) [y0, y1] = crop
    else if (crop && crop.el) {
      const e = document.querySelector(crop.el); const er = e.getBoundingClientRect()
      const row = e.closest('.hrow, .cat-grid, .banner-wrap') || e; const rr = row.getBoundingClientRect()
      y0 = Math.max(0, (rr.top - r.top) / k - crop.above); y1 = Math.min(852, (rr.bottom - r.top) / k + crop.below)
      if (crop.max) y1 = Math.min(y1, y0 + crop.max)
    }
    return { x: r.left, y: r.top + y0 * k, width: r.width, height: (y1 - y0) * k, k }
  })()`)
  const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 88, clip: { ...box, scale: 1 / box.k } })
  writeFileSync(join(OUT, name + '.jpg'), Buffer.from(shot.data, 'base64'))
  console.log('ok', name, Math.round(box.width / box.k), 'x', Math.round(box.height / box.k))
}

ws.close()
chrome.kill()
