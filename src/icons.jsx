const s = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round' }

export const Scooter = (p) => (
  <svg width="22" height="22" viewBox="0 0 24 24" {...p}>
    <g fill="currentColor">
      <rect x="9" y="6" width="7" height="6" rx="1.2" />
      <path d="M4 13.5c0-1.4 1.1-2.5 2.5-2.5H11l1.2 3.6H17l-1.6-6.1h2.1l2.1 6.6c.7.5 1.2 1.3 1.2 2.3H4v-3.9z" />
      <circle cx="7" cy="18" r="2.4" />
      <circle cx="18" cy="18" r="2.4" />
    </g>
    <circle cx="7" cy="18" r="1" fill="#f2f2f4" />
    <circle cx="18" cy="18" r="1" fill="#f2f2f4" />
  </svg>
)

export const ChevronDown = (p) => (
  <svg width="16" height="16" viewBox="0 0 24 24" {...p}>
    <path d="M6 9l6 6 6-6" {...s} strokeWidth="2.2" />
  </svg>
)

export const Chat = (p) => (
  <svg width="22" height="22" viewBox="0 0 24 24" {...p}>
    <path d="M12 3.5a8.5 8.5 0 0 0-7.4 12.7L3.5 20.5l4.4-1.1A8.5 8.5 0 1 0 12 3.5z" {...s} strokeWidth="1.7" />
    <circle cx="8.3" cy="12" r="1.15" fill="currentColor" />
    <circle cx="12" cy="12" r="1.15" fill="currentColor" />
    <circle cx="15.7" cy="12" r="1.15" fill="currentColor" />
  </svg>
)

export const Home = ({ active, ...p }) => (
  <svg width="26" height="26" viewBox="0 0 24 24" {...p}>
    {active ? (
      <path d="M3 10.6 12 3l9 7.6V21h-6.2v-6.3H9.2V21H3V10.6z" fill="currentColor" />
    ) : (
      <path d="M3.8 10.9 12 4l8.2 6.9V20.2h-5.4v-5.9H9.2v5.9H3.8z" {...s} strokeWidth="1.6" />
    )}
  </svg>
)

export const Search = ({ active, size = 26, ...p }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...p}>
    {active && <circle cx="10.8" cy="10.8" r="5.2" fill="currentColor" opacity=".25" />}
    <circle cx="10.8" cy="10.8" r="6.8" {...s} strokeWidth={active ? 2.1 : 1.7} />
    <path d="M15.8 15.8 20.5 20.5" {...s} strokeWidth={active ? 2.1 : 1.7} />
  </svg>
)

// Active: same treatment as Search (heavier stroke, light inner fill), so every tab has an active state.
export const Cart = ({ active, ...p }) => (
  <svg width="26" height="26" viewBox="0 0 24 24" {...p}>
    {active && <path d="M7 7.2h13.8l-2 7.4H8.6z" fill="currentColor" opacity=".25" />}
    <path d="M2.8 4h2.6l2.3 10.6h10.1l2-7.4H7" {...s} strokeWidth={active ? 2.1 : 1.6} />
    <circle cx="9" cy="19" r="1.4" {...s} strokeWidth={active ? 2.1 : 1.6} />
    <circle cx="16.6" cy="19" r="1.4" {...s} strokeWidth={active ? 2.1 : 1.6} />
  </svg>
)

export const Heart = ({ active, ...p }) => (
  <svg width="26" height="26" viewBox="0 0 24 24" {...p}>
    <path
      d="M12 20s-7.8-4.7-7.8-10.3A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.8 2.5C19.8 15.3 12 20 12 20z"
      {...s}
      fill={active ? 'currentColor' : 'none'}
      strokeWidth="1.6"
    />
  </svg>
)

export const User = ({ active, ...p }) => (
  <svg width="26" height="26" viewBox="0 0 24 24" {...p}>
    <circle cx="12" cy="12" r="8.6" {...s} strokeWidth={active ? 2 : 1.6} />
    <circle cx="12" cy="10.2" r="2.9" {...s} strokeWidth={active ? 2 : 1.6} />
    <path d="M6.6 18.2c1.2-2 3.1-3 5.4-3s4.2 1 5.4 3" {...s} strokeWidth={active ? 2 : 1.6} />
  </svg>
)

// Solid tab icons for the Bubble tab bar: one 24 grid, ~18 unit glyphs, so all five carry the same optical weight.
// State is colour only (the pill is the active signal), so there is no `active` variant to drift apart.
const solid = { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'currentColor' }

// User's icon (bubble tab bar, active).
export const HomeSolid = (p) => (
  <svg {...solid} {...p}>
    <path d="M13.9755 2.39974C12.8444 1.41005 11.1556 1.41005 10.0245 2.39974L4.02449 7.64974C3.37344 8.21941 3 9.04238 3 9.90747V17.9999C3 19.6568 4.34315 20.9999 6 20.9999H8C9.10457 20.9999 10 20.1045 10 18.9999V15.9999C10 14.8954 10.8954 13.9999 12 13.9999C13.1046 13.9999 14 14.8954 14 15.9999V18.9999C14 20.1045 14.8954 20.9999 16 20.9999H18C19.6569 20.9999 21 19.6568 21 17.9999V9.90747C21 9.04238 20.6266 8.21941 19.9755 7.64974L13.9755 2.39974Z" />
  </svg>
)

// User's icon (bubble tab bar, active): a filled lens inside the ring.
export const SearchSolid = (p) => (
  <svg {...solid} {...p}>
    <path d="M11 15C13.2091 15 15 13.2091 15 11C15 8.79086 13.2091 7 11 7C8.79086 7 7 8.79086 7 11C7 13.2091 8.79086 15 11 15Z" />
    <path fillRule="evenodd" clipRule="evenodd" d="M11 5C7.68629 5 5 7.68629 5 11C5 14.3137 7.68629 17 11 17C14.3137 17 17 14.3137 17 11C17 7.68629 14.3137 5 11 5ZM3 11C3 6.58172 6.58172 3 11 3C15.4183 3 19 6.58172 19 11C19 12.8487 18.3729 14.551 17.3199 15.9056L20.7071 19.2929C21.0976 19.6834 21.0976 20.3166 20.7071 20.7071C20.3166 21.0976 19.6834 21.0976 19.2929 20.7071L15.9056 17.3199C14.551 18.3729 12.8487 19 11 19C6.58172 19 3 15.4183 3 11Z" />
  </svg>
)

// User's icon (bubble tab bar, active).
export const CartSolid = (p) => (
  <svg {...solid} {...p}>
    <path d="M2 2C1.44772 2 1 2.44772 1 3C1 3.55228 1.44772 4 2 4H2.72931C2.97373 4 3.18232 4.17671 3.22251 4.4178L4.73507 13.4932C4.97617 14.9398 6.22774 16 7.69425 16H17.8514C19.2875 16 20.5222 14.9823 20.7963 13.5726L21.8843 7.97717C22.1844 6.43391 21.0024 5 19.4302 5H5.34713L5.19529 4.089C4.99438 2.88353 3.95141 2 2.72931 2H2Z" />
    <path d="M8 17C6.89543 17 6 17.8954 6 19C6 20.1046 6.89543 21 8 21C9.10457 21 10 20.1046 10 19C10 17.8954 9.10457 17 8 17Z" />
    <path d="M17 17C15.8954 17 15 17.8954 15 19C15 20.1046 15.8954 21 17 21C18.1046 21 19 20.1046 19 19C19 17.8954 18.1046 17 17 17Z" />
  </svg>
)

// User's icon (bubble tab bar).
export const HeartSolid = (p) => (
  <svg {...solid} {...p}>
    <path d="M12.4894 21.3725C21.0173 16.5927 23.1154 10.9028 21.5112 6.90294C20.7324 4.96087 19.0977 3.56916 17.1696 3.13926C15.4721 2.76077 13.617 3.14222 12.0004 4.42553C10.3838 3.14222 8.52876 2.76077 6.83124 3.13927C4.90318 3.56917 3.26845 4.96089 2.48959 6.90295C0.885443 10.9029 2.98361 16.5927 11.5115 21.3725C11.8153 21.5428 12.1857 21.5428 12.4894 21.3725Z" />
  </svg>
)

// User's icon (bubble tab bar).
export const UserSolid = (p) => (
  <svg {...solid} {...p}>
    <path d="M12 2C9.51472 2 7.5 4.01472 7.5 6.5C7.5 8.98528 9.51472 11 12 11C14.4853 11 16.5 8.98528 16.5 6.5C16.5 4.01472 14.4853 2 12 2Z" />
    <path d="M12.0015 12C8.16958 12 5.23686 14.2962 4.04605 17.516C3.70562 18.4365 3.93869 19.3438 4.47985 19.9887C5.00722 20.6172 5.82133 21 6.69832 21H17.3046C18.1816 21 18.9957 20.6172 19.5231 19.9887C20.0643 19.3438 20.2973 18.4365 19.9569 17.516C18.7661 14.2962 15.8334 12 12.0015 12Z" />
  </svg>
)

export const Plus = (p) => (
  <svg width="18" height="18" viewBox="0 0 24 24" {...p}>
    <path d="M12 5v14M5 12h14" {...s} strokeWidth="2.4" />
  </svg>
)

export const Minus = (p) => (
  <svg width="18" height="18" viewBox="0 0 24 24" {...p}>
    <path d="M5 12h14" {...s} strokeWidth="2.4" />
  </svg>
)

export const Clock = (p) => (
  <svg width="20" height="20" viewBox="0 0 24 24" {...p}>
    <circle cx="12" cy="12" r="8.5" {...s} strokeWidth="1.7" />
    <path d="M12 7.5V12l3 2" {...s} strokeWidth="1.7" />
  </svg>
)

export const Close = (p) => (
  <svg width="20" height="20" viewBox="0 0 24 24" {...p}>
    <path d="M6 6l12 12M18 6 6 18" {...s} strokeWidth="1.8" />
  </svg>
)

// The sheet's X (user's icon): round caps, stroke 2. currentColor, so CSS sets the colour.
export const CloseRound = ({ strokeWidth = 2, ...p }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" {...p}>
    <path d="M6.5 6.5L17.5 17.5M17.5 6.5L6.5 17.5" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
  </svg>
)
// Location pin for the After design (user's icon): stroke 2, round joins. Today's screens keep Pin.
export const PinRound = (p) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" {...p}>
    <path d="M14.4978 10C14.4978 11.3807 13.3785 12.5 11.9978 12.5C10.6171 12.5 9.4978 11.3807 9.4978 10C9.4978 8.61929 10.6171 7.5 11.9978 7.5C13.3785 7.5 14.4978 8.61929 14.4978 10Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    <path d="M19 10C19 14.3705 15.1142 18.3347 13.1329 20.0719C12.4764 20.6475 11.5236 20.6475 10.8671 20.0719C8.88581 18.3347 5 14.3705 5 10C5 6.13401 8.13401 3 12 3C15.866 3 19 6.13401 19 10Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
  </svg>
)
// Chat for the After header (user's icon). Today's header keeps Chat.
export const ChatRound = (p) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...p}>
    <path d="M21.5 12C21.5 7 17.8056 4 12 4C6.19444 4 2.5 7 2.5 12C2.5 13.2943 3.39422 15.4896 3.53656 15.8309C3.54957 15.862 3.56246 15.8905 3.57409 15.9222C3.67156 16.188 4.06312 17.5822 2.5 19.6439C4.61111 20.6439 6.8531 19 6.8531 19C8.40425 19.8154 10.2499 20 12 20C17.8056 20 21.5 17 21.5 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="square" strokeLinejoin="round" />
    <path d="M6.625 12C6.625 12.4832 7.01675 12.875 7.5 12.875C7.98325 12.875 8.375 12.4832 8.375 12C8.375 11.5168 7.98325 11.125 7.5 11.125C7.01675 11.125 6.625 11.5168 6.625 12ZM11.125 12C11.125 12.4832 11.5168 12.875 12 12.875C12.4832 12.875 12.875 12.4832 12.875 12C12.875 11.5168 12.4832 11.125 12 11.125C11.5168 11.125 11.125 11.5168 11.125 12ZM15.625 12C15.625 12.4832 16.0168 12.875 16.5 12.875C16.9832 12.875 17.375 12.4832 17.375 12C17.375 11.5168 16.9832 11.125 16.5 11.125C16.0168 11.125 15.625 11.5168 15.625 12Z" fill="currentColor" stroke="currentColor" strokeWidth=".75" strokeLinecap="square" />
  </svg>
)
// Edit (user's icon): a pencil over an open square, stroke 2.
export const EditRound = (p) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" {...p}>
    <path d="M11 4H7.2C6.0799 4 5.51984 4 5.09202 4.21799C4.71569 4.40973 4.40973 4.71569 4.21799 5.09202C4 5.51984 4 6.0799 4 7.2V16.8C4 17.9201 4 18.4802 4.21799 18.908C4.40973 19.2843 4.71569 19.5903 5.09202 19.782C5.51984 20 6.0799 20 7.2 20H16.8C17.9201 20 18.4802 20 18.908 19.782C19.2843 19.5903 19.5903 19.2843 19.782 18.908C20 18.4802 20 17.9201 20 16.8V13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M9 14.9999V12.4142C9 12.1489 9.10536 11.8946 9.29289 11.707L17.3358 3.66416C18.1168 2.88311 19.3832 2.88311 20.1642 3.66416L20.3358 3.83573C21.1168 4.61678 21.1168 5.88311 20.3358 6.66416L12.2929 14.707C12.1054 14.8946 11.851 14.9999 11.5858 14.9999H9Z" stroke="currentColor" strokeWidth="2" strokeLinecap="square" strokeLinejoin="round" />
  </svg>
)
export const Trash = (p) => (
  <svg width="20" height="20" viewBox="0 0 24 24" {...p}>
    <path d="M4.5 6.5h15M9.5 6.5V4.8h5v1.7M6.5 6.5l.9 12.3c.1.9.8 1.5 1.6 1.5h6c.9 0 1.6-.6 1.6-1.5l.9-12.3M10 10.5v6M14 10.5v6" {...s} strokeWidth="1.7" />
  </svg>
)

export const Back = (p) => (
  <svg width="20" height="20" viewBox="0 0 24 24" {...p}>
    <path d="M19 12H5M11 6l-6 6 6 6" {...s} strokeWidth="1.8" />
  </svg>
)

export const StatusIcons = ({ color = '#000' }) => (
  <svg width="68" height="13" viewBox="0 0 68 13" fill={color}>
    <rect x="0" y="8" width="3" height="4" rx=".7" />
    <rect x="4.6" y="6" width="3" height="6" rx=".7" />
    <rect x="9.2" y="3.6" width="3" height="8.4" rx=".7" opacity=".35" />
    <rect x="13.8" y="1" width="3" height="11" rx=".7" opacity=".35" />
    <path d="M30 2.3c2.4 0 4.6.9 6.3 2.4l1.1-1.2A10.6 10.6 0 0 0 30 .6c-2.8 0-5.4 1.1-7.4 2.9l1.1 1.2A9 9 0 0 1 30 2.3zm0 3.4c1.5 0 2.8.5 3.9 1.4l1.1-1.2A7.6 7.6 0 0 0 30 4c-1.9 0-3.6.7-5 1.9l1.1 1.2c1.1-.9 2.4-1.4 3.9-1.4zm0 3.3c.6 0 1.2.2 1.6.6L30 11.4l-1.6-1.8c.4-.4 1-.6 1.6-.6z" />
    <rect x="43" y="1" width="22" height="11" rx="3.2" fill="none" stroke={color} strokeOpacity=".4" />
    <rect x="45" y="3" width="18" height="7" rx="1.8" />
    <path d="M66.2 4.6v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2z" opacity=".45" />
  </svg>
)

export const Pin = (p) => (
  <svg width="24" height="24" viewBox="0 0 24 24" {...p}>
    <path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z" {...s} strokeWidth="1.9" />
    <circle cx="12" cy="10" r="2.3" {...s} strokeWidth="1.9" />
  </svg>
)

export const Store = (p) => (
  <svg width="22" height="22" viewBox="0 0 24 24" {...p}>
    <path d="M4 9.5V20h16V9.5" {...s} strokeWidth="1.8" />
    <path d="M3 9.5 4.6 4h14.8L21 9.5z" fill="currentColor" />
    <path d="M3 9.5h18" {...s} strokeWidth="1.8" />
    <rect x="7" y="13" width="10" height="3" rx=".5" fill="currentColor" />
  </svg>
)

export const ChevronRight = (p) => (
  <svg width="18" height="18" viewBox="0 0 24 24" {...p}>
    <path d="M9 6l6 6-6 6" {...s} strokeWidth="2" />
  </svg>
)

export const Alert = (p) => (
  <svg width="24" height="24" viewBox="0 0 24 24" {...p}>
    <circle cx="12" cy="12" r="9" {...s} strokeWidth="2" />
    <path d="M12 7.5v5.5" {...s} strokeWidth="2.2" />
    <circle cx="12" cy="16.4" r="1.25" fill="currentColor" />
  </svg>
)

export const Check = (p) => (
  <svg width="24" height="24" viewBox="0 0 24 24" {...p}>
    <path d="M5 12.5l4.5 4.5L19 7.5" {...s} strokeWidth="2.4" />
  </svg>
)

// Outline set for the address sheet (visual polish), same 1.9 stroke as Pin
// Current location (user's icon): stroke 2, round caps and joins.
export const Navigate = (p) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" {...p}>
    <path d="M13.1282 21.1524C13.3813 22.1224 14.7454 22.1581 15.0489 21.2027L20.1669 5.09042C20.4124 4.31745 19.6841 3.58908 18.9111 3.83461L2.79884 8.95262C1.84336 9.25613 1.8791 10.6203 2.84916 10.8733L10.4343 12.852C10.7846 12.9434 11.0581 13.217 11.1495 13.5672L13.1282 21.1524Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export const StoreLine = (p) => (
  <svg width="20" height="20" viewBox="0 0 24 24" {...p}>
    <path d="M4.5 10.5V20h15v-9.5" {...s} strokeWidth="1.9" />
    <path d="M3.5 10.5 5 4.5h14l1.5 6z" {...s} strokeWidth="1.9" />
    <path d="M10 20v-5h4v5" {...s} strokeWidth="1.9" />
  </svg>
)

// Checkout (After): promo ticket, bank card, Apple logo for the Apple Pay button. Stroke 2 like the other After icons.
export const Ticket = (p) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...p}>
    <path d="M3 8.5V7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v1.5a2.5 2.5 0 0 0 0 5V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3.5a2.5 2.5 0 0 0 0-5Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    <path d="M14 5v14" stroke="currentColor" strokeWidth="2" strokeDasharray="2 2.5" />
  </svg>
)
export const CardIc = (p) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...p}>
    <rect x="3" y="5.5" width="18" height="13" rx="2.5" stroke="currentColor" strokeWidth="2" />
    <path d="M3 10h18M7 14.5h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
)
export const Apple = (p) => (
  <svg width="20" height="20" viewBox="0 0 24 24" {...p}>
    <path fill="currentColor" d="M16.6 12.7c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8s2 .8 3.4.8c1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9-.1 0-2.7-1-2.7-4.1ZM14.1 5.1c.7-.9 1.2-2 1.1-3.1-1 0-2.2.7-2.9 1.5-.6.7-1.2 1.9-1 3 1.1.1 2.2-.6 2.8-1.4Z" />
  </svg>
)
// Checkout (After): leave at the door. Stroke 2 like the other After icons.
export const Door = (p) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...p}>
    <path d="M6 21V4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21M3.5 21h17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="14.5" cy="12.5" r="1.25" fill="currentColor" />
  </svg>
)
