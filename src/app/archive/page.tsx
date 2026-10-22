import Link from "next/link";
import { getPaginatedStories, getAllTags } from "@/lib/db";

export const instant = false;

interface ArchivePageProps {
  searchParams: Promise<{ tag?: string; page?: string }>;
}

export default async function ArchivePage({ searchParams }: ArchivePageProps) {
  const params = await searchParams;
  const activeTag = params.tag;
  const currentPage = parseInt(params.page || "1", 10) || 1;
  const pageSize = 30;

  const [{ stories, pagination }, allTags] = await Promise.all([
    getPaginatedStories({
      page: currentPage,
      limit: pageSize,
      tag: activeTag,
    }),
    getAllTags(),
  ]);

  const createPaginationUrl = (pageNumber: number) => {
    const query = new URLSearchParams();
    if (activeTag) query.set("tag", activeTag);
    if (pageNumber > 1) query.set("page", String(pageNumber));
    const qs = query.toString();
    return qs ? `/archive?${qs}` : "/archive";
  };

  return (
    <main className='min-h-screen bg-[#f7f2e7] text-[#2c221e] antialiased selection:bg-[#e8dcbf]'>
      <div className='mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-0'>
        <div className='mb-10 text-center'>
          <span className='font-serif text-xs font-bold uppercase tracking-[0.25em] text-[#8c654b]'>
            Anthology & Topics
          </span>
          <h1 className='mt-2 font-serif text-3xl font-extrabold text-[#2b1f1a] sm:text-5xl'>
            Storybook Archive
          </h1>
          <p className='mx-auto mt-3 max-w-md font-serif text-sm italic text-[#614b3d]'>
            Browse through past allegories of computing power, debt, crypto, and
            market discoveries.
          </p>
          <div className='mx-auto mt-6 h-px w-20 bg-[#d9caba]' />
        </div>

        {/* Tag Filters */}
        {allTags.length > 0 && (
          <nav
            aria-label='Topic filters'
            className='mb-10 flex flex-wrap items-center justify-center gap-2'
          >
            <Link
              href='/archive'
              className={`rounded-full border px-4 py-1.5 font-serif text-xs font-medium transition ${
                !activeTag
                  ? "border-[#5c3c28] bg-[#5c3c28] text-[#f7f2e7] shadow-sm"
                  : "border-[#d9caba] bg-[#fdfaf3] text-[#7a5944] hover:bg-[#f3ead7]"
              }`}
            >
              All Tales
            </Link>
            {allTags.map((t) => {
              const isSelected = activeTag === t;
              return (
                <Link
                  key={t}
                  href={`/archive?tag=${encodeURIComponent(t)}`}
                  className={`rounded-full border px-4 py-1.5 font-serif text-xs font-medium transition ${
                    isSelected
                      ? "border-[#5c3c28] bg-[#5c3c28] text-[#f7f2e7] shadow-sm"
                      : "border-[#d9caba] bg-[#fdfaf3] text-[#7a5944] hover:bg-[#f3ead7]"
                  }`}
                >
                  #{t}
                </Link>
              );
            })}
          </nav>
        )}

        {/* Archive List */}
        {stories.length === 0 ? (
          <div className='rounded-2xl border border-dashed border-[#d9caba] bg-[#fdfaf3] p-12 text-center'>
            <p className='font-serif text-base italic text-[#6b5547]'>
              {activeTag
                ? `No tales found matching the tag "${activeTag}".`
                : "The archive is currently empty."}
            </p>
            {activeTag && (
              <Link
                href='/archive'
                className='mt-4 inline-block font-serif text-xs font-bold text-[#8c654b] underline decoration-[#d9caba] underline-offset-4'
              >
                Clear filter
              </Link>
            )}
          </div>
        ) : (
          <div className='space-y-8'>
            <div className='divide-y divide-[#ebdcc4] rounded-2xl border border-[#ded1b6] bg-[#fdfaf3] shadow-sm'>
              {stories.map((story) => (
                <article
                  key={story.slug}
                  className='group flex flex-col justify-between p-6 transition hover:bg-[#f8f2e4] sm:flex-row sm:items-center sm:p-8'
                >
                  <div className='max-w-xl'>
                    <div className='flex flex-wrap items-center gap-2'>
                      <span className='font-serif text-[10px] font-bold uppercase tracking-wider text-[#8c654b]'>
                        {story.originalTopic}
                      </span>
                      {story.tags && story.tags.length > 0 && (
                        <span className='font-serif text-[10px] text-[#a49182]'>
                          • {story.tags.map((t) => `#${t}`).join(" ")}
                        </span>
                      )}
                    </div>

                    <h2 className='mt-1 font-serif text-xl font-bold text-[#2b1f1a] transition group-hover:text-[#5c3c28]'>
                      <Link href={`/story/${story.slug}`}>
                        {story.fableTitle}
                      </Link>
                    </h2>

                    <p className='mt-2 line-clamp-2 font-serif text-sm italic leading-relaxed text-[#5a4639]'>
                      &ldquo;{story.pages?.[0]?.text || ""}&rdquo;
                    </p>

                    <div className='mt-3'>
                      <span className='font-serif text-xs italic text-[#8c654b]'>
                        Moral: {story.moral}
                      </span>
                    </div>
                  </div>

                  <div className='mt-4 flex shrink-0 items-end gap-2 sm:mt-0 sm:flex-col'>
                    <Link
                      href={`/story/${story.slug}`}
                      className='rounded-lg bg-[#5c3c28] px-4 py-2 font-serif text-xs font-bold text-[#f7f2e7] shadow-sm transition hover:bg-[#432919]'
                    >
                      Read Tale →
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            {/* Pagination Controls */}
            {pagination.total > pageSize && (
              <div className='flex items-center justify-between border-t border-[#ded1b6] pt-6 font-serif text-xs text-[#7a6456]'>
                <span>
                  Page {pagination.page} of {pagination.totalPages} (
                  {pagination.total} total tales)
                </span>

                <div className='flex items-center gap-2'>
                  {pagination.page > 1 ? (
                    <Link
                      href={createPaginationUrl(pagination.page - 1)}
                      className='rounded-lg border border-[#d9caba] bg-[#fdfaf3] px-3.5 py-1.5 font-bold text-[#5c3c28] transition hover:bg-[#f3ead7]'
                    >
                      ← Previous
                    </Link>
                  ) : (
                    <span className='cursor-not-allowed rounded-lg border border-[#e5dccc] bg-[#fdfaf3]/50 px-3.5 py-1.5 text-[#b0a095]'>
                      ← Previous
                    </span>
                  )}

                  {pagination.page < pagination.totalPages ? (
                    <Link
                      href={createPaginationUrl(pagination.page + 1)}
                      className='rounded-lg border border-[#d9caba] bg-[#fdfaf3] px-3.5 py-1.5 font-bold text-[#5c3c28] transition hover:bg-[#f3ead7]'
                    >
                      Next →
                    </Link>
                  ) : (
                    <span className='cursor-not-allowed rounded-lg border border-[#e5dccc] bg-[#fdfaf3]/50 px-3.5 py-1.5 text-[#b0a095]'>
                      Next →
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
