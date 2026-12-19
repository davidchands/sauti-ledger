import { Link } from 'react-router-dom'
import { Mic } from 'lucide-react'
import { motion } from 'motion/react'
import type { LandingContent } from '@/content/landingContent'

export function LandingFinalCta({ content }: { content: LandingContent }) {
  return (
    <section className="relative overflow-hidden bg-[var(--landing-ink)] py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-full bg-[radial-gradient(45%_70%_at_50%_0%,rgba(226,178,90,0.22),transparent_70%)]"
      />
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.5 }}
        className="relative mx-auto flex w-full max-w-3xl flex-col items-center px-6 text-center"
      >
        <h2 className="landing-display text-4xl font-medium tracking-[-0.03em] text-[#fbf8f2] sm:text-6xl">
          {content.finalCta.title}
        </h2>
        <p className="mt-5 max-w-md text-base leading-relaxed text-[#fbf8f2]/65 sm:text-lg">
          {content.finalCta.body}
        </p>
        <Link
          to="/miamala"
          className="mt-10 inline-flex items-center justify-center gap-2 rounded-full bg-[var(--landing-gold)] px-7 py-3.5 text-base font-semibold text-[var(--landing-ink)] shadow-[0_14px_34px_-10px_rgba(226,178,90,0.55)] transition-transform hover:-translate-y-0.5"
        >
          <Mic size={18} aria-hidden="true" />
          {content.finalCta.cta}
        </Link>
      </motion.div>
    </section>
  )
}
