import { ShieldCheck } from 'lucide-react'
import { motion } from 'motion/react'
import type { LandingContent } from '@/content/landingContent'

export function LandingTrust({ content }: { content: LandingContent }) {
  return (
    <section className="border-y border-border py-24">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.5 }}
        className="mx-auto flex w-full max-w-2xl flex-col items-center px-6 text-center"
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--landing-accent)]/30 bg-[var(--landing-accent-soft)] text-[var(--landing-accent)]">
          <ShieldCheck size={22} aria-hidden="true" />
        </span>
        <h2 className="landing-display mt-6 text-3xl font-medium tracking-[-0.02em] text-text sm:text-5xl">
          {content.trust.title}
        </h2>
        <p className="mt-5 text-base leading-relaxed text-text-muted sm:text-lg">{content.trust.body}</p>
      </motion.div>
    </section>
  )
}
