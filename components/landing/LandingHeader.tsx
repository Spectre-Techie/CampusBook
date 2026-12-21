"use client";

import Link from "next/link";
import { useState } from "react";

const SECTION_LINKS = [
  { href: "#capabilities", label: "Capabilities" },
  { href: "#steps", label: "How it works" },
  { href: "#roles", label: "Who it serves" },
];

export function LandingHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-neutral-300 bg-surface">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:h-16 sm:px-6">
        <div className="flex items-center gap-8">
          <Link
            href="/"
            className="inline-flex shrink-0 cursor-pointer items-center gap-2.5 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded bg-primary-700 text-white">
              <span
                className="material-symbols-outlined text-[18px]"
                aria-hidden="true"
              >
                event_available
              </span>
            </span>
            <span className="text-title-md tracking-tight text-neutral-900">
              CampusBook
            </span>
          </Link>

          <nav
            aria-label="Primary sections"
            className="hidden items-center gap-6 md:flex"
          >
            {SECTION_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="cursor-pointer whitespace-nowrap text-label-lg text-neutral-600 transition-colors duration-100 ease-out hover:text-primary-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <Link
            href="/login"
            className="inline-flex min-h-[40px] cursor-pointer items-center justify-center rounded border border-neutral-300 bg-surface px-3.5 py-2 text-label-lg text-neutral-900 transition-colors duration-100 ease-out hover:border-neutral-400 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none sm:px-4"
          >
            Sign in
          </Link>

          <Link
            href="/register"
            className="hidden min-h-[40px] cursor-pointer items-center justify-center rounded bg-primary-700 px-4 py-2 text-label-lg text-white transition-colors duration-100 ease-out hover:bg-primary-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none sm:inline-flex"
          >
            Register your club
          </Link>

          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="landing-mobile-drawer"
            aria-label="Toggle navigation menu"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded border border-neutral-300 bg-surface text-neutral-900 transition-colors duration-100 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none md:hidden"
          >
            <span
              className="material-symbols-outlined text-[20px]"
              aria-hidden="true"
            >
              {menuOpen ? "close" : "menu"}
            </span>
          </button>
        </div>
      </div>

      {menuOpen ? (
        <nav
          id="landing-mobile-drawer"
          aria-label="Mobile sections"
          className="flex flex-col gap-1.5 border-t border-neutral-300 bg-surface px-4 py-3 md:hidden"
        >
          {SECTION_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className="cursor-pointer rounded px-3 py-2 text-label-lg text-neutral-900 transition-colors duration-100 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none"
            >
              {item.label}
            </a>
          ))}
          <Link
            href="/register"
            onClick={() => setMenuOpen(false)}
            className="mt-1 inline-flex min-h-[40px] cursor-pointer items-center justify-center rounded bg-primary-700 px-3 py-2 text-label-lg text-white transition-colors duration-100 hover:bg-primary-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none sm:hidden"
          >
            Register your club
          </Link>
        </nav>
      ) : null}
    </header>
  );
}
