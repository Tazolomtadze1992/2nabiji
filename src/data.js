// Mock data. Sizes for items whose pack was not visible in the recording (yogurt, butter, sour cream) are invented.
// Images are cropped from the reference recording and are local placeholders only.
const img = (n) => `/img/${n}.jpg`

export const products = {
  banana: { id: 'banana', name: 'ბანანი', size: '1 კგ', step: 0.5, price: 3.85, old: 4.1, img: img('p_banana') },
  potato: { id: 'potato', name: 'კარტოფილი ქართული', size: '1 კგ', step: 0.5, price: 1.1, img: img('p_potato') },
  eggsZoge: { id: 'eggsZoge', name: 'კვერცხი "ზოგე" ქათმის', size: '10 ც', price: 3.55, img: img('p_eggs_zoge') },
  lemon: { id: 'lemon', name: '100% ლიმონის წვენი "ნატახტარი"', size: '250 მლ', price: 1.95, img: img('p_lemon') },
  choco: { id: 'choco', name: 'შოკოლადის ბატონი "Nutigo"', size: '40 გ', price: 1.29, old: 1.89, img: img('p_choco') },
  waterGreen: { id: 'waterGreen', name: 'მინერალური წყალი "საირმე"', size: '1 ლ', price: 1.19, old: 1.7, img: img('p_water_green') },
  borjomi: { id: 'borjomi', name: 'მინერალური წყალი "ბორჯომი"', size: '1 ლ', price: 1.79, old: 2.3, img: img('p_borjomi') },
  ona: { id: 'ona', name: 'მარგარინი "ონა"', size: '250 გ', price: 2.1, img: img('p_ona') },
  rama: { id: 'rama', name: 'მარგარინი "ვიტამი"', size: '250 გ', price: 1.65, old: 2.1, img: img('p_rama') },
  eggsKoda: { id: 'eggsKoda', name: 'კვერცხი "კოდა" ქათმის', size: '10 ც', price: 4.59, old: 5.5, img: img('p_eggs_koda') },
  milk: { id: 'milk', name: 'რძე "ატენა" ულტრაპასტერიზებული 3.2%', size: '1 ლ', price: 2.99, old: 3.9, img: img('p_milk') },
  yogurt: { id: 'yogurt', name: 'იოგურტის პროდუქტი "ნეჟნი" 1.2%', size: '125 გ', price: 0.99, old: 1.09, img: img('p_yogurt') },
  president: { id: 'president', name: 'კარაქი "პრეზიდენტი" 82%', size: '200 გ', price: 17.8, img: img('p_president') },
  shadili: { id: 'shadili', name: 'კარაქი "შადილი" ნაღების 72.5%', size: '200 გ', price: 5.99, img: img('p_butter2') },
  arazhani: { id: 'arazhani', name: 'არაჟანი "სოფლის ნობათი" 20%', size: '400 გ', price: 3.49, old: 3.8, img: img('p_arazhani') },
}

export const all = Object.values(products)

export const discount = (p) => (p.old ? Math.round((1 - p.price / p.old) * 100) : 0)

// Money always shows two decimals so prices line up and match the cart badge, with a no-break space
// before ₾ as in Bolt Food (1.10 ₾); the space never breaks, so ₾ can't wrap onto its own line.
export const fmt = (n) => `${n.toFixed(2)} ₾`
export const fmt2 = fmt

// Delivery rules (mock): flat fee, free above a basket size.
export const DELIVERY_FEE = 3.99
export const FREE_FROM = 50

// Loose produce (p.step) is sold by weight: the cart holds kilograms, in steps of 0.5.
export const isWeighed = (p, flags) => !!(p.step && flags?.stepper)
export const stepOf = (p, flags) => (isWeighed(p, flags) ? p.step : 1)
export const qtyLabel = (p, q, flags) => (isWeighed(p, flags) ? `${+q.toFixed(2)} კგ` : `${q}`)

export const popular = ['banana', 'potato', 'eggsZoge', 'lemon', 'ona', 'milk'].map((k) => products[k])
export const sale = ['choco', 'waterGreen', 'borjomi', 'rama', 'eggsKoda', 'arazhani'].map((k) => products[k])
export const dairy = ['ona', 'rama', 'eggsKoda', 'milk', 'eggsZoge', 'yogurt', 'president', 'shadili', 'arazhani'].map((k) => products[k])
export const drinks = ['borjomi', 'waterGreen', 'lemon'].map((k) => products[k])

export const promos = [
  { id: 'p1', img: img('promo1'), border: '#ffe57a' },
  { id: 'p2', img: img('promo2'), border: '#ffb07a' },
  { id: 'p3', img: img('promo3'), border: '#d4f59a', bg: '#a1d944' },
]

export const banners = [img('banner')]

export const categories = [
  ['c1', 'ფასდაკლებები'],
  ['c2', 'ხილ-ბოსტნეული'],
  ['c3', 'სასმელი'],
  ['c4', 'ბაკალეა'],
  ['c5', 'ჩაი, ყავა და კაკაო'],
  ['c6', 'პურ-ფუნთუშეული'],
  ['c7', 'ტკბილეული და ნაყინი'],
  ['c8', 'სნექი'],
  ['c9', 'კონსერვი'],
  ['c10', 'სოსისი და ძეხვეული'],
  ['c11', 'კვერცხი და რძის ნაწარმი'],
  ['c12', 'ხორცი და ნახევარფაბრიკატები'],
  ['c13', 'სახლის მოვლა და ჰიგიენა'],
  ['c14', 'ზღვის პროდუქტები'],
  ['c15', 'ცხოველთა კვება'],
].map(([id, name]) => ({ id, name, img: img(id), img2: img(id + '_v2') })) // img2: lime frame removed, for visual polish

// img2: the dish cut off its coloured background (no ingredient strip), for visual polish
export const recipes = [
  { id: 'r1', cat: 'ცომეული', name: 'პიცა პეპერონი', mins: 60, img: img('r_pizza'), img2: img('r_pizza_v2') },
  { id: 'r2', cat: 'პასტა', name: 'პასტის სალათი', mins: 25, img: img('r_pasta'), img2: img('r_pasta_v2') },
]

// Seed cart so the badge matches the recording (7.90₾)
export const initialCart = { banana: 1, ona: 1, lemon: 1 }

export const initialRecent = ['თნვ']

// Products only seen on the category page (frame 50)
Object.assign(products, {
  vWhite: { id: 'vWhite', name: 'თეთრი ღვინის ძმარი "ნოსტალგია"', size: '500 მლ', price: 1.95, img: img('v_white') },
  vApple: { id: 'vApple', name: 'ვაშლის ძმარი "ნოსტალგია"', size: '500 მლ', price: 1.95, img: img('v_apple') },
  vOda1: { id: 'vOda1', name: 'ძმარი ღვინის "ოდა" სუფრის', size: '500 მლ', price: 1.99, img: img('v_oda1'), oos: true },
  vOda2: { id: 'vOda2', name: 'ძმარი ღვინის "ოდა" ნატურალური', size: '500 მლ', price: 2.65, img: img('v_oda2'), oos: true },
  vGemo: { id: 'vGemo', name: 'ძმარი ვაშლის "გემო"', size: '500 მლ', price: 2.49, img: img('v_gemo'), oos: true },
})
all.push(products.vWhite, products.vApple, products.vOda1, products.vOda2, products.vGemo)

const P = (...ks) => ks.map((k) => products[k])

// Sub-tabs per category. Tabs without mock products show an empty state.
export const categoryTabs = {
  c1: [['ყველა', all.filter((p) => p.old)]],
  c2: [['ხილი', P('banana')], ['ბოსტნეული', P('potato')], ['მწვანილი', []]],
  c3: [['მინერალური წყალი', P('borjomi', 'waterGreen')], ['წვენი', P('lemon')], ['გაზიანი სასმელი', []]],
  c4: [['ძმარი', P('lemon', 'vWhite', 'vApple', 'vOda1', 'vOda2', 'vGemo')], ['შაქარი', []], ['მარილი', []], ['მაკარონი', []], ['მარცვლეული', []]],
  c7: [['შოკოლადი', P('choco')], ['ნაყინი', []]],
  c11: [
    ['კვერცხი', P('eggsZoge', 'eggsKoda')],
    ['რძე', P('milk')],
    ['კარაქი და მარგარინი', P('president', 'shadili', 'ona', 'rama')],
    ['იოგურტი და არაჟანი', P('yogurt', 'arazhani')],
  ],
}
export const tabsFor = (catId) => categoryTabs[catId] || [['ყველა', []]]
export const catById = (id) => categories.find((c) => c.id === id)
// The category a product lives in (not the discounts list, which mixes everything). For "see more" under short results.
export const catOfProduct = (p) => {
  const hit = Object.entries(categoryTabs).find(([id, tabs]) => id !== 'c1' && tabs.some(([, ps]) => ps.includes(p)))
  return hit ? catById(hit[0]) : null
}

/* Address sheet (visual polish). Mock places: the saved address, where the phone is now (the mismatch),
   addresses the search can find, and stores for pickup. Streets, distances and hours are invented.
   ka = the Georgian spelling, so a search in either script finds the place. */
export const PLACES = {
  home: { id: 'home', street: '8 Zurab Avalishvili St', city: "T'bilisi, Georgia", ka: 'ზურაბ ავალიშვილის ქ. 8' },
  work: { id: 'work', street: '27 Pekini Ave', city: "Vake, T'bilisi", ka: 'პეკინის გამზ. 27' },
  here: { id: 'here', street: '45 Vazha-Pshavela Ave', city: "Saburtalo, T'bilisi", ka: 'ვაჟა-ფშაველას გამზ. 45' },
}
export const ADDRESS_SEARCH = [
  { id: 'a1', street: '14 Merab Kostava St', city: "Vake, T'bilisi", ka: 'მერაბ კოსტავას ქ. 14' },
  { id: 'a2', street: '22 Paliashvili St', city: "Vake, T'bilisi", ka: 'ფალიაშვილის ქ. 22' },
  { id: 'a3', street: '7 Abashidze St', city: "Vake, T'bilisi", ka: 'აბაშიძის ქ. 7' },
  { id: 'a4', street: '31 Tamarashvili St', city: "Saburtalo, T'bilisi", ka: 'თამარაშვილის ქ. 31' },
  { id: 'a5', street: '2 Kazbegi Ave', city: "Saburtalo, T'bilisi", ka: 'ყაზბეგის გამზ. 2' },
  { id: 'a6', street: '56 Agmashenebeli Ave', city: "Chughureti, T'bilisi", ka: 'აღმაშენებლის გამზ. 56' },
  { id: 'a7', street: '10 Rustaveli Ave', city: "Mtatsminda, T'bilisi", ka: 'რუსთაველის გამზ. 10' },
  { id: 'a8', street: '120 Tsereteli Ave', city: "Didube, T'bilisi", ka: 'წერეთლის გამზ. 120' },
]
// Nearest first. 2 Nabiji has dozens of stores in Tbilisi; twelve are enough to need the search.
export const STORES = [
  { id: 's1', street: '47 Vazha-Pshavela Ave', ka: 'ვაჟა-ფშაველას გამზ. 47', dist: '200 მ', hours: 'ღიაა 00:00-მდე' },
  { id: 's2', street: '12 Pekini Ave', ka: 'პეკინის გამზ. 12', dist: '1.1 კმ', hours: 'ღიაა 23:00-მდე' },
  { id: 's3', street: '3 Ilia Chavchavadze Ave', ka: 'ილია ჭავჭავაძის გამზ. 3', dist: '2.4 კმ', hours: '24/7' },
  { id: 's4', street: '21 Merab Kostava St', ka: 'მერაბ კოსტავას ქ. 21', dist: '2.9 კმ', hours: 'ღიაა 23:00-მდე' },
  { id: 's5', street: '9 Abashidze St', ka: 'აბაშიძის ქ. 9', dist: '3.3 კმ', hours: 'ღიაა 00:00-მდე' },
  { id: 's6', street: '5 Rustaveli Ave', ka: 'რუსთაველის გამზ. 5', dist: '3.6 კმ', hours: '24/7' },
  { id: 's7', street: '18 Kazbegi Ave', ka: 'ყაზბეგის გამზ. 18', dist: '4.1 კმ', hours: 'ღიაა 23:00-მდე' },
  { id: 's8', street: '64 Tsereteli Ave', ka: 'წერეთლის გამზ. 64', dist: '4.8 კმ', hours: 'ღიაა 00:00-მდე' },
  { id: 's9', street: '33 Tamarashvili St', ka: 'თამარაშვილის ქ. 33', dist: '5.2 კმ', hours: 'ღიაა 23:00-მდე' },
  { id: 's10', street: '77 Agmashenebeli Ave', ka: 'აღმაშენებლის გამზ. 77', dist: '6.4 კმ', hours: '24/7' },
  { id: 's11', street: '4 Khizanishvili St', ka: 'ხიზანიშვილის ქ. 4', dist: '8.3 კმ', hours: 'ღიაა 23:00-მდე' },
  { id: 's12', street: '12 Guramishvili Ave', ka: 'გურამიშვილის გამზ. 12', dist: '9.0 კმ', hours: 'ღიაა 00:00-მდე' },
]
export const placeById = (id) => PLACES[id] || ADDRESS_SEARCH.find((a) => a.id === id)
// What the header shows for the current choice: { mode: 'delivery' | 'pickup', id }
export const placeLabel = (place) => {
  if (place?.mode === 'pickup') {
    const s = STORES.find((x) => x.id === place.id) || STORES[0]
    return { street: s.street, kind: 'ჩემით წაღება', detail: s.dist }
  }
  return { street: (placeById(place?.id) || PLACES.home).street, kind: 'მიტანა', detail: '34 წუთი' }
}
