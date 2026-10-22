import Link from "next/link";

export default function Navbar() {
  return (
    <header className='sticky top-0 z-40 w-full border-b border-[#e2d6be] bg-[#fbf8f1]/90 backdrop-blur-md'>
      <div className='mx-auto flex h-16 max-w-4xl items-center justify-between px-4 lg:px-0 sm:px-6 '>
        <Link
          href='/'
          className='group flex items-baseline gap-2 font-serif text-lg font-bold tracking-tight text-[#2b1f1a] transition hover:opacity-90'
        >
          <span>The Financial Fables</span>
          <span className='text-xs font-normal italic text-[#8c654b]'>
            Bedtime Anthology
          </span>
        </Link>

        <nav className='flex items-center gap-6'>
          <Link
            href='/archive'
            className='font-serif text-xs font-semibold tracking-wide text-[#6b4e3d] transition hover:text-[#2c221e]'
          >
            Archive
          </Link>

          <div className='h-3.5 w-px bg-[#d9caba]' aria-hidden='true' />

          <Link
            href='/about'
            className='font-serif text-xs font-semibold tracking-wide text-[#6b4e3d] transition hover:text-[#2c221e]'
          >
            About
          </Link>
        </nav>
      </div>
    </header>
  );
}
