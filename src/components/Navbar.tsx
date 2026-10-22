"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowUpRight } from "lucide-react";

const links = [
  { href: "/archive", label: "Archive", note: "Every tale so far" },
  { href: "/about", label: "About", note: "Who writes these" },
];

const SWIPE_THRESHOLD = 60;

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [dragY, setDragY] = useState(0);
  const pathname = usePathname();

  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const touchStartY = useRef<number | null>(null);
  const dragRef = useRef(0);

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  // Close the menu on route change
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Escape, scroll lock, focus management, and focus trap while open
  useEffect(() => {
    if (!open) return;

    const panel = panelRef.current;
    const focusables = () => {
      const items: HTMLElement[] = [];
      if (toggleRef.current) items.push(toggleRef.current);
      panel
        ?.querySelectorAll<HTMLElement>("a[href]")
        .forEach((el) => items.push(el));
      return items;
    };

    // Move focus into the panel once it becomes visible
    panel?.querySelector<HTMLElement>("a[href]")?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
        return;
      }

      if (e.key !== "Tab") return;

      const items = focusables();
      if (items.length === 0) return;

      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;

      if (
        e.shiftKey &&
        (active === first || !items.includes(active as HTMLElement))
      ) {
        e.preventDefault();
        last.focus();
      } else if (
        !e.shiftKey &&
        (active === last || !items.includes(active as HTMLElement))
      ) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  // Swipe up on the panel to dismiss
  const onTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
  };

  const onTouchMove = (e: React.TouchEvent) => {
    if (touchStartY.current === null) return;
    const dy = Math.min(0, e.touches[0].clientY - touchStartY.current);
    dragRef.current = Math.max(dy, -120);
    setDragY(dragRef.current);
  };

  const onTouchEnd = () => {
    if (touchStartY.current === null) return;
    if (dragRef.current < -SWIPE_THRESHOLD) {
      setOpen(false);
    }
    dragRef.current = 0;
    setDragY(0);
    touchStartY.current = null;
  };

  const isDragging = dragY !== 0;

  return (
    <>
      <header className='sticky top-0 z-40 w-full border-b border-[#e2d6be] bg-[#fbf8f1]/90 backdrop-blur-md'>
        <div className='mx-auto flex h-16 max-w-4xl items-center justify-between px-4 lg:px-0 sm:px-6 '>
          <Link
            href='/'
            className='group flex items-baseline gap-2 font-serif text-lg font-bold tracking-tight text-[#2b1f1a] transition hover:opacity-90'
          >
            <span>Capital Tales</span>
            <span className='text-xs font-normal italic text-[#8c654b]'>
              Bedtime Anthology
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className='hidden items-center gap-6 sm:flex'>
            {links.map((link, i) => {
              const active = isActive(link.href);
              return (
                <Fragment key={link.href}>
                  {i > 0 && (
                    <div
                      className='h-3.5 w-px bg-[#d9caba]'
                      aria-hidden='true'
                    />
                  )}
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={`relative font-serif text-xs font-semibold tracking-wide transition hover:text-[#2c221e] ${
                      active ? "text-[#2c221e]" : "text-[#6b4e3d]"
                    }`}
                  >
                    {link.label}
                    {active && (
                      <span
                        aria-hidden='true'
                        className='absolute -bottom-1.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[#8c654b]'
                      />
                    )}
                  </Link>
                </Fragment>
              );
            })}
          </nav>

          {/* Mobile toggle */}
          <button
            ref={toggleRef}
            type='button'
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls='mobile-menu'
            aria-label={open ? "Close menu" : "Open menu"}
            className='-mr-2 flex h-10 w-10 items-center justify-center rounded-full text-[#6b4e3d] transition hover:bg-[#f1e9d9] hover:text-[#2c221e] active:scale-95 sm:hidden'
          >
            {open ? (
              <X size={20} strokeWidth={1.75} />
            ) : (
              <Menu size={20} strokeWidth={1.75} />
            )}
          </button>
        </div>
      </header>

      {/* Sits outside the header so backdrop-blur doesn't break fixed positioning */}
      <div
        id='mobile-menu'
        className={`fixed inset-x-0 bottom-0 top-16 z-30 sm:hidden transition-[opacity,visibility] duration-300 ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        <div
          className='absolute inset-0 bg-[#2b1f1a]/25 backdrop-blur-[2px]'
          onClick={() => setOpen(false)}
          aria-hidden='true'
        />

        <div
          ref={panelRef}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
          style={
            isDragging ? { transform: `translateY(${dragY}px)` } : undefined
          }
          className={`relative border-b border-[#e2d6be] bg-[#fbf8f1] px-4 pb-6 pt-2 shadow-[0_24px_48px_-24px_rgba(43,31,26,0.4)] ${
            isDragging
              ? "transition-none"
              : `transition-transform duration-300 ease-out ${
                  open ? "translate-y-0" : "-translate-y-3"
                }`
          }`}
        >
          <nav aria-label='Mobile'>
            <ul>
              {links.map((link) => {
                const active = isActive(link.href);
                return (
                  <li
                    key={link.href}
                    className='border-t border-[#e2d6be] first:border-t-0'
                  >
                    <Link
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      className='group flex items-center justify-between py-5'
                    >
                      <div>
                        <p
                          className={`flex items-center gap-2 font-serif text-lg font-semibold tracking-tight ${
                            active ? "text-[#2b1f1a]" : "text-[#6b4e3d]"
                          }`}
                        >
                          {active && (
                            <span
                              aria-hidden='true'
                              className='h-1.5 w-1.5 rounded-full bg-[#8c654b]'
                            />
                          )}
                          {link.label}
                        </p>
                        <p className='mt-0.5 text-xs italic text-[#8c654b]'>
                          {link.note}
                        </p>
                      </div>
                      <ArrowUpRight
                        size={18}
                        strokeWidth={1.75}
                        className='text-[#b89b7e] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#6b4e3d]'
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </div>
    </>
  );
}
