import { Link } from 'react-router-dom'
import { LandingLanguageToggle } from '@/components/landing/LandingLanguageToggle'
import type { LandingContent } from '@/content/landingContent'

export function LandingNav({ content }: { content: LandingContent }) {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-bg/80 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
      <span className="landing-display text-xl font-semibold tracking-tight text-text">
        Sauti Ledger
      </span>

      <nav className="hidden items-center gap-8 md:flex">
        <a href="#how-it-works" className="text-sm font-medium text-text-muted hover:text-text">
          {content.nav.howItWorks}
        </a>
        <a href="#features" className="text-sm font-medium text-text-muted hover:text-text">
          {content.nav.features}
        </a>
      </nav>

      <div className="flex items-center gap-3">
        <LandingLanguageToggle />
        <Link
          to="/miamala"
          className="landing-btn-ink rounded-full px-4 py-2 text-sm font-medium"
        >
          {content.nav.cta}
        </Link>
      </div>
      </div>
    </header>
  )
}
