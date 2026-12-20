import type { ReactNode } from 'react'

export function PageHero({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string
  title: string
  description: string
  children?: ReactNode
}) {
  return (
    <header className="page-hero">
      <div className="page-hero-copy">
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {children && <div className="page-hero-side">{children}</div>}
    </header>
  )
}

export function HeroFact({
  value,
  label,
}: {
  value: string
  label: string
}) {
  return (
    <div className="hero-fact">
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  )
}
