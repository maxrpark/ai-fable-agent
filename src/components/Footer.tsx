import { ExternalLink } from "lucide-react";

export default function Footer() {
  return (
    <footer className='mt-20 w-full border-t border-[#ded1b6] bg-[#fdfaf3] py-10 text-xs text-[#7a6456]'>
      <div className='mx-auto flex max-w-4xl flex-col items-center justify-between gap-4 px-4 lg:px-0 sm:px-6 sm:flex-row'>
        <div className='flex flex-col sm:flex-row items-center gap-2 sm:gap-4 font-serif'>
          <p>© 2026 The Financial Fables.</p>
          <span className='hidden sm:inline text-[#d9caba]'>•</span>
          <span className='italic text-[#9c897b]'>
            Market movements as children’s allegories.
          </span>
        </div>

        <div className='flex items-center gap-6 font-serif'>
          <a
            href='https://maxiruti.com'
            target='_blank'
            rel='noopener noreferrer'
            className='inline-flex items-center gap-1 text-[#6b4e3d] transition hover:text-[#2b1f1a]'
          >
            <span>Maxi Ruti </span>
            <ExternalLink className='h-3 w-3 opacity-70' />
          </a>
        </div>
      </div>
    </footer>
  );
}
