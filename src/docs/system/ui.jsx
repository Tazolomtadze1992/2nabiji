import { AppCtx } from '../../ctx'
import { useSandbox } from './sandbox'

const TAGS = { decided: 'Decided', proposed: 'Proposed', used: 'In use' }
export const Tag = ({ status }) => <span className="ds-tag" data-status={status}>{TAGS[status]}</span>

export function PageHead({ crumb, title, children }) {
  return (
    <header className="ds-head">
      {crumb && <p className="ds-crumb"><a href={crumb.href}>{crumb.label}</a></p>}
      <h1>{title}</h1>
      <p className="docs-lead">{children}</p>
    </header>
  )
}

export function Section({ title, tag, note, children }) {
  return (
    <section className="ds-section">
      <h2>{title}{tag && <Tag status={tag} />}</h2>
      {note && <p className="ds-note">{note}</p>}
      {children}
    </section>
  )
}

/* The prototype's own markup, drawn by index.css and visual.css. .screen-root is the phone screen in the app;
   system.css turns it into a plain block here. phone = the phone's logical width (393). */
export function Live({ className = '', phone, style, children, ...rest }) {
  return (
    <div className={`ds-live screen-root v2 ${phone ? 'ds-phone' : ''} ${className}`} style={style} {...rest}>
      {children}
    </div>
  )
}

// Live plus a local cart, for components that read useApp().
export function Sandbox({ cart, children, ...rest }) {
  const ctx = useSandbox(cart)
  return (
    <AppCtx.Provider value={ctx}>
      <Live {...rest}>{children}</Live>
    </AppCtx.Provider>
  )
}

// A row of buttons that picks one option. Docs chrome, not part of the app.
export function Pick({ label, value, options, onChange }) {
  return (
    <div className="ds-pick" role="group" aria-label={label}>
      <span>{label}</span>
      {options.map(([v, text]) => (
        <button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)}>{text}</button>
      ))}
    </div>
  )
}

export function Practices({ items }) {
  return (
    <ul className="ds-practices">
      {items.map(([status, text]) => (
        <li key={text}><Tag status={status} /><span>{text}</span></li>
      ))}
    </ul>
  )
}

// A preview with a caption under it.
export const Shot = ({ label, children }) => (
  <figure className="ds-shot">{children}<figcaption>{label}</figcaption></figure>
)
