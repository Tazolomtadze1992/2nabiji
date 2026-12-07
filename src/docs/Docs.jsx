import { useEffect } from 'react'
import './docs.css'

// Pages load if present, so the shell runs while one is still being written.
const mods = import.meta.glob('./{System,Decisions}.jsx', { eager: true })
const Soon = () => <p className="docs-lead">Coming soon.</p>
const PAGES = { system: mods['./System.jsx']?.default ?? Soon, decisions: mods['./Decisions.jsx']?.default ?? Soon }

/* Two local pages beside the prototype: the decision log and the design system. Not for publishing (their brand). */
export default function Docs({ route, sub = '' }) {
  const Page = PAGES[route] ?? PAGES.decisions
  useEffect(() => { window.scrollTo(0, 0) }, [route, sub])
  return (
    <div className="docs">
      <nav className="docs-nav">
        <a className="docs-back" href="#">← Prototype</a>
        <div className="docs-tabs" role="tablist">
          <a role="tab" aria-selected={route === 'decisions'} className={route === 'decisions' ? 'on' : ''} href="#decisions">Decisions</a>
          <a role="tab" aria-selected={route === 'system'} className={route === 'system' ? 'on' : ''} href="#system">Design system</a>
        </div>
      </nav>
      <main className={`docs-main docs-${route}`}><Page sub={sub} /></main>
    </div>
  )
}
