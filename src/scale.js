import { useEffect, useState } from 'react'

// Outer size of the phone incl. bezel, in CSS px at scale 1. The screen inside is 393×852 pt (iPhone 16).
const W = 417, H = 876
// The iPhone 16 screen is 852 pt tall at 3 px/pt and 460 ppi: 852 × 3 / 460 ≈ 5.56 in.
const SCREEN_IN = (852 * 3) / 460

// CSS px per physical inch for Mac built-in displays at their default "looks like" resolution.
// Browsers can't measure physical size, so we look it up from the screen size the OS reports.
const MAC_DISPLAYS = {
  '1728x1117': 16.2, // MacBook Pro 16"
  '1512x982': 14.2,  // MacBook Pro 14"
  '1470x956': 13.6,  // MacBook Air 13" (M2 and later)
  '1710x1112': 15.3, // MacBook Air 15"
  '1440x900': 13.3,  // MacBook Air / Pro 13" (older)
  '1536x960': 15.4,  // MacBook Pro 15" (older)
}
function cssPerInch() {
  const w = screen.width, h = screen.height
  const diag = MAC_DISPLAYS[`${w}x${h}`] || MAC_DISPLAYS[`${h}x${w}`]
  // Unknown or external display: assume a typical laptop (~127 CSS px per inch).
  return diag ? Math.hypot(w, h) / diag : 127
}

// Scale at which the phone's screen is the same physical size as a real iPhone 16.
const real = () => (SCREEN_IN * cssPerInch()) / 852

export function usePhoneScale() {
  const calc = () => Math.min(real(), (window.innerHeight - 70) / H, (window.innerWidth - 32) / W)
  const [s, setS] = useState(calc)
  useEffect(() => {
    const on = () => setS(calc())
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return s
}

// Pointer deltas arrive in screen px; content inside the scaled phone moves in local px.
export const localScale = (el) => (el.offsetWidth ? el.getBoundingClientRect().width / el.offsetWidth : 1)
