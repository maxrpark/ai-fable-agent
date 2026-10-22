import Link from "next/link";
import { getRecentStories } from "@/lib/db";

export default async function HomePage() {
  const stories = await getRecentStories(12);
  const featuredStory = stories.length > 0 ? stories[0] : null;
  const otherStories = stories.slice(1);

  return (
    <main className='min-h-screen bg-[#f7f2e7] px-4 py-12 text-[#2c221e] antialiased sm:px-6 lg:px-8'>
      <div className='mx-auto max-w-4xl'>
        {/* Storybook Header */}
        <header className='mb-14 text-center'>
          <span className='font-serif text-xs font-bold tracking-[0.25em] text-[#8c654b] uppercase'>
            Curated Bedtime Finance
          </span>
          <h1 className='mt-4 font-serif text-4xl font-extrabold tracking-tight text-[#2b1f1a] sm:text-6xl'>
            The Financial Fables
          </h1>
          <p className='mx-auto mt-4 max-w-xl font-serif text-base leading-relaxed text-[#614b3d] sm:text-lg italic'>
            Complex Wall Street debt, AI chips, and crypto cycles reimagined as
            illustrated bedtime tales for curious minds.
          </p>
          <div className='mx-auto mt-6 h-px w-20 bg-[#d9caba]' />
        </header>

        {!featuredStory ? (
          <div className='rounded-2xl border border-dashed border-[#d9caba] bg-[#fdfaf3] p-12 text-center'>
            <h3 className='font-serif text-xl font-bold text-[#2b1f1a]'>
              The Bookshelf is Still Empty
            </h3>
            <p className='mt-2 font-serif text-sm text-[#6b5547]'>
              Trigger the curator agent to curate today&apos;s first financial
              fable.
            </p>
            <a
              href='/api/curator'
              target='_blank'
              className='mt-6 inline-block rounded-xl bg-[#5c3c28] px-6 py-2.5 font-serif text-xs font-bold text-[#f7f2e7] shadow-sm transition hover:bg-[#432919]'
            >
              Curate First Story Now
            </a>
          </div>
        ) : (
          <div className='space-y-12'>
            {/* FEATURED: Fable of the Day Bookplate */}
            <article className='overflow-hidden rounded-2xl border border-[#ded1b6] bg-[#fdfaf3] p-8 sm:p-12 shadow-sm transition hover:shadow-md'>
              <div className='text-center'>
                <span className='font-serif text-xs font-bold tracking-widest text-[#8c654b] uppercase'>
                  Fable of the Day • {featuredStory.originalTopic}
                </span>
                <h2 className='mt-3 font-serif text-3xl font-extrabold text-[#2b1f1a] sm:text-4xl'>
                  {featuredStory.fableTitle}
                </h2>

                {/* Tags */}
                {featuredStory.tags && featuredStory.tags.length > 0 && (
                  <div className='mt-4 flex flex-wrap items-center justify-center gap-2'>
                    {featuredStory.tags.map((tag) => (
                      <span
                        key={tag}
                        className='rounded-full border border-[#d9caba] bg-[#f5ede0] px-3 py-0.5 font-serif text-[11px] font-medium text-[#7a5944]'
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Story excerpt */}
              <div className='my-8 rounded-xl border border-[#ebdcc4] bg-[#fbf8f1] p-6 sm:p-8 text-center'>
                <p className='font-serif text-base sm:text-lg leading-relaxed text-[#382b24] italic max-w-2xl mx-auto'>
                  &ldquo;{featuredStory.pages?.[0]?.text || ""}&rdquo;
                </p>
              </div>

              {/* Call to action & source footer */}
              <div className='flex flex-col items-center gap-4 border-t border-[#ded1b6] pt-8 text-center'>
                <Link
                  href={`/story/${featuredStory.slug}`}
                  className='inline-flex items-center justify-center rounded-xl bg-[#5c3c28] px-8 py-3.5 font-serif text-sm font-bold text-[#f7f2e7] shadow-sm transition hover:bg-[#432919]'
                >
                  Read Full Tale ({featuredStory.pages?.length || 0} Chapters) →
                </Link>

                <p className='max-w-xl text-xs font-serif leading-relaxed text-[#6b5547]'>
                  Inspired by:{" "}
                  <span className='font-medium text-[#2c221e]'>
                    {featuredStory.headline}
                  </span>
                </p>
              </div>
            </article>

            {/* PREVIOUS TALES ON THE SHELF */}
            {otherStories.length > 0 && (
              <section className='space-y-4'>
                <div className='flex items-center justify-between border-b border-[#ded1b6] pb-3'>
                  <h3 className='font-serif text-xl font-bold text-[#2b1f1a]'>
                    From the Bookshelf
                  </h3>
                  <span className='font-serif text-xs text-[#7a6456]'>
                    {stories.length} Tales in Collection
                  </span>
                </div>

                <div className='divide-y divide-[#ebdcc4] rounded-2xl border border-[#ded1b6] bg-[#fdfaf3]'>
                  {otherStories.map((story) => (
                    <Link
                      key={story.slug}
                      href={`/story/${story.slug}`}
                      className='group flex flex-col sm:flex-row sm:items-center justify-between p-6 transition hover:bg-[#f8f2e4]'
                    >
                      <div className='max-w-xl'>
                        <div className='flex items-center gap-2'>
                          <span className='font-serif text-[10px] font-bold uppercase tracking-wider text-[#8c654b]'>
                            {story.originalTopic}
                          </span>
                          {story.tags && story.tags.length > 0 && (
                            <span className='font-serif text-[10px] text-[#a49182]'>
                              • {story.tags.slice(0, 2).join(", ")}
                            </span>
                          )}
                        </div>
                        <h4 className='mt-1 font-serif text-lg font-bold text-[#2b1f1a] group-hover:text-[#5c3c28] transition'>
                          {story.fableTitle}
                        </h4>
                        <p className='mt-1 font-serif text-xs leading-relaxed text-[#6b5547] line-clamp-1 italic'>
                          &ldquo;{story.pages?.[0]?.text || ""}&rdquo;
                        </p>
                      </div>

                      <div className='mt-3 sm:mt-0 font-serif text-xs font-bold text-[#8c654b] group-hover:translate-x-1 transition-transform whitespace-nowrap'>
                        Read Story →
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
