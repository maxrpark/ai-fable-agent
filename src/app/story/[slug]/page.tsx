import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { getStoryBySlug } from "@/lib/db";
import { generateStoryMetaData } from "@/utils/generateMetaData";

interface StoryPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: StoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  if (!slug) return {};

  const story = await getStoryBySlug(slug);
  if (!story) return {};

  const excerpt =
    story.pages?.[0]?.text?.slice(0, 160) ||
    `A financial bedtime fable: ${story.moral}`;

  return generateStoryMetaData({
    title: story.fableTitle,
    description: excerpt,
    slug: story.slug || slug,
    tags: story.tags,
  });
}

async function StoryContent({ params }: StoryPageProps) {
  const { slug } = await params;

  if (!slug) {
    notFound();
  }

  const story = await getStoryBySlug(slug);

  if (!story) {
    notFound();
  }

  return (
    <main className='mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8'>
      {/* Back Button */}
      <div className='mb-6'>
        <Link
          href='/'
          className='inline-flex items-center gap-1.5 font-serif text-xs font-semibold tracking-wide text-[#7a5944] transition hover:text-[#2b1f1a]'
        >
          <span>← Back to Bookshelf</span>
        </Link>
      </div>

      {/* Storybook Outer Card */}
      <article className='rounded-2xl border border-[#ded1b6] bg-[#fdfaf3] p-8 shadow-sm sm:p-14'>
        <header className='text-center'>
          <span className='font-serif text-[11px] font-bold uppercase tracking-[0.2em] text-[#8c654b]'>
            A Bedtime Fable • {story.originalTopic}
          </span>
          <h1 className='mt-3 font-serif text-3xl font-bold leading-tight tracking-tight text-[#2b1f1a] sm:text-4xl'>
            {story.fableTitle}
          </h1>

          {/* Tags */}
          {story.tags && story.tags.length > 0 && (
            <div className='mt-4 flex flex-wrap items-center justify-center gap-2'>
              {story.tags.map((tag) => (
                <span
                  key={tag}
                  className='rounded-full border border-[#d9caba] bg-[#f5ede0] px-3 py-0.5 font-serif text-[11px] font-medium text-[#7a5944]'
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <div className='mx-auto mt-6 h-px w-16 bg-[#d9caba]' />
        </header>

        {/* Inner prose container constrained to max-w-2xl */}
        <div className='mx-auto mt-10 max-w-2xl space-y-10'>
          {story.pages.map((chapter, index) => {
            const text = chapter.text;
            const firstLetter = text.charAt(0);
            const remainingText = text.slice(1);

            return (
              <section key={chapter.pageNumber} className='relative'>
                {chapter.imagePrompt && (
                  <h2 className='mb-4 text-center font-serif text-xs font-bold uppercase tracking-widest text-[#7a5944]'>
                    ~ {chapter.imagePrompt} ~
                  </h2>
                )}

                <div className='font-serif text-lg leading-relaxed text-[#382b24] sm:text-xl'>
                  {index === 0 ? (
                    <p className='leading-relaxed'>
                      <span className='float-left mr-3 font-serif text-5xl font-bold leading-none text-[#5c3c28]'>
                        {firstLetter}
                      </span>
                      {remainingText}
                    </p>
                  ) : (
                    <p className='leading-relaxed'>{text}</p>
                  )}
                </div>

                {index < story.pages.length - 1 && (
                  <div className='my-10 flex items-center justify-center gap-3 text-[#bfaea0]'>
                    <span className='h-px w-12 bg-[#ded1b6]' />
                    <span className='font-serif text-sm'>❦</span>
                    <span className='h-px w-12 bg-[#ded1b6]' />
                  </div>
                )}
              </section>
            );
          })}
        </div>

        {/* The Bedtime Moral Box */}
        <div className='mx-auto mt-14 max-w-2xl rounded-xl border border-[#d8c7a8] bg-[#f5ebd7]/50 p-6 text-center sm:p-8'>
          <span className='font-serif text-xs font-bold uppercase tracking-widest text-[#7a5944]'>
            The Bedtime Moral
          </span>
          <p className='mt-2 font-serif text-base italic leading-relaxed text-[#382b24] sm:text-lg'>
            &ldquo;{story.moral}&rdquo;
          </p>
        </div>
      </article>

      {/* Real-World Market Footnote */}
      <footer className='mt-10 rounded-xl border border-[#e4d9c3] bg-[#fbf8f1] p-6 text-xs text-[#6e5647]'>
        <div className='font-bold uppercase tracking-wider text-[#543b2d]'>
          The Real Market Story Behind This Fable
        </div>
        <p className='mt-1.5 font-serif text-sm text-[#423128]'>
          {story.headline}
        </p>
        {story.sourceUrl && (
          <div className='mt-3'>
            <a
              href={story.sourceUrl}
              target='_blank'
              rel='noreferrer'
              className='font-serif font-semibold underline decoration-[#c9b79d] underline-offset-4 hover:text-[#1e130c]'
            >
              Read original market report ↗
            </a>
          </div>
        )}
      </footer>
    </main>
  );
}

export default function StoryPage({ params }: StoryPageProps) {
  return (
    <div className='min-h-screen bg-[#f7f2e7] text-[#2c221e] antialiased selection:bg-[#e8dcbf]'>
      <Suspense
        fallback={
          <div className='mx-auto max-w-4xl px-4 py-20 text-center'>
            <p className='font-serif text-sm italic text-[#7a6456]'>
              Opening the storybook...
            </p>
          </div>
        }
      >
        <StoryContent params={params} />
      </Suspense>
    </div>
  );
}
