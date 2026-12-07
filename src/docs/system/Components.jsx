import { components, componentBySlug } from './registry'
import { PageHead, Section, Practices } from './ui'

export function ComponentsIndex() {
  return (
    <>
      <PageHead title="Components">
        {components.length} components, one page each: what it is, its spec, its states, and the rules it follows.
      </PageHead>
      <ul className="ds-index">
        {components.map((c) => (
          <li key={c.slug}>
            <a href={`#system/components/${c.slug}`}>{c.title}</a>
            <span>{c.line}</span>
            <small>{c.usedIn.join(', ')}</small>
          </li>
        ))}
      </ul>
    </>
  )
}

// One template for every component: title, one line, spec, live states, practices, used in.
export function ComponentPage({ slug }) {
  const c = componentBySlug(slug)
  if (!c) {
    return <PageHead crumb={{ href: '#system/components', label: 'Components' }} title="Not found">There is no component called "{slug}".</PageHead>
  }
  const { Preview } = c
  return (
    <>
      <PageHead crumb={{ href: '#system/components', label: 'Components' }} title={c.title}>{c.line}</PageHead>
      <dl className="ds-spec">
        {c.spec.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
      <Section title="Preview" note="The prototype's own markup and CSS, with visual polish on."><Preview key={slug} /></Section>
      <Section title="Best practices"><Practices items={c.practices} /></Section>
      <section className="ds-used" aria-label="Used in">
        <h2>Used in</h2>
        <ul>{c.usedIn.map((s) => <li key={s}>{s}</li>)}</ul>
      </section>
    </>
  )
}
