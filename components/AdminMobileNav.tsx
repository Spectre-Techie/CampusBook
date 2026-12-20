"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { AdminNavLink } from "@/components/AdminDesktopNav";
import { SubmitButton } from "@/components/SubmitButton";

type AdminMobileNavProps = {
  navLinks: AdminNavLink[];
  currentPath?: string;
  displayName: string;
  roleLabel: string;
  signOutAction: () => Promise<void>;
};

export function AdminMobileNav({
  navLinks,
  currentPath,
  displayName,
  roleLabel,
  signOutAction,
}: AdminMobileNavProps) {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const activePath = currentPath ?? pathname;

  return (
    <div className="sm:hidden">
      <div className="flex h-14 items-center justify-between gap-3 px-4">
        <Link
          href="/requests"
          className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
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
          <span className="rounded-sm bg-primary-100 px-1.5 py-0.5 text-label-sm text-primary-900">
            Admin
          </span>
        </Link>

        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls="admin-nav-drawer"
          aria-label="Toggle admin navigation"
          onClick={() => setIsOpen((prev) => !prev)}
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded border border-neutral-300 bg-surface text-neutral-900 transition-colors duration-100 ease-out hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none"
        >
          <span
            className="material-symbols-outlined text-[20px]"
            aria-hidden="true"
          >
            {isOpen ? "close" : "menu"}
          </span>
        </button>
      </div>

      {isOpen ? (
        <nav
          id="admin-nav-drawer"
          aria-label="Admin mobile navigation"
          className="flex flex-col gap-1.5 border-t border-neutral-300 bg-surface px-4 py-3"
        >
          {navLinks.map((link) => {
            const isActive =
              activePath === link.href ||
              activePath.startsWith(`${link.href}/`);

            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                onClick={() => setIsOpen(false)}
                className={
                  isActive
                    ? "rounded bg-success-100 px-3 py-2 text-label-lg text-primary-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
                    : "rounded px-3 py-2 text-label-lg text-neutral-900 transition-colors duration-100 ease-out hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none"
                }
              >
                {link.label}
              </Link>
            );
          })}

          <div className="mt-2 flex items-center justify-between gap-2 border-t border-neutral-300 pt-2">
            <span className="text-label-md text-neutral-600">
              {displayName} · {roleLabel}
            </span>
            <form action={signOutAction}>
              <SubmitButton
                pendingLabel="Signing out…"
                className="cursor-pointer rounded border border-neutral-300 bg-surface px-3.5 py-2 text-label-lg text-neutral-900 transition-colors duration-100 ease-out hover:border-neutral-400 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none"
              >
                Sign out
              </SubmitButton>
            </form>
          </div>
        </nav>
      ) : null}
    </div>
  );
}
