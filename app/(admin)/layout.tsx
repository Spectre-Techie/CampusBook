import Link from "next/link";
import { redirect } from "next/navigation";
import {
  AdminDesktopNav,
  type AdminNavLink,
} from "@/components/AdminDesktopNav";
import { AdminMobileNav } from "@/components/AdminMobileNav";
import { SubmitButton } from "@/components/SubmitButton";
import { signOut } from "@/lib/auth/actions";
import { formatRole } from "@/lib/format/labels";
import { createClient } from "@/lib/supabase/server";

const ADMIN_NAV_LINKS: AdminNavLink[] = [
  { href: "/requests", label: "Requests" },
  { href: "/rooms", label: "Venues" },
  { href: "/clubs", label: "Clubs" },
  { href: "/reports", label: "Reports" },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, full_name, role")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    console.error(
      "[AdminLayout] Failed to load profile for authenticated user:",
      profileError.code,
      profileError.message
    );
  }

  // Fail closed: never render admin children unless a live profile row is
  // verified. Do not redirect an authenticated user to /login on a database
  // error, which would cause an unexplained redirect loop.
  if (profileError || !profile) {
    const diagnosticMessage =
      profileError?.code === "42P17"
        ? "Database RLS recursion detected on profiles (SQLSTATE 42P17). Execute supabase/migration-003-fix-profiles-rls.sql in the Supabase SQL Editor, then reload this page."
        : profileError
          ? `Unable to verify your administrative profile (code ${profileError.code}). Verify your Supabase schema migrations and reload this page.`
          : "Your session is authenticated, but no matching row exists in public.profiles for this account.";

    return (
      <div className="flex min-h-screen flex-col bg-neutral-50">
        <header className="border-b border-neutral-300 bg-surface">
          <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:h-16 sm:gap-6 sm:px-6">
            <Link
              href="/requests"
              className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 sm:gap-2.5"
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

            <form action={signOut}>
              <SubmitButton
                pendingLabel="Signing out…"
                className="cursor-pointer rounded border border-neutral-300 bg-surface px-3.5 py-2 text-label-lg text-neutral-900 transition-colors duration-100 ease-out hover:border-neutral-400 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none"
              >
                Sign out
              </SubmitButton>
            </form>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[720px] px-4 py-8 sm:px-6 sm:py-12">
          <div
            role="alert"
            className="rounded border border-danger-700 bg-danger-100 p-4 text-danger-700 sm:p-6"
          >
            <h1 className="text-title-lg">
              Administrative verification failed
            </h1>
            <p className="mt-2 text-body-md">{diagnosticMessage}</p>
          </div>
        </main>
      </div>
    );
  }

  if (profile.role !== "facility_admin" && profile.role !== "super_admin") {
    redirect("/dashboard");
  }

  const formattedRole = formatRole(profile.role);

  return (
    <div className="flex min-h-screen flex-col bg-neutral-50">
      <header className="sticky top-0 z-30 border-b border-neutral-300 bg-surface sm:static">
        <div className="mx-auto hidden h-16 max-w-7xl items-center justify-between gap-6 px-6 sm:flex">
          <div className="flex h-full items-center gap-8">
            <Link
              href="/requests"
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
              <span className="rounded-sm bg-primary-100 px-1.5 py-0.5 text-label-sm text-primary-900">
                Admin
              </span>
            </Link>

            <AdminDesktopNav navLinks={ADMIN_NAV_LINKS} />
          </div>

          <div className="flex shrink-0 items-center gap-4">
            <div className="hidden items-center gap-1.5 text-right lg:flex">
              <span className="text-label-lg text-neutral-900">
                {profile.full_name}
              </span>
              <span className="text-label-md text-neutral-600">
                · {formattedRole}
              </span>
            </div>

            <form action={signOut}>
              <SubmitButton
                pendingLabel="Signing out…"
                className="cursor-pointer rounded border border-neutral-300 bg-surface px-3.5 py-2 text-label-lg text-neutral-900 transition-colors duration-100 ease-out hover:border-neutral-400 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none"
              >
                Sign out
              </SubmitButton>
            </form>
          </div>
        </div>

        <AdminMobileNav
          navLinks={ADMIN_NAV_LINKS}
          displayName={profile.full_name}
          roleLabel={formattedRole}
          signOutAction={signOut}
        />
      </header>

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-5 sm:px-6 sm:py-6">
        {children}
      </main>
    </div>
  );
}
