import type { LandingContent } from '@/content/landingContent'

export function LandingFooter({ content }: { content: LandingContent }) {
  return (
    <footer className="border-t border-white/10 bg-[var(--landing-ink)] py-10">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-3 px-6 text-center sm:flex-row sm:justify-between sm:text-left">
        <div>
          <p className="text-sm font-semibold text-[#fbf8f2]">Sauti Ledger</p>
          <p className="text-sm text-[#fbf8f2]/55">{content.footer.tagline}</p>
        </div>
        <a
          href="https://github.com/davidchands/sauti-ledger"
          target="_blank"
          rel="noreferrer"
          className="text-sm font-medium text-[#fbf8f2]/55 hover:text-[#fbf8f2]"
        >
          {content.footer.sourceLink}
        </a>
      </div>
    </footer>
  )
}
