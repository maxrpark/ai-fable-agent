import Link from "next/link";

export default function NotFound() {
  return (
    <main className='min-h-[calc(100vh-14rem)] flex items-center justify-center px-4 py-16'>
      <div className='mx-auto max-w-lg text-center'>
        <article className='rounded-2xl border border-[#ded1b6] bg-[#fdfaf3] p-10 sm:p-14 shadow-sm'>
          <span className='font-serif text-xs font-bold tracking-[0.25em] text-[#8c654b] uppercase'>
            A Missing Chapter
          </span>

          <h1 className='mt-4 font-serif text-5xl font-extrabold text-[#2b1f1a] sm:text-6xl'>
            404
          </h1>

          <div className='mx-auto my-6 flex items-center justify-center gap-3 text-[#bfaea0]'>
            <span className='h-px w-10 bg-[#ded1b6]' />
            <span className='font-serif text-sm'>❦</span>
            <span className='h-px w-10 bg-[#ded1b6]' />
          </div>

          <p className='font-serif text-base leading-relaxed text-[#5a4639] italic sm:text-lg'>
            &ldquo;The wind turned the parchment before the tale was writ, and
            even the wisest owls could find no trace of this page in the Great
            Forest Library.&rdquo;
          </p>

          <div className='mt-8 flex flex-col sm:flex-row items-center justify-center gap-3'>
            <Link
              href='/'
              className='w-full sm:w-auto inline-flex items-center justify-center rounded-xl bg-[#5c3c28] px-6 py-2.5 font-serif text-xs font-bold text-[#f7f2e7] shadow-sm transition hover:bg-[#432919]'
            >
              Return to Bookshelf
            </Link>
            <Link
              href='/archive'
              className='w-full sm:w-auto inline-flex items-center justify-center rounded-xl border border-[#d9caba] bg-[#fdfaf3] px-6 py-2.5 font-serif text-xs font-bold text-[#7a5944] transition hover:bg-[#f3ead7]'
            >
              Browse Archive
            </Link>
          </div>
        </article>
      </div>
    </main>
  );
}
