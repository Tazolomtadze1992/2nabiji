import '../profile.css'

const st = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' }
const Svg = ({ children, size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">{children}</svg>
)

const IcPerson = () => (
  <Svg><circle cx="12" cy="7.6" r="3.9" {...st} /><path d="M4.6 20.4v-1.3a4.4 4.4 0 0 1 4.4-4.4h6a4.4 4.4 0 0 1 4.4 4.4v1.3" {...st} /></Svg>
)
const IcCart = () => (
  <Svg>
    <path d="M2.6 3.6h2.5l1.9 11.2h11.4l1.9-8.1H5.7" {...st} />
    <circle cx="8.3" cy="19.3" r="1.15" fill="currentColor" /><circle cx="16.9" cy="19.3" r="1.15" fill="currentColor" />
  </Svg>
)
const IcCard = () => (
  <Svg><rect x="2.6" y="5.2" width="18.8" height="13.6" rx="2.4" {...st} /><path d="M2.6 9.6h18.8M6.2 14.6h4.4" {...st} /></Svg>
)
const IcPin = () => (
  <Svg><path d="M12 21.4s-7-6.1-7-11.3a7 7 0 0 1 14 0c0 5.2-7 11.3-7 11.3z" {...st} /><circle cx="12" cy="10" r="2.6" {...st} /></Svg>
)
const IcSms = () => (
  <Svg><path d="M6.4 4.4h11.2a2.8 2.8 0 0 1 2.8 2.8v7.4a2.8 2.8 0 0 1-2.8 2.8H9.4l-4.8 3.4V7.2a2.8 2.8 0 0 1 1.8-2.8z" {...st} /><path d="M8.6 9.2h6.8M8.6 12.8h4.2" {...st} /></Svg>
)
const IcGlobe = () => (
  <Svg><circle cx="12" cy="12" r="8.6" {...st} /><path d="M3.4 12h17.2M12 3.4c2.4 2.4 3.6 5.2 3.6 8.6s-1.200 6.200-3.600 8.600c-2.400-2.400-3.600-5.200-3.600-8.600s1.200-6.200 3.600-8.600z" {...st} /></Svg>
)
const IcLogout = () => (
  <Svg><path d="M14.6 4.4h3a2 2 0 0 1 2 2v11.200a2 2 0 0 1-2 2h-3M10.400 8l-4 4 4 4M6.600 12h9" {...st} /></Svg>
)
const Chevron = () => (
  <svg className="pf-chev" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M9 5.500l6.500 6.500-6.500 6.500" {...st} strokeWidth="2" />
  </svg>
)

function Row({ icon, label, value, onClick, danger, chevron = true }) {
  return (
    <button type="button" className={'pf-row' + (danger ? ' pf-danger' : '')} onClick={onClick}>
      <span className="pf-row-ic">{icon}</span>
      <span className="pf-row-label">{label}</span>
      {value && <span className="pf-row-value">{value}</span>}
      {chevron && <Chevron />}
    </button>
  )
}

export default function Profile({ onOpenZoge, onOpenAddresses, onOpenLoyalty }) {
  return (
    <div className="screen">
      <div className="scroll">
        <header className="pf-head">
          <img className="pf-logo" src="/img/logo.jpg" alt="2 ნაბიჯი" />
          <h1 className="pf-title">პროფილი</h1>
        </header>

        <div className="pf-body">
          <div className="pf-promo pf-loyalty">
            <img className="pf-promo-ic" src="/img/gift_green.jpg" alt="" />
            <div className="pf-promo-text">
              <b>გაიაქტიურე</b>
              <span>ლოიალური 2X2 ბარათი</span>
            </div>
            <button type="button" className="pf-start" onClick={onOpenLoyalty}>დაწყება</button>
          </div>

          <h2 className="pf-label">ᲩᲔᲛᲘ ᲞᲠᲝᲤᲘᲚᲘ</h2>
          <div className="pf-card">
            <Row icon={<IcPerson />} label="პერსონალური ინფორმაცია" />
            <Row icon={<IcCart />} label="შეკვეთები და ჩეკები" />
            <Row icon={<IcCard />} label="ჩემი ბარათები" />
            <Row icon={<IcPin />} label="მისამართები" onClick={onOpenAddresses} />
            <Row icon={<img src="/img/zoge_badge.jpg" alt="" />} label="ზოგე+" onClick={onOpenZoge} />
          </div>

          <button type="button" className="pf-promo pf-invite">
            <img className="pf-promo-ic" src="/img/gift_yellow.jpg" alt="" />
            <div className="pf-promo-text">
              <b>მოიწვიე მეგობარი</b>
              <span>მიიღე +5 ₾ ბონუსი</span>
            </div>
            <Chevron />
          </button>

          <h2 className="pf-label">ᲞᲐᲠᲐᲛᲔᲢᲠᲔᲑᲘ</h2>
          <div className="pf-card">
            <Row icon={<IcSms />} label="სმს შეტყობინებები" value="გამორთულია" />
            <Row icon={<IcGlobe />} label="ენა" value="ქართული" />
            <Row icon={<IcLogout />} label="გასვლა" danger chevron={false} />
          </div>
        </div>
      </div>
    </div>
  )
}
