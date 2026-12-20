"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type AdminNavLink = {
  href: string;
  label: string;
};

export function AdminDesktopNav({ navLinks }: { navLinks: AdminNavLink[] }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Admin navigation" className="flex h-full items-center gap-6">
      {navLinks.map((link) => {
        const isActive =
          pathname === link.href || pathname.startsWith(`${link.href}/`);

        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={isActive ? "page" : undefined}
            className={
              isActive
                ? "inline-flex h-full cursor-pointer items-center whitespace-nowrap border-b-2 border-primary-700 text-label-lg text-primary-700 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary-700"
                : "inline-flex h-full cursor-pointer items-center whitespace-nowrap border-b-2 border-transparent text-label-lg text-neutral-600 transition-colors duration-100 ease-out hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary-700 motion-reduce:transition-none"
            }
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
