import { Link } from 'react-router-dom'
import { Mic } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { PhoneMockup } from '@/components/landing/PhoneMockup'
import { PhoneVoiceDemo } from '@/components/landing/PhoneVoiceDemo'
import type { LandingContent } from '@/content/landingContent'

/**
 * Highlights one keyword in the accent color, the way the inspiration
 * references highlight their one key phrase — matched by exact
 * substring so translators keep full control of word order in both
 * languages instead of markup baked into landingContent.ts.
 */
function Headline({ text, highlight }: { text: string; highlight: string }) {
  const index = text.indexOf(highlight)
  if (index === -1) return <>{text}</>
  return (
    <>
      {text.slice(0, index)}
      <span className="text-[var(--landing-accent)]">{highlight}</span>
      {text.slice(index + highlight.length)}
    </>
  )
}

const HIGHLIGHT: Record<string, string> = {
  'Rekodi fedha za biashara yako kwa kuongea tu.': 'kuongea',
  'Record your business money by simply speaking.': 'speaking',
}

export function LandingHero({ content }: { content: LandingContent }) {
  const reduceMotion = useReducedMotion()

  return (
    <section className="relative overflow-hidden">
      <div aria-hidden="true" className="landing-dot-grid pointer-events-none absolute inset-0 -z-10" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-40 -z-10 h-[680px] bg-[radial-gradient(50%_55%_at_50%_0%,var(--landing-accent-soft)_0%,transparent_72%)]"
      />

      <div className="mx-auto flex w-full max-w-4xl flex-col items-center px-6 pt-20 pb-12 text-center sm:pt-28">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-bg/70 px-3.5 py-1.5 text-xs font-medium tracking-wide text-text-muted backdrop-blur">
            <span
              className="h-1.5 w-1.5 rounded-full bg-[var(--landing-accent)]"
              aria-hidden="true"
            />
            {content.hero.badge}
          </span>

          <h1 className="landing-display mt-8 max-w-3xl text-5xl leading-[1.04] font-medium tracking-[-0.03em] text-text sm:text-6xl lg:text-[5.25rem]">
            <Headline text={content.hero.headline} highlight={HIGHLIGHT[content.hero.headline] ?? ''} />
          </h1>

          <p className="mt-7 max-w-xl text-lg leading-relaxed text-text-muted sm:text-xl">
            {content.hero.subheadline}
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/miamala"
              className="landing-btn-ink inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-base font-medium"
            >
              <Mic size={18} aria-hidden="true" />
              {content.hero.ctaPrimary}
            </Link>
            <a
              href="#how-it-works"
              className="inline-flex items-center justify-center rounded-full border border-text/15 px-7 py-3.5 text-base font-medium text-text transition-colors hover:border-text/40"
            >
              {content.hero.ctaSecondary}
            </a>
          </div>

        </motion.div>

        <div className="mt-16 w-full">
          <PhoneMockup ariaLabel={content.hero.demoAriaLabel}>
            <PhoneVoiceDemo content={content} />
          </PhoneMockup>
        </div>
      </div>
    </section>
  )
}
