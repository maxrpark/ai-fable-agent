import Link from "next/link";
import { ExternalLink } from "lucide-react";

export default function AboutPage() {
  return (
    <main className='min-h-screen bg-[#f7f2e7] px-4 py-10 text-[#2c221e] antialiased sm:px-6 lg:px-8 sm:py-14'>
      <div className='mx-auto max-w-4xl'>
        <div className='mb-6'>
          <Link
            href='/'
            className='inline-flex items-center gap-1.5 font-serif text-xs font-semibold tracking-wide text-[#7a5944] transition hover:text-[#2b1f1a]'
          >
            <span>← Back to Bookshelf</span>
          </Link>
        </div>

        <article className='rounded-2xl border border-[#ded1b6] bg-[#fdfaf3] p-8 sm:p-14 shadow-sm'>
          <header className='text-center'>
            <span className='font-serif text-xs font-bold tracking-[0.25em] text-[#8c654b] uppercase'>
              Preface & Origin
            </span>
            <h1 className='mt-3 font-serif text-3xl font-bold tracking-tight text-[#2b1f1a] sm:text-4xl'>
              About The Fables
            </h1>
            <div className='mx-auto mt-4 h-px w-16 bg-[#d9caba]' />
          </header>

          {/* Core concept narrative */}
          <div className='mx-auto mt-8 max-w-2xl space-y-6 font-serif text-base leading-relaxed text-[#382b24] sm:text-lg'>
            <p>
              <span className='float-left mr-3 font-serif text-5xl font-bold leading-none text-[#5c3c28]'>
                M
              </span>
              odern finance speaks in a hurried tongue: yield curves, debt
              issuance, computing clusters, and liquidity crunches. Yet stripped
              of boardroom jargon, market movements are simply human ambitions,
              debts, triumphs, and shared cautions.
            </p>

            <p>
              <em>The Financial Fables</em> was born to translate fast-moving
              market headlines into calm, illustrated bedtime allegories in the
              tradition of classic storybooks like <em>Frog and Toad</em> and
              Beatrix Potter.
            </p>

            <p>
              Each fable presents a complete tale: Barnaby bears building
              lantern workshops on borrowed acorns, wise owls counting grain
              stores, and river otters navigating trade winds. Each story ends
              with a timeless moral and a footnote pointing back to the original
              financial reporting.
            </p>
          </div>

          <div className='my-10 flex items-center justify-center gap-3 text-[#bfaea0]'>
            <span className='h-px w-12 bg-[#ded1b6]' />
            <span className='font-serif text-sm'>❦</span>
            <span className='h-px w-12 bg-[#ded1b6]' />
          </div>

          {/* Engineering case study note */}
          <section className='mx-auto max-w-2xl rounded-xl border border-[#ebdcc4] bg-[#fbf8f1] p-6 text-xs text-[#6e5647]'>
            <h2 className='font-serif text-xs font-bold uppercase tracking-wider text-[#543b2d]'>
              Behind the Parchment: The Agent Architecture
            </h2>
            <p className='mt-2 font-serif text-xs leading-relaxed text-[#5a4639]'>
              This project is an exploration in autonomous AI curation and
              structured editorial storytelling. An autonomous agent monitors
              live global market feeds, queries past coverage to prevent
              duplicate narratives, and translates raw financial mechanics into
              a three-chapter allegorical arc with strict rhythmic prose
              guidelines.
            </p>
            <div className='mt-4 flex flex-wrap items-center gap-4 border-t border-[#ebdcc4] pt-3 font-serif'>
              <span>Next.js 16 (App Router)</span>
              <span>•</span>
              <span>libSQL / SQLite</span>
              <span>•</span>
              <span>Google Gemini</span>
              <span>•</span>
              <a
                href='https://maxiruti.com'
                target='_blank'
                rel='noopener noreferrer'
                className='inline-flex items-center gap-1 font-semibold text-[#8c654b] hover:text-[#5c3c28]'
              >
                <span>Maxi Ruti</span>
                <ExternalLink className='h-3 w-3 opacity-70' />
              </a>
            </div>
          </section>

          {/* Simple financial disclaimer */}
          <p className='mt-8 text-center font-serif text-[11px] text-[#9c897b] italic'>
            Disclaimer: Stories are creative allegories for educational
            amusement and do not constitute financial advice.
          </p>
        </article>
      </div>
    </main>
  );
}
